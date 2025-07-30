const express = require('express');
const cors = require('cors');
const { Server } = require('socket.io');
const http = require('http');
const batteryRoutes = require('./routes/battery');
const userRoutes = require('./routes/user');
const authMiddleware = require('./middleware/auth');
const rateLimitMiddleware = require('./middleware/rateLimit');
const errorHandler = require('./middleware/errorHandler');
const redis = require('./config/redis');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

app.use(cors());
app.use(express.json());
app.use(rateLimitMiddleware);

// Connect to Redis
redis.connect();

app.use('/api/battery', authMiddleware, batteryRoutes);
app.use('/api/user', userRoutes);

app.use(errorHandler);

// WebSocket for real-time battery updates
io.on('connection', (socket) => {
  console.log('Client connected');
  socket.on('disconnect', () => console.log('Client disconnected'));
});

setInterval(async () => {
  const batteryData = await require('./services/batteryService').getBatteryData('test-device');
  io.emit('batteryUpdate', batteryData[batteryData.length - 1] || {});
}, 60000);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));