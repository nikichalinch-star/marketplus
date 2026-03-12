const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const productController = require('../controllers/productController');
const reviewController = require('../controllers/reviewController');
const { authenticate } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/admin');
const { validate } = require('../middleware/validate');

router.get('/', productController.getAll);
router.get('/:id', productController.getOne);

router.post(
  '/',
  authenticate,
  requireAdmin,
  [
    body('name').trim().notEmpty().withMessage('Название товара обязательно'),
    body('price').isFloat({ min: 0 }).withMessage('Цена должна быть положительным числом'),
    body('stock').optional().isInt({ min: 0 }).withMessage('Остаток должен быть целым числом'),
  ],
  validate,
  productController.create
);

router.put('/:id', authenticate, requireAdmin, productController.update);

router.delete('/:id', authenticate, requireAdmin, productController.delete);

router.post(
  '/:id/upload',
  authenticate,
  requireAdmin,
  productController.uploadMiddleware,
  productController.uploadImage
);

// Отзывы к товару
router.get('/:id/reviews', reviewController.getByProduct);
router.post(
  '/:id/reviews',
  authenticate,
  [
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Рейтинг должен быть от 1 до 5'),
    body('comment').optional().isLength({ max: 1000 }),
  ],
  validate,
  reviewController.create
);

module.exports = router;
