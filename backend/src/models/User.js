const db = require('../config/db');

const TABLE = 'users';

const User = {
  findById: (id) => db(TABLE).where({ id }).first(),

  findByEmail: (email) => db(TABLE).where({ email }).first(),

  create: (data) => db(TABLE).insert(data).then((ids) => User.findById(ids[0])),

  update: (id, data) => db(TABLE).where({ id }).update({ ...data, updated_at: new Date().toISOString() }),

  findAll: ({ page = 1, limit = 20 } = {}) =>
    db(TABLE)
      .select('id', 'name', 'email', 'role', 'phone', 'created_at')
      .orderBy('created_at', 'desc')
      .limit(limit)
      .offset((page - 1) * limit),

  count: () => db(TABLE).count('id as total').first(),

  // Безопасный объект пользователя (без пароля)
  safe: (user) => {
    if (!user) return null;
    const { password_hash, reset_token, reset_token_expires, ...safe } = user;
    return safe;
  },
};

module.exports = User;
