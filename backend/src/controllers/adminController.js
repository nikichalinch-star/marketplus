const Order = require('../models/Order');
const User = require('../models/User');
const { ORDER_STATUSES } = require('../utils/constants');
const { paginate, paginatedResponse } = require('../utils/helpers');

const adminController = {
  // GET /api/admin/orders
  async getOrders(req, res, next) {
    try {
      const { page, limit, status } = req.query;
      const { page: p, limit: l } = paginate(page, limit);

      const [orders, countResult] = await Promise.all([
        Order.findAll({ page: p, limit: l, status }),
        Order.count({ status }),
      ]);

      res.json(paginatedResponse(orders, parseInt(countResult.total), p, l));
    } catch (err) {
      next(err);
    }
  },

  // PUT /api/admin/orders/:id/status
  async updateOrderStatus(req, res, next) {
    try {
      const { status } = req.body;
      const validStatuses = Object.values(ORDER_STATUSES);

      if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: `Недопустимый статус. Допустимые: ${validStatuses.join(', ')}` });
      }

      const order = await Order.findById(req.params.id);
      if (!order) return res.status(404).json({ error: 'Заказ не найден' });

      await Order.updateStatus(order.id, status);
      const updated = await Order.findById(order.id);
      res.json({ order: updated });
    } catch (err) {
      next(err);
    }
  },

  // GET /api/admin/users
  async getUsers(req, res, next) {
    try {
      const { page, limit } = req.query;
      const { page: p, limit: l } = paginate(page, limit);

      const [users, countResult] = await Promise.all([
        User.findAll({ page: p, limit: l }),
        User.count(),
      ]);

      res.json(paginatedResponse(users, parseInt(countResult.total), p, l));
    } catch (err) {
      next(err);
    }
  },
};

module.exports = adminController;
