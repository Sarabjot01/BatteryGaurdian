const tf = require('@tensorflow/tfjs');
const path = require('path');

class MLService {
    constructor() {
        this.isModelLoaded = false;
        this.model = null;
        console.log('MLService initialized with TensorFlow.js');
    }

    async loadModel() {
        try {
            // For demo purposes, create a simple sequential model
            this.model = tf.sequential({
                layers: [
                    tf.layers.dense({ inputShape: [5], units: 16, activation: 'relu' }),
                    tf.layers.dense({ units: 8, activation: 'relu' }),
                    tf.layers.dense({ units: 1, activation: 'linear' }) // Battery drain rate
                ]
            });
            
            // Compile the model
            this.model.compile({
                optimizer: 'adam',
                loss: 'meanSquaredError',
                metrics: ['mae']
            });
            
            this.isModelLoaded = true;
            console.log('TensorFlow.js ML model loaded successfully');
            return true;
        } catch (error) {
            console.error('Error loading TensorFlow model:', error);
            this.isModelLoaded = false;
            return false;
        }
    }

    async predict(batteryData) {
        try {
            if (!this.isModelLoaded) {
                await this.loadModel();
            }
            
            if (!this.model) {
                return this.fallbackPredict(batteryData);
            }
            
            // Prepare input features: [level, charging, screenTime, brightness, cpuUsage]
            const features = [
                (batteryData.level || 50) / 100, // Normalize to 0-1
                batteryData.charging ? 1 : 0,
                (batteryData.screenTime || 4) / 24, // Normalize hours
                (batteryData.brightness || 50) / 100, // Normalize percentage
                (batteryData.cpuUsage || 30) / 100 // Normalize percentage
            ];
            
            // Make prediction using TensorFlow model
            const inputTensor = tf.tensor2d([features]);
            const prediction = this.model.predict(inputTensor);
            const predictionData = await prediction.data();
            
            // Clean up tensors
            inputTensor.dispose();
            prediction.dispose();
            
            // Extract prediction (drain rate)
            const drainRate = Math.max(Math.min(predictionData[0] * 2, 2.0), 0.1);
            
            return {
                drainRate: drainRate,
                remainingTime: this.calculateRemainingTime(batteryData.level, drainRate, batteryData.charging),
                healthScore: this.calculateHealthScore(batteryData),
                recommendations: await this.generateRecommendations(batteryData),
                confidence: 0.9
            };
        } catch (error) {
            console.error('Error making ML prediction:', error);
            return this.fallbackPredict(batteryData);
        }
    }

    fallbackPredict(batteryData) {
        // Simple prediction algorithm as fallback
        const features = [
            batteryData.appUsage || 50,
            batteryData.screenTime || 4,
            batteryData.brightness || 50,
            batteryData.cpuUsage || 30,
            batteryData.networkActivity || 25
        ];
        
        return {
            drainRate: this.predictBatteryDrain(features),
            remainingTime: this.calculateRemainingTime(batteryData.level, this.predictBatteryDrain(features), batteryData.charging),
            healthScore: this.calculateHealthScore(batteryData),
            recommendations: this.generateRecommendations(batteryData),
            confidence: 0.85
        };
    }

    calculateRemainingTime(level, drainRate, charging) {
        if (charging) {
            return ((100 - level) / 10) * 60; // 10%/hour charging
        } else {
            return (level / drainRate) * 60; // Minutes based on drain rate
        }
    }

    calculateHealthScore(batteryData) {
        const cycles = batteryData.cycles || 0;
        return Math.max(100 - (cycles / 10), 60);
    }

    predictBatteryDrain(features) {
        try {
            const [appUsage, screenTime, brightness, cpuUsage, networkActivity] = features;
            
            // Calculate drain rate based on usage patterns
            let drainRate = 0.5; // Base drain rate
            
            if (screenTime > 6) drainRate += 0.3;
            if (brightness > 80) drainRate += 0.2;
            if (cpuUsage > 70) drainRate += 0.4;
            if (networkActivity > 50) drainRate += 0.1;
            
            return Math.min(2.0, Math.max(0.1, drainRate));
        } catch (error) {
            console.error('Error in ML prediction:', error);
            return 0.8; // Default drain rate
        }
    }

    async generateRecommendations(batteryData) {
        try {
            const recommendations = [];
            
            if (batteryData.screenTime > 8) {
                recommendations.push('📱 Consider reducing screen time to improve battery life');
            }
            
            if (batteryData.brightness > 80) {
                recommendations.push('🔆 Lower screen brightness to save battery');
            }
            
            if (batteryData.cpuUsage > 70) {
                recommendations.push('🔧 Close resource-intensive apps');
            }
            
            if (batteryData.level < 20 && !batteryData.charging) {
                recommendations.push('🔋 Low battery - consider charging soon');
            }
            
            if (batteryData.charging && batteryData.level > 80) {
                recommendations.push('⚡ Consider unplugging to avoid overcharging');
            }
            
            return recommendations.length > 0 ? recommendations : ['✅ Battery usage is optimal'];
        } catch (error) {
            console.error('Error generating recommendations:', error);
            return ['Unable to generate recommendations at this time'];
        }
    }
}

// Create singleton instance
const mlService = new MLService();

// Export both class methods and legacy function exports for compatibility
module.exports = {
    predictBatteryDrain: (features) => mlService.predictBatteryDrain(features),
    generateRecommendations: (batteryData) => mlService.generateRecommendations(batteryData),
    predict: (batteryData) => mlService.predict(batteryData),
    loadModel: () => mlService.loadModel(),
    mlService
};