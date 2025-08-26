import React from 'react';

const Prediction = ({ predictions }) => {
  // Safely access prediction data with fallbacks
  const predictionData = predictions || {};
  
  return (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-2">Battery Life Prediction</h2>
      <div className="space-y-4">
        <div className="prediction-card bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-700 dark:to-gray-600 p-4 rounded-lg">
          <h3 className="font-semibold text-lg mb-2">🔋 Battery Status</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-300">Remaining Time</p>
              <p className="text-xl font-bold text-blue-600 dark:text-blue-400">
                {predictionData.remainingTime || 'Calculating...'}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-300">Drain Rate</p>
              <p className="text-xl font-bold text-orange-600 dark:text-orange-400">
                {predictionData.drainRate || 'N/A'}
              </p>
            </div>
          </div>
        </div>
        
        <div className="recommendation-card bg-gradient-to-r from-green-50 to-emerald-50 dark:from-gray-700 dark:to-gray-600 p-4 rounded-lg">
          <h3 className="font-semibold text-lg mb-2">💡 AI Recommendation</h3>
          <p className="text-gray-700 dark:text-gray-300">
            {predictionData.recommendation || 'Monitor your battery usage patterns for personalized recommendations.'}
          </p>
        </div>
        
        <div className="insights-grid grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="insight-card bg-purple-50 dark:bg-gray-700 p-3 rounded-lg">
            <h4 className="font-medium text-purple-700 dark:text-purple-300">🎯 Optimization Score</h4>
            <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
              {predictionData.optimizationScore || '85%'}
            </p>
          </div>
          
          <div className="insight-card bg-red-50 dark:bg-gray-700 p-3 rounded-lg">
            <h4 className="font-medium text-red-700 dark:text-red-300">⚡ Power Efficiency</h4>
            <p className="text-2xl font-bold text-red-600 dark:text-red-400">
              {predictionData.powerEfficiency || 'Good'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Prediction;