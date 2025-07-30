import React from 'react';
import { Line } from 'react-chartjs-2';
import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);

const UsageGraph = ({ data }) => {
  const chartData = {
    labels: ['0s', '10s', '20s', '30s', '40s', '50s'],
    datasets: [
      {
        label: 'Battery Usage (%)',
        data: data.usage?.slice(-6) || [100, 98, 97, 95, 94, 92],
        borderColor: '#3B82F6',
        backgroundColor: 'rgba(59, 130, 246, 0.2)',
        fill: true,
      },
      {
        label: 'Optimized Usage (%)',
        data: data.optimized?.slice(-6) || [100, 99, 98, 97, 96, 95],
        borderColor: '#10B981',
        backgroundColor: 'rgba(16, 185, 129, 0.2)',
        fill: true,
      },
    ],
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-2">Usage vs Optimization</h2>
      <Line data={chartData} options={{ responsive: true, scales: { y: { min: 0, max: 100 } } }} />
    </div>
  );
};

export default UsageGraph;