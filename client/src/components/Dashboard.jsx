import React from 'react';
import BatteryStats from './BatteryStats';
import UsageGraph from './UsageGraph';
import Prediction from './Prediction';
import ModeToggle from './ModeToggle';
import useBattery from '../hooks/useBattery';

const Dashboard = () => {
  const { batteryData, mode, setMode } = useBattery();
  
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-4 text-gray-900 dark:text-white">
        Battery Guardian
      </h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <BatteryStats data={batteryData} />
        <UsageGraph data={batteryData} />
        <Prediction data={batteryData} />
        <ModeToggle mode={mode} setMode={setMode} />
      </div>
    </div>
  );
};

export default Dashboard;