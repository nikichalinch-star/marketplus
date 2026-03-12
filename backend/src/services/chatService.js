const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const ChatMessage = require('../models/ChatMessage');
const db = require('../config/db');

function setupSocket(server) {
  const io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:3000',
      credentials: true,
    },
  });

  // Middleware: аутентификация через JWT
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) return next(new Error('Требуется авторизация'));

    try {
      socket.user = jwt.verify(token, process.env.JWT_SECRET);
      next();
    } catch {
      next(new Error('Недействительный токен'));
    }
  });

  io.on('connection', async (socket) => {
    const user = socket.user;
    console.log(`[Chat] Подключён: ${user.email} (${user.role})`);

    // Пользователь присоединяется к своей комнате
    socket.join(`user:${user.id}`);

    // Если admin — присоединяется к комнате admin
    if (user.role === 'admin') {
      socket.join('admin');
    }

    // Отправка сообщения
    socket.on('send_message', async (data) => {
      try {
        const { message, receiver_id } = data;
        if (!message || !message.trim()) return;

        let actualReceiverId = receiver_id;

        // Если пользователь (не admin) — отправляем первому admin
        if (user.role !== 'admin') {
          const admin = await db('users').where({ role: 'admin' }).first();
          if (!admin) return socket.emit('error', { message: 'Служба поддержки недоступна' });
          actualReceiverId = admin.id;
        }

        const [id] = await ChatMessage.create({
          sender_id: user.id,
          receiver_id: actualReceiverId,
          message: message.trim(),
        });

        const msg = {
          id,
          sender_id: user.id,
          receiver_id: actualReceiverId,
          message: message.trim(),
          is_read: false,
          created_at: new Date().toISOString(),
          sender_name: user.name || user.email,
        };

        // Отправляем отправителю
        socket.emit('new_message', msg);

        // Отправляем получателю
        if (user.role === 'admin') {
          io.to(`user:${actualReceiverId}`).emit('new_message', msg);
        } else {
          io.to('admin').emit('new_message', { ...msg, user_id: user.id });
        }
      } catch (err) {
        console.error('[Chat] Ошибка отправки сообщения:', err.message);
        socket.emit('error', { message: 'Не удалось отправить сообщение' });
      }
    });

    socket.on('disconnect', () => {
      console.log(`[Chat] Отключён: ${user.email}`);
    });
  });

  return io;
}

module.exports = { setupSocket };
