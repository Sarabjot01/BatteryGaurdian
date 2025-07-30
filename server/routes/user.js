const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { setUser, getUser } = require('../services/redisService');

router.post('/register', async (req, res, next) => {
  try {
    const { deviceId, hardware } = req.body;
    await setUser(deviceId, hardware);
    const token = jwt.sign({ deviceId }, process.env.JWT_SECRET, { expiresIn: '1d' });
    const user = await getUser(deviceId);
    res.status(201).json({ token, user });
  } catch (error) {
    next(error);
  }
});

module.exports = router;