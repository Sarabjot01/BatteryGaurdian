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

  // Simulate battery monitoring
  useEffect(() => {
    const interval = setInterval(async () => {
      // Simulate battery drain
      setBatteryData(prev => {
        const newLevel = Math.max(0, prev.level - Math.random() * 0.5);
        const newUsage = [...prev.usage.slice(-5), newLevel];
        const newOptimized = [...prev.optimized.slice(-5), Math.min(100, newLevel + 3)];
        
        return {
          ...prev,
          level: newLevel,
          temperature: 25 + Math.random() * 10,
          voltage: 3.6 + Math.random() * 0.4,
          usage: newUsage,
          optimized: newOptimized,
          estimatedTime: calculateEstimatedTime(newLevel)
        };
      });

      // Simulate predictions
      try {
        const mockPrediction = {
          drainRate: Math.random() * 2 + 0.5,
          optimizations: generateMockOptimizations(),
          confidence: Math.random() * 0.3 + 0.7
        };
        
        setPredictions(prev => [...prev.slice(-9), mockPrediction]);
      } catch (error) {
        console.error('Error getting prediction:', error);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const calculateEstimatedTime = (level) => {
    const hours = Math.floor(level / 20);
    const minutes = Math.floor((level % 20) * 3);
    return `${hours}h ${minutes}m`;
  };

  const generateMockOptimizations = () => {
    const optimizations = [
      'Reduce screen brightness',
      'Close background apps',
      'Enable power saving mode',
      'Turn off Wi-Fi when not needed',
      'Reduce screen timeout'
    ];
    
    return optimizations.slice(0, Math.floor(Math.random() * 3) + 1);
  };

  const toggleMode = () => {
    setMode(prev => prev === 'auto' ? 'manual' : 'auto');
  };

  // Mock API calls
  const logUsage = async (usage) => {
    try {
      console.log('Logging usage:', usage);
      return { success: true };
    } catch (error) {
      console.error('Error logging usage:', error);
      return { success: false };
    }
  };

  const getBatteryStats = async () => {
    try {
      return {
        daily: batteryData,
        weekly: Array(7).fill(0).map(() => Math.random() * 100),
        monthly: Array(30).fill(0).map(() => Math.random() * 100)
      };
    } catch (error) {
      console.error('Error getting battery stats:', error);
      return null;
    }
  };

  return { 
    batteryData, 
    mode, 
    setMode: toggleMode,
    predictions,
    logUsage,
    getBatteryStats
  };
};

export default useBattery;
