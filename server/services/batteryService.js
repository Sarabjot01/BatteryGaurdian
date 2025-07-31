const { client } = require('../config/redis');
const { predictBatteryDrain } = require('./mlService');

const logBatteryUsage = async (usage, deviceId) => {
  try {
    const drainRate = await predictBatteryDrain([
      usage.appUsage || 0,
      usage.screenTime || 0,
      usage.brightness || 50,
      usage.cpuUsage || 0,
      usage.networkActivity || 0,
    ]);
    
    const batteryData = { 
      ...usage, 
      drainRate,
      timestamp: new Date().toISOString(),
      deviceId 
    };
    
    await client.lpush(`battery:${deviceId}`, JSON.stringify(batteryData));
    await client.ltrim(`battery:${deviceId}`, 0, 99); // Keep last 100 entries
    
    return batteryData;
  } catch (error) {
    console.error('Error logging battery usage:', error);
    throw error;
  }
};

const getBatteryData = async (deviceId) => {
  try {
    const data = await client.lrange(`battery:${deviceId}`, 0, -1);
    return data.map(item => JSON.parse(item));
  } catch (error) {
    console.error('Error getting battery data:', error);
    return [];
  }
};

module.exports = { logBatteryUsage, getBatteryData };