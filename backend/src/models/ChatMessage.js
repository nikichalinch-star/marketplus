const db = require('../config/db');

const TABLE = 'chat_messages';

const ChatMessage = {
  // История сообщений между двумя пользователями
  findConversation: (userId, adminId) =>
    db(TABLE)
      .where(function () {
        this.where({ sender_id: userId, receiver_id: adminId }).orWhere({ sender_id: adminId, receiver_id: userId });
      })
      .orderBy('created_at', 'asc'),

  // Все диалоги (для admin): последнее сообщение от каждого пользователя
  findAllConversations: () =>
    db.raw(`
      SELECT cm.*, u.name as sender_name, u.email as sender_email
      FROM chat_messages cm
      JOIN users u ON cm.sender_id = u.id
      WHERE cm.id IN (
        SELECT MAX(id) FROM chat_messages
        WHERE receiver_id = (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
           OR sender_id = (SELECT id FROM users WHERE role = 'admin' LIMIT 1)
        GROUP BY CASE
          WHEN sender_id = (SELECT id FROM users WHERE role = 'admin' LIMIT 1) THEN receiver_id
          ELSE sender_id
        END
      )
      ORDER BY cm.created_at DESC
    `),

  create: (data) => db(TABLE).insert(data),

  markRead: (sender_id, receiver_id) =>
    db(TABLE).where({ sender_id, receiver_id, is_read: false }).update({ is_read: true }),

  unreadCount: (receiver_id) =>
    db(TABLE).where({ receiver_id, is_read: false }).count('id as total').first(),
};

module.exports = ChatMessage;
