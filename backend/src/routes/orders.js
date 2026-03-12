const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

router.get('/', authenticate, orderController.getMyOrders);
router.get('/:id', authenticate, orderController.getOne);

router.post(
  '/',
  authenticate,
  [
    body('shipping_name').trim().notEmpty().withMessage('Имя получателя обязательно'),
    body('shipping_phone').trim().notEmpty().withMessage('Телефон обязателен'),
    body('shipping_address').trim().notEmpty().withMessage('Адрес доставки обязателен'),
    body('payment_method').optional().isIn(['cash', 'card', 'online']).withMessage('Некорректный способ оплаты'),
  ],
  validate,
  orderController.create
);

router.put('/:id/cancel', authenticate, orderController.cancel);

module.exports = router;
