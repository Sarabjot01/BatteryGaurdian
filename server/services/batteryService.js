const { logBatteryUsage, getBatteryData } = require('./redisService');
const { predictBatteryDrain } = require('./mlService');

const logBatteryUsage = async (usage, deviceId) => {
  const drainRate = await predictBatteryDrain([
    usage.appUsage.length,
    usage.screenTime,
    usage.brightness,
    usage.cpuUsage,
    usage.networkActivity,
  ]);
  await logBatteryUsage({ ...usage, drainRate }, deviceId);
};

module.exports = { logBatteryUsage, getBatteryData };