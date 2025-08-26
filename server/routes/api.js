const express = require('express');
const router = express.Router();
const { logBatteryUsage, getBatteryData } = require('../services/batteryService');
const { predictBatteryDrain } = require('../services/mlService');

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: '1.0.0'
  });
});

// Get battery statistics for a device
router.get('/stats/:deviceId', async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { period = 'daily' } = req.query;
    
    const data = await getBatteryData(deviceId);
    
    // Process data based on period
    const now = Date.now();
    let filteredData = data;
    
    switch (period) {
      case 'hourly':
        filteredData = data.filter(item => 
          (now - new Date(item.timestamp).getTime()) < 3600000 // 1 hour
        );
        break;
      case 'daily':
        filteredData = data.filter(item => 
          (now - new Date(item.timestamp).getTime()) < 86400000 // 24 hours
        );
        break;
      case 'weekly':
        filteredData = data.filter(item => 
          (now - new Date(item.timestamp).getTime()) < 604800000 // 7 days
        );
        break;
      case 'monthly':
        filteredData = data.filter(item => 
          (now - new Date(item.timestamp).getTime()) < 2592000000 // 30 days
        );
        break;
    }

    // Calculate statistics
    const stats = {
      period,
      deviceId,
      totalEntries: filteredData.length,
      averageBatteryLevel: filteredData.length > 0 
        ? filteredData.reduce((sum, item) => sum + (item.batteryLevel || 0), 0) / filteredData.length
        : 0,
      averageDrainRate: filteredData.length > 0
        ? filteredData.reduce((sum, item) => sum + (item.drainRate || 0), 0) / filteredData.length
        : 0,
      data: filteredData.slice(-100), // Last 100 entries
      summary: {
        minLevel: Math.min(...filteredData.map(item => item.batteryLevel || 0)),
        maxLevel: Math.max(...filteredData.map(item => item.batteryLevel || 0)),
        averageTemperature: filteredData.length > 0
          ? filteredData.reduce((sum, item) => sum + (item.temperature || 0), 0) / filteredData.length
          : 0
      }
    };

    res.json(stats);
  } catch (error) {
    console.error('Error getting battery stats:', error);
    res.status(500).json({ error: 'Failed to get battery statistics' });
  }
});

// Get prediction for battery drain
router.post('/predict', async (req, res) => {
  try {
    const { deviceId, batteryLevel, cpuUsage, temperature, charging } = req.body;
    
    // Prepare features for ML model
    const features = [
      cpuUsage || 0,
      temperature || 25,
      batteryLevel || 50,
      charging ? 0 : 1, // 0 for charging, 1 for discharging
      Math.random() * 100 // network activity placeholder
    ];

    const drainRate = await predictBatteryDrain(features);
    
    // Generate additional predictions
    const estimatedHours = batteryLevel > 0 ? batteryLevel / Math.max(drainRate, 0.1) : 0;
    const confidence = Math.random() * 0.3 + 0.7; // 0.7 to 1.0

    // Generate optimization suggestions
    const optimizations = [];
    
    if (cpuUsage > 70) {
      optimizations.push({
        action: 'Close CPU intensive applications',
        impact: 'High',
        savings: '15-25%'
      });
    }
    
    if (temperature > 35) {
      optimizations.push({
        action: 'Allow device to cool down',
        impact: 'Medium',
        savings: '8-15%'
      });
    }
    
    if (batteryLevel < 20 && !charging) {
      optimizations.push({
        action: 'Enable power saving mode',
        impact: 'High',
        savings: '20-40%'
      });
    }

    if (optimizations.length === 0) {
      optimizations.push({
        action: 'Reduce screen brightness',
        impact: 'Medium',
        savings: '10-15%'
      });
    }

    const prediction = {
      deviceId,
      drainRate: Math.max(0, drainRate),
      estimatedHours: Math.max(0, estimatedHours),
      confidence,
      optimizations,
      timestamp: new Date().toISOString(),
      factors: {
        cpuUsage,
        temperature,
        batteryLevel,
        charging
      }
    };

    res.json(prediction);
  } catch (error) {
    console.error('Error generating prediction:', error);
    res.status(500).json({ error: 'Failed to generate prediction' });
  }
});

// Log battery usage data
router.post('/log', async (req, res) => {
  try {
    const { deviceId, ...usageData } = req.body;
    
    if (!deviceId) {
      return res.status(400).json({ error: 'Device ID is required' });
    }

    const result = await logBatteryUsage(usageData, deviceId);
    
    res.json({
      success: true,
      message: 'Battery usage logged successfully',
      data: result,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error logging battery usage:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to log battery usage',
      message: error.message 
    });
  }
});

// Get current battery data for a device
router.get('/current/:deviceId', async (req, res) => {
  try {
    const { deviceId } = req.params;
    const data = await getBatteryData(deviceId);
    
    const currentData = data.length > 0 ? data[data.length - 1] : null;
    
    if (!currentData) {
      return res.status(404).json({ error: 'No battery data found for this device' });
    }

    res.json({
      deviceId,
      ...currentData,
      dataAge: Date.now() - new Date(currentData.timestamp).getTime()
    });
  } catch (error) {
    console.error('Error getting current battery data:', error);
    res.status(500).json({ error: 'Failed to get current battery data' });
  }
});

// Optimize battery settings
router.post('/optimize/:deviceId', async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { mode = 'auto' } = req.body;
    
    // Simulate optimization process
    const optimizationResults = {
      deviceId,
      mode,
      appliedOptimizations: [
        'CPU frequency reduced',
        'Background app refresh disabled',
        'Screen brightness optimized',
        'Network activity optimized'
      ],
      estimatedSavings: '15-25%',
      timestamp: new Date().toISOString()
    };

    // Log the optimization
    await logBatteryUsage({
      event: 'optimization_applied',
      mode,
      optimizations: optimizationResults.appliedOptimizations,
      timestamp: new Date().toISOString()
    }, deviceId);

    res.json({
      success: true,
      message: 'Battery optimization applied',
      results: optimizationResults
    });
  } catch (error) {
    console.error('Error optimizing battery:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to optimize battery' 
    });
  }
});

module.exports = router;
