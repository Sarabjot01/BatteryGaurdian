import React, { useState, useEffect } from 'react';
import useBattery from '../hooks/useBattery';
import BatteryStats from './BatteryStats';
import UsageGraph from './UsageGraph';
import Prediction from './Prediction';

const MobileDashboard = () => {
  const { 
    batteryData, 
    mode, 
    predictions, 
    deviceStats, 
    optimizeBattery, 
    isRealDevice,
    getBatteryStats 
  } = useBattery();
  
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [isOptimizing, setIsOptimizing] = useState(false);

  useEffect(() => {
    const loadStats = async () => {
      const data = await getBatteryStats('daily');
      setStats(data);
    };
    loadStats();
  }, [getBatteryStats]);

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
      minute: '2-digit'
    });
  };

  return (
    <div className="mobile-dashboard">
      {/* Status Bar */}
      <div className="status-bar">
        <div className="device-info">
          <span className={`status-indicator ${isRealDevice ? 'real' : 'demo'}`}>
            {isRealDevice ? '🔋 Real Device' : '🔧 Demo Mode'}
          </span>
          <span className="last-updated">
            Updated: {formatTime(batteryData.timestamp || Date.now())}
          </span>
        </div>
      </div>

      {/* Main Battery Display */}
      <div className="battery-hero">
        <div className="battery-visual">
          <div className="battery-container">
            <div 
              className="battery-level"
              style={{ 
                height: `${batteryData.level}%`,
                backgroundColor: getBatteryColor(batteryData.level)
              }}
            />
            <div className="battery-tip" />
          </div>
          <div className="battery-info">
            <h1 className="battery-percentage">{Math.round(batteryData.level)}%</h1>
            <p className="battery-status">
              {batteryData.charging ? '⚡ Charging' : '🔋 Discharging'}
            </p>
            <p className="battery-time">{batteryData.estimatedTime}</p>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="quick-stats">
          <div className="stat-item">
            <span className="stat-label">Health</span>
            <span className="stat-value">{batteryData.health}%</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Temp</span>
            <span className="stat-value">{Math.round(batteryData.temperature)}°C</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Voltage</span>
            <span className="stat-value">{batteryData.voltage?.toFixed(1)}V</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">CPU</span>
            <span className="stat-value">{deviceStats.cpu}%</span>
          </div>
        </div>

        {/* Optimization Button */}
        <button 
          className={`optimize-btn ${mode} ${isOptimizing ? 'optimizing' : ''}`}
          onClick={handleOptimize}
          disabled={isOptimizing}
        >
          {isOptimizing ? (
            <>
              <div className="spinner" />
              Optimizing...
            </>
          ) : (
            <>
              {mode === 'auto' ? '⚡ Auto Mode' : '🔧 Manual Mode'}
            </>
          )}
        </button>
      </div>

      {/* Tab Navigation */}
      <div className="tab-navigation">
        {[
          { id: 'overview', label: 'Overview', icon: '📊' },
          { id: 'usage', label: 'Usage', icon: '📈' },
          { id: 'predictions', label: 'AI Insights', icon: '🤖' },
          { id: 'settings', label: 'Settings', icon: '⚙️' }
        ].map(tab => (
          <button
            key={tab.id}
            className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="tab-icon">{tab.icon}</span>
            <span className="tab-label">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === 'overview' && (
          <div className="overview-tab">
            <BatteryStats data={batteryData} />
            <div className="recent-activity">
              <h3>Recent Activity</h3>
              <div className="activity-list">
                {predictions.slice(-3).map((pred, idx) => (
                  <div key={idx} className="activity-item">
                    <span className="activity-time">
                      {formatTime(pred.timestamp || Date.now() - idx * 300000)}
                    </span>
                    <span className="activity-desc">
                      Predicted {pred.drainRate?.toFixed(1)}%/h drain rate
                    </span>
                    <span className={`activity-status ${pred.confidence > 0.8 ? 'high' : 'medium'}`}>
                      {Math.round(pred.confidence * 100)}% confidence
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'usage' && (
          <div className="usage-tab">
            <UsageGraph 
              data={batteryData.usage} 
              optimizedData={batteryData.optimized}
              title="Battery Usage Over Time"
            />
            <div className="usage-breakdown">
              <h3>Usage Breakdown</h3>
              <div className="breakdown-list">
                <div className="breakdown-item">
                  <span className="breakdown-label">Screen</span>
                  <div className="breakdown-bar">
                    <div className="breakdown-fill" style={{ width: '35%' }} />
                  </div>
                  <span className="breakdown-value">35%</span>
                </div>
                <div className="breakdown-item">
                  <span className="breakdown-label">Apps</span>
                  <div className="breakdown-bar">
                    <div className="breakdown-fill" style={{ width: '25%' }} />
                  </div>
                  <span className="breakdown-value">25%</span>
                </div>
                <div className="breakdown-item">
                  <span className="breakdown-label">System</span>
                  <div className="breakdown-bar">
                    <div className="breakdown-fill" style={{ width: '20%' }} />
                  </div>
                  <span className="breakdown-value">20%</span>
                </div>
                <div className="breakdown-item">
                  <span className="breakdown-label">Network</span>
                  <div className="breakdown-bar">
                    <div className="breakdown-fill" style={{ width: '15%' }} />
                  </div>
                  <span className="breakdown-value">15%</span>
                </div>
                <div className="breakdown-item">
                  <span className="breakdown-label">Other</span>
                  <div className="breakdown-bar">
                    <div className="breakdown-fill" style={{ width: '5%' }} />
                  </div>
                  <span className="breakdown-value">5%</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'predictions' && (
          <div className="predictions-tab">
            <Prediction 
              predictions={predictions}
              currentLevel={batteryData.level}
            />
            <div className="ai-recommendations">
              <h3>AI Recommendations</h3>
              <div className="recommendations-list">
                {predictions.length > 0 && predictions[predictions.length - 1].optimizations?.map((opt, idx) => (
                  <div key={idx} className="recommendation-item">
                    <div className="recommendation-header">
                      <span className="recommendation-action">{opt.action || opt}</span>
                      <span className={`recommendation-impact ${(opt.impact || 'medium').toLowerCase()}`}>
                        {opt.impact || 'Medium'} Impact
                      </span>
                    </div>
                    <p className="recommendation-savings">
                      Potential savings: {opt.savings || '5-10%'}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="settings-tab">
            <div className="settings-section">
              <h3>Battery Optimization</h3>
              <div className="setting-item">
                <span className="setting-label">Auto Optimization</span>
                <button 
                  className={`toggle-switch ${mode === 'auto' ? 'on' : 'off'}`}
                  onClick={handleOptimize}
                >
                  <div className="toggle-slider" />
                </button>
              </div>
              <div className="setting-item">
                <span className="setting-label">Real-time Monitoring</span>
                <button className="toggle-switch on">
                  <div className="toggle-slider" />
                </button>
              </div>
              <div className="setting-item">
                <span className="setting-label">Push Notifications</span>
                <button className="toggle-switch on">
                  <div className="toggle-slider" />
                </button>
              </div>
            </div>

            <div className="settings-section">
              <h3>Device Information</h3>
              <div className="device-info-list">
                <div className="info-item">
                  <span className="info-label">Device ID</span>
                  <span className="info-value">{localStorage.getItem('deviceId') || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Connection</span>
                  <span className="info-value">{isRealDevice ? 'Real Device' : 'Demo Mode'}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Memory Usage</span>
                  <span className="info-value">{deviceStats.memory || 0}%</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Network Type</span>
                  <span className="info-value">{deviceStats.connectionType || 'WiFi'}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MobileDashboard;
