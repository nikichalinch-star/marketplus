const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const contactController = require('../controllers/contactController');
const { authenticate } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/admin');
const { validate } = require('../middleware/validate');

router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Имя обязательно'),
    body('email').isEmail().withMessage('Некорректный email').normalizeEmail(),
    body('message').trim().notEmpty().withMessage('Сообщение обязательно').isLength({ max: 2000 }),
  ],
  validate,
  contactController.create
);

router.get('/', authenticate, requireAdmin, contactController.getAll);
router.put('/:id/read', authenticate, requireAdmin, contactController.markRead);

module.exports = router;
