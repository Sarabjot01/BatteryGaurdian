const express = require('express');
const cors = require('cors');
const { Server } = require('socket.io');
const http = require('http');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(cors());
app.use(express.json());

// Simple in-memory storage for testing
const batteryData = new Map();
const predictions = new Map();

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    server: 'Battery Guardian API',
    version: '1.0.0'
  });
});

// Battery prediction endpoint
app.post('/api/battery/predict', (req, res) => {
  const { deviceId, batteryLevel, cpuUsage, temperature, charging } = req.body;
  
  // AI-powered prediction logic
  const drainRate = charging ? 0 : calculateDrainRate(batteryLevel, cpuUsage, temperature);
  const remainingTime = charging ? 'Charging' : calculateRemainingTime(batteryLevel, drainRate);
  const optimizationScore = calculateOptimizationScore(cpuUsage, temperature);
  
  const prediction = {
    deviceId,
    drainRate: `${drainRate.toFixed(2)}%/h`,
    remainingTime,
    recommendation: generateRecommendation(batteryLevel, cpuUsage, temperature, charging),
    optimizationScore: `${optimizationScore}%`,
    powerEfficiency: optimizationScore > 80 ? 'Excellent' : optimizationScore > 60 ? 'Good' : 'Needs Improvement',
    autoOptimizeRecommended: optimizationScore < 70,
    timestamp: new Date().toISOString()
  };
  
  predictions.set(deviceId, prediction);
  res.json(prediction);
});

// Battery logging endpoint
app.post('/api/battery/log', (req, res) => {
  const { deviceId, batteryLevel, temperature, cpuUsage, timestamp } = req.body;
  
  const logEntry = {
    deviceId,
    batteryLevel,
    temperature,
    cpuUsage,
    timestamp: timestamp || new Date().toISOString(),
    logged: true
  };
  
  batteryData.set(`${deviceId}_${Date.now()}`, logEntry);
  res.json({ success: true, data: logEntry });
});

// Battery stats endpoint
app.get('/api/battery/stats/:deviceId', (req, res) => {
  const { deviceId } = req.params;
  const { period = 'daily' } = req.query;
  
  // Generate realistic mock stats
  const stats = generateStatsForPeriod(period);
  res.json(stats);
});

// Auto optimization endpoint
app.post('/api/battery/optimize', (req, res) => {
  const { deviceId, mode } = req.body;
  
  const result = {
    deviceId,
    mode,
    optimizations: [
      { action: 'CPU frequency reduced', saving: '15%' },
      { action: 'Background apps limited', saving: '20%' },
      { action: 'Screen brightness optimized', saving: '10%' },
      { action: 'Network activity reduced', saving: '8%' }
    ],
    estimatedImprovement: '35-50%',
    timestamp: new Date().toISOString()
  };
  
  res.json(result);
});

// Helper functions
function calculateDrainRate(batteryLevel, cpuUsage, temperature) {
  let baseRate = 2; // 2% per hour base
  
  // CPU usage impact
  if (cpuUsage > 80) baseRate += 3;
  else if (cpuUsage > 50) baseRate += 1.5;
  
  // Temperature impact
  if (temperature > 35) baseRate += 2;
  else if (temperature > 30) baseRate += 0.5;
  
  // Battery level impact (higher drain at low levels)
  if (batteryLevel < 20) baseRate += 1;
  
  return Math.max(0.5, baseRate + (Math.random() - 0.5) * 0.5);
}

function calculateRemainingTime(batteryLevel, drainRate) {
  if (drainRate <= 0) return 'Unknown';
  
  const hoursRemaining = batteryLevel / drainRate;
  const hours = Math.floor(hoursRemaining);
  const minutes = Math.floor((hoursRemaining - hours) * 60);
  
  return `${hours}h ${minutes}m`;
}

function calculateOptimizationScore(cpuUsage, temperature) {
  let score = 100;
  
  // Deduct for high CPU usage
  if (cpuUsage > 80) score -= 30;
  else if (cpuUsage > 60) score -= 15;
  else if (cpuUsage > 40) score -= 5;
  
  // Deduct for high temperature
  if (temperature > 40) score -= 25;
  else if (temperature > 35) score -= 15;
  else if (temperature > 30) score -= 5;
  
  return Math.max(0, score);
}

function generateRecommendation(batteryLevel, cpuUsage, temperature, charging) {
  if (charging) return '🔌 Battery is charging. All systems optimal. Performance is stable.';
  
  const recommendations = [];
  const currentTime = new Date().toLocaleTimeString();
  
  // Critical battery recommendations
  if (batteryLevel < 15) {
    recommendations.push(`⚠️ CRITICAL: Battery at ${batteryLevel}% - Enable low power mode immediately!`);
  } else if (batteryLevel < 25) {
    recommendations.push(`🔋 LOW: Battery at ${batteryLevel}% - Consider charging soon`);
  } else if (batteryLevel < 50) {
    recommendations.push(`📱 MODERATE: Battery at ${batteryLevel}% - Monitor usage`);
  }
  
  // CPU usage recommendations
  if (cpuUsage > 85) {
    recommendations.push(`🖥️ HIGH CPU: ${cpuUsage.toFixed(1)}% usage - Close unnecessary applications immediately`);
  } else if (cpuUsage > 70) {
    recommendations.push(`💻 ELEVATED CPU: ${cpuUsage.toFixed(1)}% usage - Consider reducing background tasks`);
  } else if (cpuUsage > 50) {
    recommendations.push(`⚡ MODERATE CPU: ${cpuUsage.toFixed(1)}% usage - Monitor running applications`);
  }
  
  // Temperature recommendations
  if (temperature > 42) {
    recommendations.push(`🔥 OVERHEATING: ${temperature.toFixed(1)}°C - Stop intensive tasks and cool device!`);
  } else if (temperature > 38) {
    recommendations.push(`🌡️ HIGH TEMP: ${temperature.toFixed(1)}°C - Reduce workload to prevent overheating`);
  } else if (temperature > 35) {
    recommendations.push(`♨️ WARM: ${temperature.toFixed(1)}°C - Monitor temperature closely`);
  }
  
  // Combined recommendations
  if (cpuUsage > 60 && temperature > 32) {
    recommendations.push('🤖 SUGGESTION: Enable AI auto-optimization for better efficiency');
  }
  
  if (batteryLevel < 30 && cpuUsage > 50) {
    recommendations.push('⚡ POWER SAVE: Low battery + high CPU usage detected');
  }
  
  // Time-based recommendations
  const hour = new Date().getHours();
  if (hour >= 22 || hour <= 6) {
    recommendations.push('🌙 NIGHT MODE: Consider enabling dark mode and reducing brightness');
  }
  
  return recommendations.length > 0 
    ? `[${currentTime}] ` + recommendations.join(' | ')
    : `✅ [${currentTime}] Battery optimization is active. All systems performing optimally.`;
}

function generateStatsForPeriod(period) {
  const points = period === 'daily' ? 24 : period === 'weekly' ? 7 : 30;
  
  return {
    period,
    data: Array(points).fill(0).map((_, i) => ({
      timestamp: Date.now() - (points - i) * (period === 'daily' ? 3600000 : 86400000),
      batteryLevel: 20 + Math.random() * 80,
      temperature: 25 + Math.random() * 15,
      cpuUsage: Math.random() * 100,
      drainRate: 1 + Math.random() * 4
    })),
    summary: {
      averageBatteryLevel: 65 + Math.random() * 20,
      averageTemperature: 28 + Math.random() * 5,
      averageCpuUsage: 30 + Math.random() * 30,
      totalOptimizations: Math.floor(Math.random() * 10)
    }
  };
}

// WebSocket for real-time battery updates
io.on('connection', (socket) => {
  console.log('🔌 Client connected');
  socket.on('disconnect', () => console.log('📴 Client disconnected'));
  
  // Send initial battery data
  socket.emit('batteryUpdate', {
    batteryLevel: 75,
    charging: false,
    temperature: 28,
    cpuUsage: 35
  });
});

// Real-time battery updates via WebSocket
setInterval(() => {
  const mockData = {
    batteryLevel: 50 + Math.random() * 50,
    charging: Math.random() > 0.7,
    temperature: 25 + Math.random() * 15,
    cpuUsage: Math.random() * 100,
    timestamp: new Date().toISOString()
  };
  io.emit('batteryUpdate', mockData);
}, 30000); // Every 30 seconds

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`🚀 Battery Guardian Server running on port ${PORT}`);
  console.log(`🏥 Health check: http://localhost:${PORT}/health`);
  console.log(`🔋 API Base: http://localhost:${PORT}/api`);
  console.log(`📊 WebSocket ready for real-time updates`);
});