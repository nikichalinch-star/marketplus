const { ROLES } = require('../utils/constants');

/**
 * Middleware: проверяет, что пользователь имеет роль admin
 * Должен использоваться ПОСЛЕ authenticate
 */
function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== ROLES.ADMIN) {
    return res.status(403).json({ error: 'Доступ запрещён. Требуются права администратора' });
  }
  next();
}

module.exports = { requireAdmin };
