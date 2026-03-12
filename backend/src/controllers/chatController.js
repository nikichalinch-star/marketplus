const ChatMessage = require('../models/ChatMessage');
const db = require('../config/db');

const chatController = {
  // GET /api/chat/messages — история сообщений пользователя с поддержкой
  async getMessages(req, res, next) {
    try {
      // Находим первого администратора
      const admin = await db('users').where({ role: 'admin' }).first();
      if (!admin) return res.status(503).json({ error: 'Служба поддержки недоступна' });

      let messages;
      if (req.user.role === 'admin') {
        // Если запрашивает admin — возвращаем диалог с конкретным пользователем
        const userId = req.query.user_id;
        if (!userId) return res.status(400).json({ error: 'Укажите user_id' });
        messages = await ChatMessage.findConversation(userId, admin.id);
      } else {
        messages = await ChatMessage.findConversation(req.user.id, admin.id);
        // Отмечаем сообщения от admin как прочитанные
        await ChatMessage.markRead(admin.id, req.user.id);
      }

      res.json({ messages });
    } catch (err) {
      next(err);
    }
  },

  // GET /api/chat/conversations — список диалогов (только admin)
  async getConversations(req, res, next) {
    try {
      const result = await ChatMessage.findAllConversations();
      res.json({ conversations: result });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = chatController;
