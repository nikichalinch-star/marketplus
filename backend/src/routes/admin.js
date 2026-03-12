const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const adminController = require('../controllers/adminController');
const statsController = require('../controllers/statsController');
const { authenticate } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/admin');
const { validate } = require('../middleware/validate');

// Все маршруты требуют авторизации и роли admin
router.use(authenticate, requireAdmin);

router.get('/orders', adminController.getOrders);
router.put(
  '/orders/:id/status',
  [body('status').notEmpty().withMessage('Статус обязателен')],
  validate,
  adminController.updateOrderStatus
);
router.get('/users', adminController.getUsers);
router.get('/stats', statsController.getStats);

module.exports = router;
