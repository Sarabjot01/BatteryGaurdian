import React from 'react';

const BatteryStats = ({ data }) => {
  return (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-2">Battery Stats</h2>
      <p>Level: {data.batteryLevel || 'N/A'}%</p>
      <p>Screen Time: {data.screenTime || 0} min</p>
      <p>Brightness: {data.brightness || 0}%</p>
      <p>CPU Usage: {data.cpuUsage || 0}%</p>
      <p>Network: {data.networkActivity || 0} MB/s</p>
    </div>
  );
};

export default BatteryStats;