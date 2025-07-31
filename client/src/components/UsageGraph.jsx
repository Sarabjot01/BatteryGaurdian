import React from 'react';

const UsageGraph = ({ data }) => {
  // Sample data for the graph
  const usageData = data?.usage?.slice(-6) || [100, 98, 97, 95, 94, 92];
  const optimizedData = data?.optimized?.slice(-6) || [100, 99, 98, 97, 96, 95];
  const labels = ['0s', '10s', '20s', '30s', '40s', '50s'];

  // Simple SVG chart
  const maxValue = 100;
  const height = 200;
  const width = 400;
  const padding = 40;

  const createPath = (dataPoints) => {
    const step = (width - 2 * padding) / (dataPoints.length - 1);
    return dataPoints
      .map((value, index) => {
        const x = padding + index * step;
        const y = height - padding - ((value / maxValue) * (height - 2 * padding));
        return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
      })
      .join(' ');
  };

  return (
    <div className="usage-graph">
      <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem' }}>
        Battery Usage Over Time
      </h3>
      
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
        <svg width={width} height={height} style={{ border: '1px solid #e5e7eb', borderRadius: '0.5rem' }}>
          {/* Grid lines */}
          {[0, 25, 50, 75, 100].map(value => {
            const y = height - padding - ((value / maxValue) * (height - 2 * padding));
            return (
              <g key={value}>
                <line
                  x1={padding}
                  y1={y}
                  x2={width - padding}
                  y2={y}
                  stroke="#f3f4f6"
                  strokeWidth="1"
                />
                <text
                  x={padding - 10}
                  y={y + 4}
                  fontSize="12"
                  fill="#6b7280"
                  textAnchor="end"
                >
                  {value}%
                </text>
              </g>
            );
          })}
          
          {/* X-axis labels */}
          {labels.map((label, index) => {
            const x = padding + index * ((width - 2 * padding) / (labels.length - 1));
            return (
              <text
                key={label}
                x={x}
                y={height - 10}
                fontSize="12"
                fill="#6b7280"
                textAnchor="middle"
              >
                {label}
              </text>
            );
          })}
          
          {/* Usage line */}
          <path
            d={createPath(usageData)}
            fill="none"
            stroke="#3b82f6"
            strokeWidth="2"
          />
          
          {/* Optimized line */}
          <path
            d={createPath(optimizedData)}
            fill="none"
            stroke="#10b981"
            strokeWidth="2"
          />
          
          {/* Data points */}
          {usageData.map((value, index) => {
            const x = padding + index * ((width - 2 * padding) / (usageData.length - 1));
            const y = height - padding - ((value / maxValue) * (height - 2 * padding));
            return (
              <circle
                key={`usage-${index}`}
                cx={x}
                cy={y}
                r="3"
                fill="#3b82f6"
              />
            );
          })}
          
          {optimizedData.map((value, index) => {
            const x = padding + index * ((width - 2 * padding) / (optimizedData.length - 1));
            const y = height - padding - ((value / maxValue) * (height - 2 * padding));
            return (
              <circle
                key={`optimized-${index}`}
                cx={x}
                cy={y}
                r="3"
                fill="#10b981"
              />
            );
          })}
        </svg>
      </div>
      
      {/* Legend */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ width: '12px', height: '12px', backgroundColor: '#3b82f6', borderRadius: '50%' }}></div>
          <span>Current Usage</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ width: '12px', height: '12px', backgroundColor: '#10b981', borderRadius: '50%' }}></div>
          <span>Optimized Usage</span>
        </div>
      </div>
    </div>
  );
};

export default UsageGraph;