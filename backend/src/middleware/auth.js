const jwt = require('jsonwebtoken');

/**
 * Middleware: проверяет JWT-токен из заголовка Authorization
 * Добавляет req.user = { id, email, role }
 */
function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Требуется авторизация' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Недействительный или истёкший токен' });
  }
}

/**
 * Middleware: опциональная авторизация (не блокирует, если токена нет)
 */
function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      req.user = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      // Токен невалидный — просто не устанавливаем req.user
    }
  }
  next();
}

module.exports = { authenticate, optionalAuth };
