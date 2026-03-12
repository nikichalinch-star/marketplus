const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

router.get('/profile', authenticate, userController.getProfile);

router.put(
  '/profile',
  authenticate,
  [
    body('name').trim().notEmpty().withMessage('Имя обязательно').isLength({ max: 100 }),
    body('phone').optional().isLength({ max: 30 }),
    body('address').optional().isLength({ max: 500 }),
  ],
  validate,
  userController.updateProfile
);

router.put(
  '/password',
  authenticate,
  [
    body('current_password').notEmpty().withMessage('Текущий пароль обязателен'),
    body('new_password').isLength({ min: 6 }).withMessage('Новый пароль должен быть не менее 6 символов'),
  ],
  validate,
  userController.changePassword
);

module.exports = router;
