import React from 'react';

const Prediction = ({ data }) => {
  return (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-2">Battery Life Prediction</h2>
      <p>Remaining Time: {data.remainingTime || 'N/A'} min</p>
      <p>Drain Rate: {data.drainRate || 'N/A'} %/min</p>
      <p>Recommendation: {data.recommendation || 'N/A'}</p>
    </div>
  );
};

export default Prediction;