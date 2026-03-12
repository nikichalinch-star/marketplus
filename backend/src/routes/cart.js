const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const cartController = require('../controllers/cartController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

router.get('/', authenticate, cartController.getCart);

router.post(
  '/',
  authenticate,
  [
    body('product_id').isInt({ min: 1 }).withMessage('Некорректный ID товара'),
    body('quantity').optional().isInt({ min: 1 }).withMessage('Количество должно быть не менее 1'),
  ],
  validate,
  cartController.addItem
);

router.put(
  '/:id',
  authenticate,
  [body('quantity').isInt({ min: 0 }).withMessage('Количество должно быть целым числом')],
  validate,
  cartController.updateItem
);

router.delete('/:id', authenticate, cartController.removeItem);
router.delete('/', authenticate, cartController.clearCart);

module.exports = router;
