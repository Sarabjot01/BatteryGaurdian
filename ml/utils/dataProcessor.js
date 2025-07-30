const tf = require('@tensorflow/tfjs-node');
const fs = require('fs');
const path = require('path');

class BatteryDataProcessor {
    constructor() {
        this.model = null;
        this.scaler = null;
        this.isLoaded = false;
    }

    async loadModel() {
        try {
            const modelPath = path.join(__dirname, '../models/battery_model/model.json');
            const scalerPath = path.join(__dirname, '../models/battery_model/scaler_params.json');
            
            if (fs.existsSync(modelPath)) {
                this.model = await tf.loadLayersModel(`file://${modelPath}`);
                console.log('✅ TensorFlow.js model loaded successfully');
            } else {
                console.log('⚠️  TensorFlow.js model not found, using fallback prediction');
            }
            
            if (fs.existsSync(scalerPath)) {
                this.scaler = JSON.parse(fs.readFileSync(scalerPath, 'utf8'));
                console.log('✅ Scaler parameters loaded successfully');
            }
            
            this.isLoaded = true;
        } catch (error) {
            console.error('❌ Error loading ML model:', error);
            this.isLoaded = false;
        }
    }

    normalizeFeatures(features) {
        if (!this.scaler) {
            return features;
        }
        
        const normalized = features.map((feature, index) => {
            return (feature - this.scaler.mean[index]) / this.scaler.scale[index];
        });
        
        return normalized;
    }

    async predictBatteryHealth(batteryData) {
        try {
            const { voltage, current, temperature, charge_cycles, time_since_charge } = batteryData;
            
            // Features: [voltage, current, temperature, charge_cycles, time_since_charge]
            const features = [
                voltage || 3.7,
                current || 1.0,
                temperature || 25,
                charge_cycles || 0,
                time_since_charge || 0
            ];

            if (this.model && this.isLoaded) {
                // Use ML model for prediction
                const normalizedFeatures = this.normalizeFeatures(features);
                const inputTensor = tf.tensor2d([normalizedFeatures]);
                
                const prediction = this.model.predict(inputTensor);
                const result = await prediction.data();
                
                // Clean up tensors
                inputTensor.dispose();
                prediction.dispose();
                
                // Convert from 0-1 to 0-100 percentage
                const healthPercentage = Math.round(result[0] * 100);
                
                return {
                    health_percentage: Math.max(0, Math.min(100, healthPercentage)),
                    prediction_confidence: 0.85,
                    method: 'ml_model'
                };
            } else {
                // Fallback rule-based prediction
                return this.fallbackPrediction(features);
            }
        } catch (error) {
            console.error('Error in battery health prediction:', error);
            return this.fallbackPrediction([3.7, 1.0, 25, 0, 0]);
        }
    }

    fallbackPrediction(features) {
        const [voltage, current, temperature, charge_cycles, time_since_charge] = features;
        
        let health = 100;
        
        // Cycle degradation (4% per 100 cycles)
        health -= (charge_cycles / 100) * 4;
        
        // Temperature impact
        if (temperature > 25) {
            health -= (temperature - 25) * 0.2;
        }
        
        // Voltage stress
        health -= Math.abs(voltage - 3.7) * 5;
        
        // Time since charge impact
        if (time_since_charge > 12) {
            health -= (time_since_charge - 12) * 0.1;
        }
        
        return {
            health_percentage: Math.max(10, Math.min(100, Math.round(health))),
            prediction_confidence: 0.65,
            method: 'rule_based'
        };
    }

    generateBatteryRecommendations(healthData, currentStats) {
        const recommendations = [];
        
        if (healthData.health_percentage < 80) {
            recommendations.push("🔋 Battery health is declining. Consider reducing heavy usage.");
        }
        
        if (currentStats.temperature > 30) {
            recommendations.push("🌡️ Device is running hot. Close unnecessary apps and ensure good ventilation.");
        }
        
        if (currentStats.charge_cycles > 500) {
            recommendations.push("🔄 High charge cycles detected. Consider battery calibration.");
        }
        
        if (currentStats.voltage < 3.5) {
            recommendations.push("⚡ Low voltage detected. Charge your device soon.");
        }
        
        return recommendations;
    }
}

// Legacy export for backward compatibility
export function normalizeData(data) {
  const means = [2, 10, 50, 20, 0.5]; // Example means for [app_usage, screen_time, brightness, cpu_usage, network_activity]
  const stds = [1, 5, 25, 10, 0.2]; // Example stds
  return data.map((val, i) => (val - means[i]) / stds[i]);
}

module.exports = BatteryDataProcessor;