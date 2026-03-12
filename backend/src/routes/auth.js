const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Имя обязательно').isLength({ max: 100 }),
    body('email').isEmail().withMessage('Некорректный email').normalizeEmail(),
    body('password').isLength({ min: 6 }).withMessage('Пароль должен быть не менее 6 символов'),
  ],
  validate,
  authController.register
);

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Некорректный email').normalizeEmail(),
    body('password').notEmpty().withMessage('Пароль обязателен'),
  ],
  validate,
  authController.login
);

router.post('/logout', authenticate, authController.logout);

router.get('/me', authenticate, authController.me);

router.post(
  '/forgot-password',
  [body('email').isEmail().withMessage('Некорректный email').normalizeEmail()],
  validate,
  authController.forgotPassword
);

router.post(
  '/reset-password',
  [
    body('email').isEmail().withMessage('Некорректный email').normalizeEmail(),
    body('token').notEmpty().withMessage('Токен обязателен'),
    body('password').isLength({ min: 6 }).withMessage('Пароль должен быть не менее 6 символов'),
  ],
  validate,
  authController.resetPassword
);

module.exports = router;
