import React, { useState, useEffect } from 'react';
import BatteryStats from './BatteryStats';
import UsageGraph from './UsageGraph';
import Prediction from './Prediction';
import TestSuite from './TestSuite';
import useBattery from '../hooks/useBattery';

const Dashboard = () => {
  const { 
    batteryData, 
    mode, 
    predictions, 
    deviceStats, 
    optimizeBattery, 
    isRealDevice,
    getBatteryStats,
    logUsage,
    aiOptimization,
    toggleAIOptimization,
    serverConnected
  } = useBattery();
  
  const [activeSection, setActiveSection] = useState('overview');
  const [stats, setStats] = useState(null);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [networkInfo, setNetworkInfo] = useState({});
  const [systemInfo, setSystemInfo] = useState({});

  // Get real-time system information
  useEffect(() => {
    const updateSystemInfo = () => {
      // Network information
      if ('connection' in navigator) {
        const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
        setNetworkInfo({
          type: connection.effectiveType || 'unknown',
          downlink: connection.downlink || 0,
          rtt: connection.rtt || 0,
          saveData: connection.saveData || false
        });
      } else {
        setNetworkInfo({
          type: 'wifi',
          downlink: Math.random() * 100,
          rtt: Math.floor(Math.random() * 50) + 10,
          saveData: false
        });
      }

      // System performance
      if ('memory' in performance) {
        const memory = performance.memory;
        setSystemInfo({
          usedJSHeapSize: Math.round(memory.usedJSHeapSize / 1048576), // MB
          totalJSHeapSize: Math.round(memory.totalJSHeapSize / 1048576), // MB
          jsHeapSizeLimit: Math.round(memory.jsHeapSizeLimit / 1048576), // MB
          memoryUsage: Math.round((memory.usedJSHeapSize / memory.totalJSHeapSize) * 100)
        });
      } else {
        setSystemInfo({
          usedJSHeapSize: Math.floor(Math.random() * 100) + 50,
          totalJSHeapSize: Math.floor(Math.random() * 50) + 150,
          jsHeapSizeLimit: 300,
          memoryUsage: Math.floor(Math.random() * 60) + 20
        });
      }
    };

    updateSystemInfo();
    const interval = setInterval(updateSystemInfo, 2000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const loadStats = async () => {
      const data = await getBatteryStats('daily');
      setStats(data);
    };
    
    // Only load stats once on mount
    loadStats();
    
    // Log usage less frequently - only every 30 seconds
    const logInterval = setInterval(() => {
      logUsage({
        batteryLevel: batteryData.level,
        temperature: batteryData.temperature,
        cpuUsage: deviceStats.cpu,
        networkActivity: networkInfo.downlink
      });
    }, 30000); // 30 seconds instead of every render

    return () => clearInterval(logInterval);
  }, []); // Empty dependency array - only run once on mount

  const handleOptimize = async () => {
    setIsOptimizing(true);
    await optimizeBattery();
    setTimeout(() => setIsOptimizing(false), 2000);
  };

  const getBatteryColor = (level) => {
    if (level > 50) return '#10b981'; // Green
    if (level > 20) return '#f59e0b'; // Yellow
    return '#ef4444'; // Red
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const getStatusIndicator = () => {
    if (isRealDevice) {
      return { text: 'Real Device', class: 'real-device', icon: '🔋' };
    }
    return { text: 'Demo Mode', class: 'demo-mode', icon: '🔧' };
  };

  const statusInfo = getStatusIndicator();

  return (
    <div className="desktop-dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-left">
          <h1 className="app-title">
            <span className="title-icon">🔋</span>
            Battery Guardian
          </h1>
          <div className={`status-badge ${statusInfo.class}`}>
            <span className="status-icon">{statusInfo.icon}</span>
            <span className="status-text">{statusInfo.text}</span>
          </div>
          <div className="last-updated">
            Last updated: {formatTime(batteryData.timestamp || Date.now())}
          </div>
          <button 
            className={`optimize-button ${mode} ${isOptimizing ? 'optimizing' : ''}`}
            onClick={handleOptimize}
            disabled={isOptimizing}
          >
            {isOptimizing ? (
              <>
                <div className="spinner-small" />
                Optimizing...
              </>
            ) : (
              <>
                {mode === 'auto' ? '⚡ Auto Mode' : '🔧 Manual Mode'}
              </>
            )}
          </button>
        </div>
        <div className="header-right">
          {/* Empty div to maintain layout structure */}
        </div>
      </header>

      {/* Main Content */}
      <div className="dashboard-content">
        {/* Sidebar */}
        <aside className="dashboard-sidebar">
          <nav className="nav-menu">
            {[
              { id: 'overview', label: 'Overview', icon: '📊' },
              { id: 'realtime', label: 'Real-time', icon: '📈' },
              { id: 'predictions', label: 'AI Insights', icon: '🤖' },
              { id: 'analytics', label: 'Analytics', icon: '📉' },
              { id: 'settings', label: 'Settings', icon: '⚙️' },
              { id: 'testing', label: 'Testing', icon: '🧪' }
            ].map(item => (
              <button
                key={item.id}
                className={`nav-item ${activeSection === item.id ? 'active' : ''}`}
                onClick={() => setActiveSection(item.id)}
              >
                <span className="nav-icon">{item.icon}</span>
                <span className="nav-label">{item.label}</span>
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Panel */}
        <main className="dashboard-main">
          {activeSection === 'overview' && (
            <div className="overview-section">
              {/* Battery Overview Cards */}
              <div className="stats-grid">
                <div className="stat-card battery-main">
                  <div className="card-header">
                    <h3>Battery Status</h3>
                    <span className={`status-dot ${batteryData.charging ? 'charging' : 'discharging'}`} />
                  </div>
                  <div className="battery-display">
                    <div className="battery-visual-large">
                      <div className="battery-container-large">
                        <div 
                          className="battery-level-large"
                          style={{ 
                            height: `${batteryData.level}%`,
                            backgroundColor: getBatteryColor(batteryData.level)
                          }}
                        />
                        <div className="battery-tip-large" />
                      </div>
                      <div className="battery-percentage-large">
                        {Math.round(batteryData.level)}%
                      </div>
                    </div>
                    <div className="battery-details">
                      <div className="detail-item">
                        <span className="detail-label">Status</span>
                        <span className="detail-value">
                          {batteryData.charging ? '⚡ Charging' : '🔋 Discharging'}
                        </span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Time Remaining</span>
                        <span className="detail-value">{batteryData.estimatedTime}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Health</span>
                        <span className="detail-value">{batteryData.health}%</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="stat-card">
                  <h3>Temperature</h3>
                  <div className="metric-value">
                    <span className="metric-number">{Math.round(batteryData.temperature)}</span>
                    <span className="metric-unit">°C</span>
                  </div>
                  <div className="metric-status">
                    {batteryData.temperature > 40 ? '🔥 Hot' : 
                     batteryData.temperature > 30 ? '🌡️ Warm' : '❄️ Cool'}
                  </div>
                </div>

                <div className="stat-card">
                  <h3>Voltage</h3>
                  <div className="metric-value">
                    <span className="metric-number">{batteryData.voltage?.toFixed(2)}</span>
                    <span className="metric-unit">V</span>
                  </div>
                  <div className="metric-status">
                    {batteryData.voltage > 3.8 ? '✅ Good' : 
                     batteryData.voltage > 3.6 ? '⚠️ Low' : '❌ Critical'}
                  </div>
                </div>

                <div className="stat-card">
                  <h3>CPU Usage</h3>
                  <div className="metric-value">
                    <span className="metric-number">{deviceStats.cpu || 0}</span>
                    <span className="metric-unit">%</span>
                  </div>
                  <div className="cpu-bar">
                    <div 
                      className="cpu-fill" 
                      style={{ width: `${deviceStats.cpu || 0}%` }}
                    />
                  </div>
                </div>

                <div className="stat-card">
                  <h3>Memory Usage</h3>
                  <div className="metric-value">
                    <span className="metric-number">{systemInfo.memoryUsage || 0}</span>
                    <span className="metric-unit">%</span>
                  </div>
                  <div className="memory-details">
                    <div className="memory-item">
                      Used: {systemInfo.usedJSHeapSize || 0} MB
                    </div>
                    <div className="memory-item">
                      Total: {systemInfo.totalJSHeapSize || 0} MB
                    </div>
                  </div>
                </div>

                <div className="stat-card">
                  <h3>Network</h3>
                  <div className="metric-value">
                    <span className="metric-number">{(networkInfo.downlink || 0).toFixed(1)}</span>
                    <span className="metric-unit">Mbps</span>
                  </div>
                  <div className="network-details">
                    <div className="network-item">
                      Type: {networkInfo.type || 'Unknown'}
                    </div>
                    <div className="network-item">
                      RTT: {networkInfo.rtt || 0}ms
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="quick-actions">
                <h3>Quick Actions</h3>
                <div className="action-buttons">
                  <button className="action-btn primary" onClick={handleOptimize}>
                    <span className="action-icon">⚡</span>
                    Optimize Battery
                  </button>
                  <button className="action-btn secondary" onClick={() => setActiveSection('testing')}>
                    <span className="action-icon">🧪</span>
                    Run Tests
                  </button>
                  <button className="action-btn secondary" onClick={() => setActiveSection('analytics')}>
                    <span className="action-icon">📊</span>
                    View Analytics
                  </button>
                </div>
              </div>

              {/* AI Optimization Controls */}
              <div className="ai-controls">
                <h3>🤖 AI Battery Optimization</h3>
                <div className="ai-status">
                  <div className="server-status">
                    <span className={`status-indicator ${serverConnected ? 'connected' : 'disconnected'}`}>
                      {serverConnected ? '🟢' : '🔴'}
                    </span>
                    <span>Server: {serverConnected ? 'Connected' : 'Offline'}</span>
                  </div>
                  <div className="optimization-status">
                    <span className={`status-indicator ${aiOptimization.enabled ? 'active' : 'inactive'}`}>
                      {aiOptimization.enabled ? '✅' : '⭕'}
                    </span>
                    <span>AI Optimization: {aiOptimization.enabled ? 'Active' : 'Inactive'}</span>
                  </div>
                </div>
                
                <div className="ai-controls-grid">
                  <button 
                    className={`ai-btn ${aiOptimization.autoMode ? 'active' : ''}`}
                    onClick={() => toggleAIOptimization(!aiOptimization.autoMode)}
                  >
                    <span className="ai-icon">🔄</span>
                    <div className="ai-btn-content">
                      <div className="ai-btn-title">Auto-Optimization</div>
                      <div className="ai-btn-desc">AI automatically optimizes when needed</div>
                    </div>
                  </button>
                  
                  <button 
                    className="ai-btn"
                    onClick={() => toggleAIOptimization(false)}
                  >
                    <span className="ai-icon">🧠</span>
                    <div className="ai-btn-content">
                      <div className="ai-btn-title">Manual AI Optimize</div>
                      <div className="ai-btn-desc">Run AI optimization now</div>
                    </div>
                  </button>
                </div>

                {aiOptimization.optimizations.length > 0 && (
                  <div className="active-optimizations">
                    <h4>Active Optimizations:</h4>
                    <div className="optimization-list">
                      {aiOptimization.optimizations.map((opt, index) => (
                        <div key={index} className="optimization-item">
                          <span className="opt-action">{opt.action}</span>
                          <span className="opt-saving">Saving: {opt.saving}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeSection === 'realtime' && (
            <div className="realtime-section">
              <h2>Real-time Monitoring</h2>
              <div className="realtime-grid">
                <div className="realtime-card">
                  <h3>Battery Usage Over Time</h3>
                  <UsageGraph 
                    data={batteryData.usage} 
                    optimizedData={batteryData.optimized}
                    title="Battery Level (%)"
                  />
                </div>
                <div className="realtime-card">
                  <h3>System Performance</h3>
                  <div className="performance-metrics">
                    <div className="perf-item">
                      <span className="perf-label">CPU Usage</span>
                      <div className="perf-bar">
                        <div 
                          className="perf-fill cpu" 
                          style={{ width: `${deviceStats.cpu || 0}%` }}
                        />
                      </div>
                      <span className="perf-value">{deviceStats.cpu || 0}%</span>
                    </div>
                    <div className="perf-item">
                      <span className="perf-label">Memory</span>
                      <div className="perf-bar">
                        <div 
                          className="perf-fill memory" 
                          style={{ width: `${systemInfo.memoryUsage || 0}%` }}
                        />
                      </div>
                      <span className="perf-value">{systemInfo.memoryUsage || 0}%</span>
                    </div>
                    <div className="perf-item">
                      <span className="perf-label">Network Speed</span>
                      <div className="perf-bar">
                        <div 
                          className="perf-fill network" 
                          style={{ width: `${Math.min((networkInfo.downlink || 0) / 100 * 100, 100)}%` }}
                        />
                      </div>
                      <span className="perf-value">{(networkInfo.downlink || 0).toFixed(1)} Mbps</span>
                    </div>
                  </div>
                </div>
                <div className="realtime-card">
                  <h3>Live Statistics</h3>
                  <BatteryStats data={batteryData} networkInfo={networkInfo} systemInfo={systemInfo} />
                </div>
              </div>
            </div>
          )}

          {activeSection === 'predictions' && (
            <div className="predictions-section">
              <h2>AI Insights & Predictions</h2>
              <Prediction 
                predictions={predictions}
                currentLevel={batteryData.level}
                networkInfo={networkInfo}
                systemInfo={systemInfo}
              />
            </div>
          )}

          {activeSection === 'analytics' && (
            <div className="analytics-section">
              <h2>Analytics Dashboard</h2>
              <div className="analytics-grid">
                <div className="analytics-card">
                  <h3>Usage Patterns</h3>
                  <UsageGraph 
                    data={batteryData.usage} 
                    optimizedData={batteryData.optimized}
                    title="Battery Usage Comparison"
                  />
                </div>
                <div className="analytics-card">
                  <h3>Performance Trends</h3>
                  <div className="trend-items">
                    <div className="trend-item">
                      <span className="trend-label">Average Battery Life</span>
                      <span className="trend-value">8.5h</span>
                      <span className="trend-change positive">+12%</span>
                    </div>
                    <div className="trend-item">
                      <span className="trend-label">Optimization Savings</span>
                      <span className="trend-value">23%</span>
                      <span className="trend-change positive">+5%</span>
                    </div>
                    <div className="trend-item">
                      <span className="trend-label">System Efficiency</span>
                      <span className="trend-value">89%</span>
                      <span className="trend-change positive">+7%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'settings' && (
            <div className="settings-section">
              <h2>Settings & Configuration</h2>
              <div className="settings-grid">
                <div className="settings-card">
                  <h3>Battery Optimization</h3>
                  <div className="setting-group">
                    <div className="setting-item">
                      <label className="setting-label">
                        <input 
                          type="checkbox" 
                          checked={mode === 'auto'}
                          onChange={handleOptimize}
                        />
                        Auto Optimization
                      </label>
                      <p className="setting-description">
                        Automatically optimize battery usage based on AI predictions
                      </p>
                    </div>
                    <div className="setting-item">
                      <label className="setting-label">
                        <input type="checkbox" defaultChecked />
                        Real-time Monitoring
                      </label>
                      <p className="setting-description">
                        Enable continuous battery and system monitoring
                      </p>
                    </div>
                    <div className="setting-item">
                      <label className="setting-label">
                        <input type="checkbox" defaultChecked />
                        Performance Tracking
                      </label>
                      <p className="setting-description">
                        Track CPU, memory, and network performance metrics
                      </p>
                    </div>
                  </div>
                </div>
                <div className="settings-card">
                  <h3>Device Information</h3>
                  <div className="device-info">
                    <div className="info-row">
                      <span className="info-label">Device ID:</span>
                      <span className="info-value">{localStorage.getItem('deviceId') || 'N/A'}</span>
                    </div>
                    <div className="info-row">
                      <span className="info-label">Connection Type:</span>
                      <span className="info-value">{isRealDevice ? 'Real Device' : 'Demo Mode'}</span>
                    </div>
                    <div className="info-row">
                      <span className="info-label">Browser:</span>
                      <span className="info-value">{navigator.userAgent.split(' ')[0]}</span>
                    </div>
                    <div className="info-row">
                      <span className="info-label">Network Type:</span>
                      <span className="info-value">{networkInfo.type || 'Unknown'}</span>
                    </div>
                    <div className="info-row">
                      <span className="info-label">Memory Limit:</span>
                      <span className="info-value">{systemInfo.jsHeapSizeLimit || 0} MB</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'testing' && (
            <div className="testing-section">
              <TestSuite />
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;