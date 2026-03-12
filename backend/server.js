require('dotenv').config();
const http = require('http');
const app = require('./src/app');
const { setupSocket } = require('./src/services/chatService');

const PORT = process.env.PORT || 3000;

const server = http.createServer(app);

// Инициализация Socket.IO для чата
setupSocket(server);

server.listen(PORT, () => {
  console.log(`\n🚀 Сервер запущен: http://localhost:${PORT}`);
  console.log(`📦 Режим: ${process.env.NODE_ENV || 'development'}`);
  console.log(`📁 База данных: ${process.env.DB_FILENAME || 'database.sqlite'}\n`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM получен. Завершение работы...');
  server.close(() => {
    console.log('Сервер остановлен');
    process.exit(0);
  });
});
