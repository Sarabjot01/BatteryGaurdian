import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import MobileDashboard from './components/MobileDashboard';
import TestSuite from './components/TestSuite';
import './styles/tailwind.css';
import './styles/mobile.css';
import './styles/desktop.css';

function App() {
  const [viewMode, setViewMode] = useState('auto'); // 'auto', 'desktop', 'mobile', 'test'
  const [actualView, setActualView] = useState('desktop');

  useEffect(() => {
    const detectViewMode = () => {
      if (viewMode === 'auto') {
        // Auto-detect based on screen size and device type
        const isMobile = window.innerWidth <= 768 || /Mobile|Android|iPhone|iPad/.test(navigator.userAgent);
        setActualView(isMobile ? 'mobile' : 'desktop');
      } else if (viewMode === 'test') {
        setActualView('test');
      } else {
        setActualView(viewMode);
      }
    };

    detectViewMode();
    window.addEventListener('resize', detectViewMode);
    return () => window.removeEventListener('resize', detectViewMode);
  }, [viewMode]);

  const handleViewToggle = (mode) => {
    setViewMode(mode);
  };

  return (
    <div className="App">
      {/* Enhanced View Mode Toggle */}
      <div className="view-toggle-container">
        <div className="view-toggle">
          <button
            className={`toggle-btn ${viewMode === 'auto' ? 'active' : ''}`}
            onClick={() => handleViewToggle('auto')}
            title="Auto-detect view based on device"
          >
            <span className="toggle-icon">🔄</span>
            Auto
          </button>
          <button
            className={`toggle-btn ${viewMode === 'desktop' ? 'active' : ''}`}
            onClick={() => handleViewToggle('desktop')}
            title="Desktop view with full dashboard"
          >
            <span className="toggle-icon">🖥️</span>
            Desktop
          </button>
          <button
            className={`toggle-btn ${viewMode === 'mobile' ? 'active' : ''}`}
            onClick={() => handleViewToggle('mobile')}
            title="Mobile-optimized view"
          >
            <span className="toggle-icon">📱</span>
            Mobile
          </button>
          <button
            className={`toggle-btn ${viewMode === 'test' ? 'active' : ''}`}
            onClick={() => handleViewToggle('test')}
            title="Testing and diagnostics view"
          >
            <span className="toggle-icon">🧪</span>
            Tests
          </button>
        </div>
        <div className="view-indicator">
          <span className="indicator-text">
            Current: {
              actualView === 'desktop' ? '🖥️ Desktop' : 
              actualView === 'mobile' ? '📱 Mobile' : 
              '🧪 Testing'
            }
            {viewMode === 'auto' && actualView !== 'test' && ' (Auto-detected)'}
          </span>
          <span className="screen-info">
            Screen: {window.innerWidth}x{window.innerHeight}
          </span>
        </div>
      </div>

      {/* Render appropriate view */}
      {actualView === 'mobile' && <MobileDashboard />}
      {actualView === 'desktop' && <Dashboard />}
      {actualView === 'test' && (
        <div className="test-view-container">
          <TestSuite />
        </div>
      )}
    </div>
  );
}

export default App;