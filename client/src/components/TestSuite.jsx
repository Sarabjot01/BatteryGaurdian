import React, { useState, useEffect } from 'react';

const TestSuite = () => {
  const [tests, setTests] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [currentTest, setCurrentTest] = useState(null);

  const testSuites = [
    {
      name: 'Battery API Tests',
      tests: [
        {
          name: 'Check Battery API Support',
          test: async () => {
            if ('getBattery' in navigator) {
              const battery = await navigator.getBattery();
              return {
                passed: true,
                result: `Battery API supported. Level: ${Math.round(battery.level * 100)}%`
              };
            }
            return { passed: false, result: 'Battery API not supported' };
          }
        },
        {
          name: 'Test Battery Events',
          test: async () => {
            try {
              if ('getBattery' in navigator) {
                const battery = await navigator.getBattery();
                let eventsFired = 0;
                
                const testListener = () => eventsFired++;
                battery.addEventListener('levelchange', testListener);
                battery.addEventListener('chargingchange', testListener);
                
                // Simulate time passing
                await new Promise(resolve => setTimeout(resolve, 100));
                
                battery.removeEventListener('levelchange', testListener);
                battery.removeEventListener('chargingchange', testListener);
                
                return {
                  passed: true,
                  result: `Event listeners registered successfully`
                };
              }
              return { passed: false, result: 'Battery API not available' };
            } catch (error) {
              return { passed: false, result: `Error: ${error.message}` };
            }
          }
        }
      ]
    },
    {
      name: 'Performance Tests',
      tests: [
        {
          name: 'Memory Usage Detection',
          test: async () => {
            if ('memory' in performance) {
              const memory = performance.memory;
              const usedMB = Math.round(memory.usedJSHeapSize / 1048576);
              const totalMB = Math.round(memory.totalJSHeapSize / 1048576);
              return {
                passed: true,
                result: `Memory: ${usedMB}MB / ${totalMB}MB used`
              };
            }
            return { passed: false, result: 'Performance Memory API not supported' };
          }
        },
        {
          name: 'Network Connection Info',
          test: async () => {
            if ('connection' in navigator) {
              const connection = navigator.connection;
              return {
                passed: true,
                result: `Connection: ${connection.effectiveType}, ${connection.downlink}Mbps`
              };
            }
            return { passed: false, result: 'Network Information API not supported' };
          }
        },
        {
          name: 'CPU Performance Simulation',
          test: async () => {
            const start = performance.now();
            
            // Simulate CPU intensive task
            let sum = 0;
            for (let i = 0; i < 1000000; i++) {
              sum += Math.random();
            }
            
            const duration = performance.now() - start;
            return {
              passed: duration < 1000,
              result: `CPU test completed in ${duration.toFixed(2)}ms`
            };
          }
        }
      ]
    },
    {
      name: 'API Connection Tests',
      tests: [
        {
          name: 'Server Health Check',
          test: async () => {
            try {
              const response = await fetch('http://localhost:5000/health');
              if (response.ok) {
                const data = await response.json();
                return {
                  passed: true,
                  result: `Server healthy: ${data.status} v${data.version}`
                };
              }
              return { passed: false, result: `Server returned ${response.status}` };
            } catch (error) {
              return { passed: false, result: `Connection failed: ${error.message}` };
            }
          }
        },
        {
          name: 'Battery Data Logging',
          test: async () => {
            try {
              const testData = {
                level: 75,
                charging: false,
                temperature: 30,
                deviceId: 'test-device-' + Date.now()
              };
              
              const response = await fetch('http://localhost:5000/api/battery/log', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(testData)
              });
              
              if (response.ok) {
                return { passed: true, result: 'Data logging successful' };
              }
              return { passed: false, result: `Logging failed: ${response.status}` };
            } catch (error) {
              return { passed: false, result: `Error: ${error.message}` };
            }
          }
        },
        {
          name: 'Prediction API',
          test: async () => {
            try {
              const response = await fetch('http://localhost:5000/api/battery/predict', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  deviceId: 'test-device',
                  batteryLevel: 75,
                  cpuUsage: 30,
                  temperature: 25
                })
              });
              
              if (response.ok) {
                const prediction = await response.json();
                return {
                  passed: true,
                  result: `Prediction: ${prediction.drainRate} remaining: ${prediction.remainingTime}`
                };
              }
              return { passed: false, result: `Prediction failed: ${response.status}` };
            } catch (error) {
              return { passed: false, result: `Error: ${error.message}` };
            }
          }
        }
      ]
    },
    {
      name: 'Mobile Compatibility Tests',
      tests: [
        {
          name: 'Touch Support',
          test: async () => {
            const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
            return {
              passed: true,
              result: hasTouch ? 'Touch supported' : 'Mouse only device'
            };
          }
        },
        {
          name: 'Screen Orientation',
          test: async () => {
            if ('orientation' in window) {
              return {
                passed: true,
                result: `Orientation: ${window.orientation}°`
              };
            }
            return { passed: false, result: 'Orientation API not supported' };
          }
        },
        {
          name: 'Viewport Size',
          test: async () => {
            const width = window.innerWidth;
            const height = window.innerHeight;
            const isMobile = width <= 768;
            
            return {
              passed: true,
              result: `${width}x${height} (${isMobile ? 'Mobile' : 'Desktop'})`
            };
          }
        }
      ]
    }
  ];

  const runAllTests = async () => {
    setIsRunning(true);
    setTests([]);
    
    for (const suite of testSuites) {
      for (const test of suite.tests) {
        setCurrentTest(`${suite.name} → ${test.name}`);
        
        try {
          const result = await test.test();
          setTests(prev => [...prev, {
            suite: suite.name,
            name: test.name,
            ...result,
            timestamp: new Date().toLocaleTimeString()
          }]);
        } catch (error) {
          setTests(prev => [...prev, {
            suite: suite.name,
            name: test.name,
            passed: false,
            result: `Unexpected error: ${error.message}`,
            timestamp: new Date().toLocaleTimeString()
          }]);
        }
        
        // Small delay between tests
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }
    
    setCurrentTest(null);
    setIsRunning(false);
  };

  const getPassRate = () => {
    if (tests.length === 0) return 0;
    return Math.round((tests.filter(t => t.passed).length / tests.length) * 100);
  };

  return (
    <div className="test-suite">
      <div className="test-header">
        <h2>🧪 Battery Guardian Test Suite</h2>
        <div className="test-stats">
          <div className="stat">
            <span className="stat-label">Tests Run</span>
            <span className="stat-value">{tests.length}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Pass Rate</span>
            <span className="stat-value">{getPassRate()}%</span>
          </div>
          <div className="stat">
            <span className="stat-label">Status</span>
            <span className={`stat-value ${isRunning ? 'running' : 'idle'}`}>
              {isRunning ? 'Running' : 'Ready'}
            </span>
          </div>
        </div>
      </div>

      <div className="test-controls">
        <button 
          className="run-tests-btn"
          onClick={runAllTests}
          disabled={isRunning}
        >
          {isRunning ? (
            <>
              <div className="spinner" />
              Running Tests...
            </>
          ) : (
            '▶️ Run All Tests'
          )}
        </button>
        
        {currentTest && (
          <div className="current-test">
            <span className="current-test-label">Running:</span>
            <span className="current-test-name">{currentTest}</span>
          </div>
        )}
      </div>

      <div className="test-results">
        {testSuites.map(suite => (
          <div key={suite.name} className="test-suite-section">
            <h3 className="suite-name">{suite.name}</h3>
            <div className="suite-tests">
              {suite.tests.map(test => {
                const result = tests.find(t => t.suite === suite.name && t.name === test.name);
                return (
                  <div 
                    key={test.name}
                    className={`test-item ${result ? (result.passed ? 'passed' : 'failed') : 'pending'}`}
                  >
                    <div className="test-info">
                      <span className="test-status">
                        {result ? (result.passed ? '✅' : '❌') : '⏳'}
                      </span>
                      <span className="test-name">{test.name}</span>
                      {result && (
                        <span className="test-time">{result.timestamp}</span>
                      )}
                    </div>
                    {result && (
                      <div className="test-result">
                        {result.result}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {tests.length > 0 && (
        <div className="test-summary">
          <h3>Test Summary</h3>
          <div className="summary-stats">
            <div className="summary-item">
              <span className="summary-label">Total Tests:</span>
              <span className="summary-value">{tests.length}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Passed:</span>
              <span className="summary-value passed">{tests.filter(t => t.passed).length}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Failed:</span>
              <span className="summary-value failed">{tests.filter(t => !t.passed).length}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Success Rate:</span>
              <span className="summary-value">{getPassRate()}%</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TestSuite;
