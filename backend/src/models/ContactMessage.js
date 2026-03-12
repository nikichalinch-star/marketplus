const db = require('../config/db');

const TABLE = 'contact_messages';

const ContactMessage = {
  findAll: ({ page = 1, limit = 20 } = {}) =>
    db(TABLE).orderBy('created_at', 'desc').limit(limit).offset((page - 1) * limit),

  findById: (id) => db(TABLE).where({ id }).first(),

  create: (data) => db(TABLE).insert(data),

  markRead: (id) => db(TABLE).where({ id }).update({ is_read: true }),

  unreadCount: () => db(TABLE).where({ is_read: false }).count('id as total').first(),
};

module.exports = ContactMessage;
