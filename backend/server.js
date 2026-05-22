require('dotenv').config();
const app = require('./src/app');
const http = require('http');
const socketIO = require('socket.io');

const PORT = process.env.PORT || 3001;
const server = http.createServer(app);

// Socket.io setup untuk real-time notifications
const io = socketIO(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true
  }
});

// Socket.io event handlers
io.on('connection', (socket) => {
  console.log(`✅ Client connected: ${socket.id}`);

  socket.on('join-user', (userId) => {
    socket.join(`user-${userId}`);
    console.log(`User ${userId} joined room`);
  });

  socket.on('disconnect', () => {
    console.log(`❌ Client disconnected: ${socket.id}`);
  });
});

// Make io accessible to routes
app.set('io', io);

// Start server
server.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════════════╗
║  🚀 BARGE Crypto Airdrop Tracker - Backend Server              ║
║  📍 Running on: http://localhost:${PORT}                        ║
║  🔗 API Base: http://localhost:${PORT}/api/v1                   ║
║  📊 Health Check: http://localhost:${PORT}/health               ║
╚════════════════════════════════════════════════════════════════╝
  `);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

module.exports = server;
