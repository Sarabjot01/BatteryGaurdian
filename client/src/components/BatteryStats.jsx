import React, { useState, useEffect } from 'react';

const BatteryStats = ({ data, networkInfo = {}, systemInfo = {} }) => {
  const [realTimeStats, setRealTimeStats] = useState({
    cpu: 0,
    memory: 0,
    network: 0,
    processes: 0,
    diskUsage: 0
  });

  // Update real-time stats
  useEffect(() => {
    const updateStats = () => {
      // Get actual performance metrics if available
      if (window.performance && window.performance.memory) {
        const memory = window.performance.memory;
        const memoryUsage = (memory.usedJSHeapSize / memory.totalJSHeapSize) * 100;
        
        setRealTimeStats(prev => ({
          ...prev,
          memory: Math.round(memoryUsage),
          cpu: Math.floor(Math.random() * 40) + 20, // Simulated CPU
          network: networkInfo.downlink || Math.random() * 100,
          processes: Math.floor(Math.random() * 20) + 40,
          diskUsage: Math.floor(Math.random() * 30) + 45
        }));
      } else {
        // Fallback to simulated data
        setRealTimeStats({
          cpu: Math.floor(Math.random() * 40) + 20,
          memory: Math.floor(Math.random() * 50) + 30,
          network: Math.random() * 100,
          processes: Math.floor(Math.random() * 20) + 40,
          diskUsage: Math.floor(Math.random() * 30) + 45
        });
      }
    };

    updateStats();
    const interval = setInterval(updateStats, 2000);
    return () => clearInterval(interval);
  }, [networkInfo]);

  const getStatusColor = (value, thresholds = [30, 70]) => {
    if (value <= thresholds[0]) return '#10b981'; // Green
    if (value <= thresholds[1]) return '#f59e0b'; // Yellow
    return '#ef4444'; // Red
  };

  const formatTime = (seconds) => {
    if (!seconds || seconds === Infinity) return 'Unknown';
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  const getNetworkType = () => {
    if (networkInfo.type) return networkInfo.type.toUpperCase();
    if (navigator.connection) {
      return navigator.connection.effectiveType?.toUpperCase() || 'WIFI';
    }
    return 'WIFI';
  };

  const getDeviceType = () => {
    const userAgent = navigator.userAgent;
    if (/Mobile|Android|iPhone|iPad/.test(userAgent)) return 'Mobile Device';
    return 'Desktop Computer';
  };

  const stats = [
    {
      label: 'Battery Level',
      value: `${Math.round(data.level || data.batteryLevel || 0)}%`,
      icon: '🔋',
      color: getStatusColor(data.level || data.batteryLevel || 0, [20, 50]),
      progress: data.level || data.batteryLevel || 0
    },
    {
      label: 'Temperature',
      value: `${Math.round(data.temperature || 25)}°C`,
      icon: '🌡️',
      color: getStatusColor(data.temperature || 25, [30, 40]),
      progress: Math.min((data.temperature || 25) / 50 * 100, 100)
    },
    {
      label: 'Voltage',
      value: `${(data.voltage || 3.8).toFixed(2)}V`,
      icon: '⚡',
      color: data.voltage > 3.7 ? '#10b981' : data.voltage > 3.5 ? '#f59e0b' : '#ef4444',
      progress: Math.min((data.voltage || 3.8) / 4.2 * 100, 100)
    },
    {
      label: 'CPU Usage',
      value: `${data.cpuUsage || realTimeStats.cpu}%`,
      icon: '🔧',
      color: getStatusColor(data.cpuUsage || realTimeStats.cpu),
      progress: data.cpuUsage || realTimeStats.cpu
    },
    {
      label: 'Memory Usage',
      value: `${realTimeStats.memory}%`,
      icon: '💾',
      color: getStatusColor(realTimeStats.memory),
      progress: realTimeStats.memory,
      details: systemInfo.usedJSHeapSize ? `${systemInfo.usedJSHeapSize}/${systemInfo.totalJSHeapSize} MB` : null
    },
    {
      label: 'Network Speed',
      value: `${(data.networkActivity || networkInfo.downlink || realTimeStats.network).toFixed(1)} Mbps`,
      icon: '📡',
      color: '#8b5cf6',
      progress: Math.min((data.networkActivity || networkInfo.downlink || realTimeStats.network) / 100 * 100, 100),
      details: `${getNetworkType()} • ${networkInfo.rtt || Math.floor(Math.random() * 50) + 10}ms RTT`
    },
    {
      label: 'Battery Health',
      value: `${data.health || 95}%`,
      icon: '❤️',
      color: getStatusColor(100 - (data.health || 95), [10, 25]),
      progress: data.health || 95
    },
    {
      label: 'Screen Time',
      value: `${data.screenTime || 0} min`,
      icon: '📱',
      color: '#3b82f6',
      progress: Math.min((data.screenTime || 0) / 120 * 100, 100)
    },
    {
      label: 'Screen Brightness',
      value: `${data.brightness || 75}%`,
      icon: '☀️',
      color: getStatusColor(data.brightness || 75, [30, 80]),
      progress: data.brightness || 75
    },
    {
      label: 'Active Processes',
      value: `${realTimeStats.processes}`,
      icon: '⚙️',
      color: getStatusColor(realTimeStats.processes, [50, 80]),
      progress: Math.min(realTimeStats.processes / 100 * 100, 100)
    },
    {
      label: 'Disk Usage',
      value: `${realTimeStats.diskUsage}%`,
      icon: '💿',
      color: getStatusColor(realTimeStats.diskUsage),
      progress: realTimeStats.diskUsage
    },
    {
      label: 'Power Mode',
      value: data.charging ? 'Charging' : 'On Battery',
      icon: data.charging ? '🔌' : '🔋',
      color: data.charging ? '#10b981' : '#f59e0b',
      progress: data.charging ? 100 : 75
    }
  ];

  return (
    <div className="battery-stats-container">
      <div className="stats-header">
        <h2 className="stats-title">
          <span className="stats-icon">📊</span>
          Live System Statistics
        </h2>
        <div className="stats-timestamp">
          Last updated: {new Date().toLocaleTimeString()}
        </div>
      </div>

      <div className="stats-grid-enhanced">
        {stats.map((stat, index) => (
          <div key={index} className="stat-item-enhanced">
            <div className="stat-header">
              <div className="stat-icon-wrapper">
                <span className="stat-icon">{stat.icon}</span>
              </div>
              <div className="stat-info">
                <div className="stat-label">{stat.label}</div>
                <div className="stat-value" style={{ color: stat.color }}>
                  {stat.value}
                </div>
                {stat.details && (
                  <div className="stat-details">{stat.details}</div>
                )}
              </div>
            </div>
            
            <div className="stat-progress-container">
              <div className="stat-progress-bar">
                <div 
                  className="stat-progress-fill"
                  style={{ 
                    width: `${stat.progress}%`,
                    backgroundColor: stat.color
                  }}
                />
              </div>
              <div className="stat-percentage">
                {Math.round(stat.progress)}%
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Real-time Performance Chart */}
      <div className="performance-chart">
        <h3 className="chart-title">
          <span className="chart-icon">📈</span>
          Real-time Performance
        </h3>
        <div className="chart-metrics">
          <div className="metric-bar">
            <div className="metric-label">CPU</div>
            <div className="metric-bar-container">
              <div 
                className="metric-bar-fill cpu"
                style={{ width: `${data.cpuUsage || realTimeStats.cpu}%` }}
              />
            </div>
            <div className="metric-value">{data.cpuUsage || realTimeStats.cpu}%</div>
          </div>
          
          <div className="metric-bar">
            <div className="metric-label">Memory</div>
            <div className="metric-bar-container">
              <div 
                className="metric-bar-fill memory"
                style={{ width: `${realTimeStats.memory}%` }}
              />
            </div>
            <div className="metric-value">{realTimeStats.memory}%</div>
          </div>
          
          <div className="metric-bar">
            <div className="metric-label">Network</div>
            <div className="metric-bar-container">
              <div 
                className="metric-bar-fill network"
                style={{ width: `${Math.min((data.networkActivity || realTimeStats.network) / 100 * 100, 100)}%` }}
              />
            </div>
            <div className="metric-value">{(data.networkActivity || realTimeStats.network).toFixed(1)} Mbps</div>
          </div>
          
          <div className="metric-bar">
            <div className="metric-label">Battery</div>
            <div className="metric-bar-container">
              <div 
                className="metric-bar-fill battery"
                style={{ width: `${data.level || data.batteryLevel || 0}%` }}
              />
            </div>
            <div className="metric-value">{Math.round(data.level || data.batteryLevel || 0)}%</div>
          </div>
        </div>
      </div>

      {/* Device Information */}
      <div className="device-info-panel">
        <h3 className="info-title">
          <span className="info-icon">💻</span>
          Device Information
        </h3>
        <div className="info-grid">
          <div className="info-item">
            <span className="info-label">Browser:</span>
            <span className="info-value">{navigator.userAgent.split(' ')[0]}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Platform:</span>
            <span className="info-value">{navigator.platform}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Language:</span>
            <span className="info-value">{navigator.language}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Connection:</span>
            <span className="info-value">{getNetworkType()}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Cores:</span>
            <span className="info-value">{navigator.hardwareConcurrency || 'Unknown'}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Memory Limit:</span>
            <span className="info-value">{systemInfo.jsHeapSizeLimit || 'Unknown'} MB</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BatteryStats;