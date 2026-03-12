const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const { authenticate } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/admin');
const { validate } = require('../middleware/validate');

router.get('/', categoryController.getAll);
router.get('/:id', categoryController.getOne);

router.post(
  '/',
  authenticate,
  requireAdmin,
  [body('name').trim().notEmpty().withMessage('Название категории обязательно')],
  validate,
  categoryController.create
);

router.put(
  '/:id',
  authenticate,
  requireAdmin,
  [body('name').optional().trim().notEmpty().withMessage('Название не может быть пустым')],
  validate,
  categoryController.update
);

router.delete('/:id', authenticate, requireAdmin, categoryController.delete);

module.exports = router;
