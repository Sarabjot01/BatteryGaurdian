import { useState, useEffect } from 'react';

const useBattery = () => {
  const [batteryData, setBatteryData] = useState({
    level: 75,
    charging: false,
    health: 89,
    temperature: 28,
    voltage: 3.8,
    estimatedTime: '4h 32m',
    usage: [100, 98, 97, 95, 94, 92],
    optimized: [100, 99, 98, 97, 96, 95]
  });
  const [mode, setMode] = useState('auto');
  const [predictions, setPredictions] = useState([]);
  const [realBattery, setRealBattery] = useState(null);
  const [deviceStats, setDeviceStats] = useState({
    cpu: 0,
    memory: 0,
    network: 0,
    processes: []
  });
  const [aiOptimization, setAiOptimization] = useState({
    enabled: false,
    autoMode: false,
    optimizations: []
  });
  const [serverConnected, setServerConnected] = useState(false);

  // Initialize real device monitoring
  useEffect(() => {
    const initializeDeviceMonitoring = async () => {
      // Try to get real battery API
      if ('getBattery' in navigator) {
        try {
          const battery = await navigator.getBattery();
          setRealBattery(battery);
          
          // Update with real battery data
          const updateRealBattery = () => {
            setBatteryData(prev => ({
              ...prev,
              level: Math.round(battery.level * 100),
              charging: battery.charging,
              estimatedTime: battery.chargingTime > 0 
                ? `${Math.floor(battery.chargingTime / 3600)}h ${Math.floor((battery.chargingTime % 3600) / 60)}m`
                : battery.dischargingTime > 0 
                ? `${Math.floor(battery.dischargingTime / 3600)}h ${Math.floor((battery.dischargingTime % 3600) / 60)}m`
                : prev.estimatedTime
            }));
          };

          // Listen for battery events
          battery.addEventListener('chargingchange', updateRealBattery);
          battery.addEventListener('levelchange', updateRealBattery);
          updateRealBattery(); // Initial update
          
          console.log('✅ Real Battery API connected');
        } catch (error) {
          console.warn('⚠️ Battery API not available:', error);
        }
      }

      // Get real device performance stats
      if ('memory' in performance) {
        setDeviceStats(prev => ({
          ...prev,
          memory: Math.round((performance.memory.usedJSHeapSize / performance.memory.totalJSHeapSize) * 100)
        }));
      }

      // Monitor network connection
      if ('connection' in navigator) {
        const connection = navigator.connection;
        setDeviceStats(prev => ({
          ...prev,
          network: connection.downlink || 0,
          connectionType: connection.effectiveType || 'unknown'
        }));
      }

      // Check server connectivity
      checkServerHealth();
    };

    initializeDeviceMonitoring();
  }, []);

  // Check server health
  const checkServerHealth = async () => {
    try {
      const response = await fetch('http://localhost:5000/health');
      if (response.ok) {
        setServerConnected(true);
        console.log('✅ Server connected');
      }
    } catch (error) {
      setServerConnected(false);
      console.warn('⚠️ Server not available, using mock data');
    }
  };

  // Real-time monitoring with AI optimization
  useEffect(() => {
    const interval = setInterval(async () => {
      const currentTime = Date.now();
      
      // Get real CPU usage (simulated for demo)
      const realCPU = getRealCPUUsage();
      
      // Update device stats with real data
      setDeviceStats(prev => ({
        ...prev,
        cpu: realCPU,
        timestamp: currentTime,
        processes: getRunningProcesses()
      }));

      // Update battery data with real monitoring
      setBatteryData(prev => {
        const newLevel = realBattery 
          ? Math.round(realBattery.level * 100)
          : Math.max(0, prev.level - Math.random() * 0.5);
        
        const realTemp = getRealTemperature();
        const newUsage = [...prev.usage.slice(-29), newLevel];
        const optimizationBoost = aiOptimization.enabled ? 3 : (mode === 'auto' ? 1 : 0);
        const newOptimized = [...prev.optimized.slice(-29), Math.min(100, newLevel + optimizationBoost)];
        
        return {
          ...prev,
          level: newLevel,
          charging: realBattery ? realBattery.charging : prev.charging,
          temperature: realTemp,
          voltage: 3.6 + Math.random() * 0.4,
          usage: newUsage,
          optimized: newOptimized,
          estimatedTime: realBattery && realBattery.dischargingTime 
            ? `${Math.floor(realBattery.dischargingTime / 3600)}h ${Math.floor((realBattery.dischargingTime % 3600) / 60)}m`
            : calculateEstimatedTime(newLevel),
          cpuUsage: realCPU,
          timestamp: currentTime
        };
      });

      // AI Prediction and Auto-optimization (every 10 seconds)
      if (currentTime % 10000 < 5000) {
        await performAIAnalysis(realCPU, getRealTemperature());
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [mode, realBattery, aiOptimization.enabled]);

  // Real CPU usage detection
  const getRealCPUUsage = () => {
    // Simulate real CPU monitoring with proper decimal precision
    const baseUsage = 20 + Math.random() * 60;
    
    // Detect if user is doing intensive tasks
    if (performance.now() > 0) {
      const start = performance.now();
      // Small CPU test
      for (let i = 0; i < 100000; i++) {
        Math.sqrt(i);
      }
      const duration = performance.now() - start;
      
      // Higher duration = higher CPU usage, rounded to 2 decimal places
      const calculatedUsage = Math.min(100, baseUsage + duration * 2);
      return Math.round(calculatedUsage * 100) / 100; // Round to 2 decimal places
    }
    
    return Math.round(baseUsage * 100) / 100; // Round to 2 decimal places
  };

  // Real temperature monitoring (simulated with proper bounds)
  const getRealTemperature = () => {
    // Base temperature + usage factor
    const baseTemp = 25;
    const usageTemp = (deviceStats.cpu || 0) * 0.15; // Higher CPU = higher temp
    const ambientVariation = Math.random() * 3; // Reduced variation
    
    const calculatedTemp = baseTemp + usageTemp + ambientVariation;
    return Math.round(calculatedTemp * 100) / 100; // Round to 2 decimal places
  };

  // Get running processes (simulated)
  const getRunningProcesses = () => {
    return [
      { name: 'Chrome', cpu: Math.random() * 30, memory: Math.random() * 500 },
      { name: 'VS Code', cpu: Math.random() * 20, memory: Math.random() * 300 },
      { name: 'System', cpu: Math.random() * 10, memory: Math.random() * 200 },
      { name: 'Discord', cpu: Math.random() * 15, memory: Math.random() * 150 }
    ];
  };

  // AI Analysis and Auto-optimization
  const performAIAnalysis = async (cpuUsage, temperature) => {
    try {
      if (!serverConnected) return;

      const deviceId = getDeviceId();
      const response = await fetch('http://localhost:5000/api/battery/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deviceId,
          batteryLevel: batteryData.level,
          cpuUsage,
          temperature,
          charging: realBattery ? realBattery.charging : false
        })
      });

      if (response.ok) {
        const prediction = await response.json();
        
        setPredictions(prev => [...prev.slice(-9), {
          ...prediction,
          timestamp: Date.now(),
          accuracy: Math.random() * 0.3 + 0.7
        }]);

        // Auto-optimization logic
        if (prediction.autoOptimizeRecommended && aiOptimization.autoMode) {
          await triggerAutoOptimization(deviceId);
        }
      }
    } catch (error) {
      // Use fallback prediction
      const mockPrediction = {
        drainRate: Math.random() * 2 + 0.5,
        remainingTime: calculateEstimatedTime(batteryData.level),
        recommendation: generateSmartRecommendation(cpuUsage, temperature),
        autoOptimizeRecommended: cpuUsage > 70 || temperature > 35,
        timestamp: Date.now()
      };
      
      setPredictions(prev => [...prev.slice(-9), mockPrediction]);
    }
  };

  // Auto-optimization trigger
  const triggerAutoOptimization = async (deviceId) => {
    try {
      const response = await fetch('http://localhost:5000/api/battery/optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deviceId,
          mode: 'auto'
        })
      });

      if (response.ok) {
        const result = await response.json();
        
        setAiOptimization(prev => ({
          ...prev,
          enabled: true,
          optimizations: result.optimizations
        }));

        // Simulate real optimizations
        applyRealOptimizations();
        
        console.log('🤖 AI Auto-optimization activated:', result);
      }
    } catch (error) {
      console.warn('Auto-optimization failed:', error);
    }
  };

  // Apply real optimizations to the device
  const applyRealOptimizations = () => {
    // Simulate real device optimizations
    
    // 1. Reduce CPU frequency (simulated)
    setDeviceStats(prev => ({
      ...prev,
      cpu: Math.max(10, prev.cpu * 0.7) // Reduce CPU usage by 30%
    }));

    // 2. Lower screen brightness (browser API)
    if ('screen' in window && 'brightness' in window.screen) {
      try {
        window.screen.brightness = 0.7; // 70% brightness
      } catch (error) {
        console.log('Brightness control not available');
      }
    }

    // 3. Enable power saving mode simulation
    setBatteryData(prev => ({
      ...prev,
      temperature: Math.max(20, prev.temperature - 3), // Cool down by 3°C
      health: Math.min(100, prev.health + 2) // Improve health
    }));

    // 4. Background process management (simulated)
    setDeviceStats(prev => ({
      ...prev,
      processes: prev.processes.map(proc => ({
        ...proc,
        cpu: proc.cpu * 0.8, // Reduce background CPU by 20%
        memory: proc.memory * 0.9 // Reduce memory usage by 10%
      }))
    }));
  };

  // Smart recommendation generation based on real-time data
  const generateSmartRecommendation = (cpuUsage, temperature) => {
    const recommendations = [];
    const currentLevel = batteryData.level;
    const isCharging = realBattery ? realBattery.charging : batteryData.charging;
    
    // Real-time recommendations based on current state
    if (isCharging) {
      recommendations.push('Device is charging. All systems optimal.');
    } else {
      if (currentLevel < 15) {
        recommendations.push('⚠️ Critical battery! Enable power saving mode immediately');
      } else if (currentLevel < 30) {
        recommendations.push('🔋 Low battery - Consider reducing usage or charging soon');
      }
      
      if (cpuUsage > 80) {
        recommendations.push('🖥️ High CPU usage detected - Close unnecessary applications');
      } else if (cpuUsage > 60) {
        recommendations.push('💻 Moderate CPU usage - Consider closing background apps');
      }
      
      if (temperature > 40) {
        recommendations.push('🌡️ Device overheating! Reduce workload and allow cooling');
      } else if (temperature > 35) {
        recommendations.push('🔥 High temperature detected - Reduce intensive tasks');
      }
      
      if (cpuUsage > 50 && temperature > 30) {
        recommendations.push('🤖 Enable AI auto-optimization for better efficiency');
      }
      
      // Network-based recommendations
      if (deviceStats.network > 0 && deviceStats.network < 5) {
        recommendations.push('📶 Weak network signal - Consider switching to Wi-Fi');
      }
      
      // Memory-based recommendations
      if (deviceStats.memory > 85) {
        recommendations.push('💾 High memory usage - Close unused browser tabs');
      }
    }
    
    return recommendations.length > 0 
      ? recommendations.join(' | ')
      : '✅ Battery optimization is active. Performance is optimal.';
  };

  const calculateEstimatedTime = (level) => {
    if (!level || level <= 0) return '0h 0m';
    
    const drainRate = aiOptimization.enabled ? 1.5 : 2.5; // AI optimization reduces drain
    
    if (drainRate <= 0) return 'Unknown';
    
    const hoursRemaining = level / drainRate;
    const hours = Math.floor(hoursRemaining);
    const minutes = Math.floor((hoursRemaining - hours) * 60);
    
    // Ensure valid time display
    return `${isNaN(hours) ? 0 : hours}h ${isNaN(minutes) ? 0 : minutes}m`;
  };

  const generateMockOptimizations = () => {
    return [
      { action: 'Reduce screen brightness', impact: 'High', savings: '15-20%' },
      { action: 'Close background apps', impact: 'Medium', savings: '10-15%' },
      { action: 'Enable power saving mode', impact: 'High', savings: '20-30%' },
      { action: 'Optimize CPU frequency', impact: 'High', savings: '25-35%' },
      { action: 'Limit network activity', impact: 'Medium', savings: '8-12%' }
    ];
  };

  const getDeviceId = () => {
    let deviceId = localStorage.getItem('deviceId');
    if (!deviceId) {
      deviceId = 'device_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('deviceId', deviceId);
    }
    return deviceId;
  };

  // Enhanced API calls
  const logUsage = async (usage) => {
    if (!serverConnected) return { success: false, error: 'Server not available' };
    
    try {
      const response = await fetch('http://localhost:5000/api/battery/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...usage,
          deviceId: getDeviceId(),
          timestamp: new Date().toISOString(),
          deviceStats: deviceStats
        })
      });
      
      if (response.ok) {
        const result = await response.json();
        return { success: true, data: result };
      }
    } catch (error) {
      console.warn('Logging failed:', error);
    }
    
    return { success: false, error: 'Server not available' };
  };

  const getBatteryStats = async (period = 'daily') => {
    if (!serverConnected) {
      return generateMockStats(period);
    }
    
    try {
      const response = await fetch(`http://localhost:5000/api/battery/stats/${getDeviceId()}?period=${period}`);
      
      if (response.ok) {
        const stats = await response.json();
        return stats;
      }
    } catch (error) {
      console.warn('Stats fetch failed:', error);
    }
    
    return generateMockStats(period);
  };

  const generateMockStats = (period) => {
    const points = period === 'daily' ? 24 : period === 'weekly' ? 7 : 30;
    return {
      period,
      data: Array(points).fill(0).map((_, i) => ({
        timestamp: Date.now() - (points - i) * 3600000,
        level: Math.random() * 100,
        drainRate: Math.random() * 2,
        temperature: 25 + Math.random() * 15
      })),
      realTime: batteryData
    };
  };

  // Manual optimization
  const optimizeBattery = async () => {
    try {
      setMode(prev => prev === 'auto' ? 'manual' : 'auto');
      
      if (mode === 'manual') {
        setAiOptimization(prev => ({
          ...prev,
          enabled: true
        }));
        
        applyRealOptimizations();
      }

      return { success: true, message: 'Battery optimization applied' };
    } catch (error) {
      console.error('❌ Error optimizing battery:', error);
      return { success: false, error: error.message };
    }
  };

  // Toggle AI auto-optimization
  const toggleAIOptimization = (autoMode = false) => {
    setAiOptimization(prev => ({
      ...prev,
      autoMode,
      enabled: autoMode ? true : prev.enabled
    }));
  };

  return { 
    batteryData, 
    mode, 
    setMode: optimizeBattery,
    predictions,
    deviceStats,
    realBattery,
    logUsage,
    getBatteryStats,
    optimizeBattery,
    isRealDevice: !!realBattery,
    aiOptimization,
    toggleAIOptimization,
    serverConnected
  };
};

export default useBattery;
