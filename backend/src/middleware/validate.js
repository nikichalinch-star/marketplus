const { validationResult } = require('express-validator');

/**
 * Middleware: проверяет результаты валидации express-validator
 * Если есть ошибки — возвращает 400 с деталями
 */
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Ошибка валидации',
      details: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
}

module.exports = { validate };
