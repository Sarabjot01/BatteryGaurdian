const { client } = require('../config/redis');

const setUser = async (deviceId, hardware) => {
  await client.hSet(`user:${deviceId}`, {
    deviceId,
    hardware: JSON.stringify(hardware),
    createdAt: new Date().toISOString(),
  });
};

const getUser = async (deviceId) => {
  const user = await client.hGetAll(`user:${deviceId}`);
  return {
    deviceId: user.deviceId,
    hardware: JSON.parse(user.hardware || '{}'),
    createdAt: user.createdAt,
  };
};

const logBatteryUsage = async (usage, deviceId) => {
  const timestamp = Date.now();
  const key = `battery:${deviceId}:${timestamp}`;
  await client.hSet(key, {
    batteryLevel: usage.batteryLevel,
    appUsage: JSON.stringify(usage.appUsage),
    screenTime: usage.screenTime,
    brightness: usage.brightness,
    cpuUsage: usage.cpuUsage,
    networkActivity: usage.networkActivity,
    drainRate: usage.drainRate,
  });
  await client.zAdd(`battery:${deviceId}`, { score: timestamp, value: key });
};

const getBatteryData = async (deviceId) => {
  const keys = await client.zRange(`battery:${deviceId}`, -10, -1);
  const data = [];
  for (const key of keys) {
    const entry = await client.hGetAll(key);
    data.push({
      batteryLevel: parseFloat(entry.batteryLevel) || 0,
      appUsage: JSON.parse(entry.appUsage || '[]'),
      screenTime: parseFloat(entry.screenTime) || 0,
      brightness: parseFloat(entry.brightness) || 0,
      cpuUsage: parseFloat(entry.cpuUsage) || 0,
      networkActivity: parseFloat(entry.networkActivity) || 0,
      drainRate: parseFloat(entry.drainRate) || 0,
    });
  }
  return data;
};

module.exports = { setUser, getUser, logBatteryUsage, getBatteryData };