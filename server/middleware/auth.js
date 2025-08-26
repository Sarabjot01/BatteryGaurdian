const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  // Temporarily bypass auth for testing
  console.log('🔓 Auth bypassed for testing');
  req.user = { id: 'test-user', deviceId: 'test-device' };
  next();
  
  /* Original auth code (temporarily disabled)
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
  */
};