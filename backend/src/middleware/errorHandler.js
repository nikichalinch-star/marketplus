/**
 * Глобальный обработчик ошибок Express
 */
function errorHandler(err, req, res, next) {
  console.error('[Error]', err.message);
  if (process.env.NODE_ENV === 'development') {
    console.error(err.stack);
  }

  // Ошибки валидации express-validator
  if (err.type === 'validation') {
    return res.status(400).json({ error: err.message, details: err.details });
  }

  // JWT ошибки
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({ error: 'Недействительный или истёкший токен' });
  }

  // Multer ошибки (загрузка файлов)
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'Файл слишком большой' });
  }

  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Внутренняя ошибка сервера';

  res.status(status).json({ error: message });
}

/**
 * Обработчик 404
 */
function notFound(req, res) {
  res.status(404).json({ error: `Маршрут ${req.method} ${req.path} не найден` });
}

module.exports = { errorHandler, notFound };
