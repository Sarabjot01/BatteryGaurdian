const express = require('express');
const router = express.Router();
const batteryService = require('../services/batteryService');

router.get('/', async (req, res, next) => {
  try {
    const data = await batteryService.getBatteryData(req.user.deviceId);
    res.json(data);
  } catch (error) {
    next(error);
  }
});

router.post('/log', async (req, res, next) => {
  try {
    const { usage, deviceId } = req.body;
    await batteryService.logBatteryUsage(usage, deviceId);
    res.status(201).json({ message: 'Battery usage logged' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;