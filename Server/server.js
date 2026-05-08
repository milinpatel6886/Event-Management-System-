require('dotenv').config();
const http = require('http');
const app = require('./app');
const connectDB = require('./src/config/db');
const { initSocket } = require('./src/services/socket.service');

const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();
  const server = http.createServer(app);
  initSocket(server);
  server.listen(PORT, () => {
    console.log(`\n🚀 EventPro server → http://localhost:${PORT}`);
    console.log(`📡 Environment    → ${process.env.NODE_ENV || 'development'}`);
    console.log(`🔑 JWT secret     → ${process.env.JWT_SECRET ? 'configured ✅' : 'MISSING ❌'}\n`);
  });
  process.on('unhandledRejection', (err) => {
    console.error('Unhandled Rejection:', err.message);
    server.close(() => process.exit(1));
  });
};

start();
