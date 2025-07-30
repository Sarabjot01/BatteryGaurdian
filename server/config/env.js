require('dotenv').config();

module.exports = {
  REDIS_HOST: process.env.REDIS_HOST || 'localhost',
  REDIS_PORT: process.env.REDIS_PORT || 6379,
  JWT_SECRET: process.env.JWT_SECRET || 'your_jwt_secret',
  REACT_APP_API_URL: process.env.REACT_APP_API_URL || 'http://localhost:5000',
};