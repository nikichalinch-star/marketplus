const db = require('../config/db');

const statsController = {
  // GET /api/admin/stats или /api/stats
  async getStats(req, res, next) {
    try {
      const [
        usersCount,
        ordersCount,
        ordersTotal,
        productsCount,
        recentOrders,
        ordersByStatus,
      ] = await Promise.all([
        db('users').where({ role: 'user' }).count('id as total').first(),
        db('orders').count('id as total').first(),
        db('orders').whereNot({ status: 'cancelled' }).sum('total as sum').first(),
        db('products').where({ is_active: true }).count('id as total').first(),
        db('orders')
          .select('orders.*', 'users.name as user_name')
          .join('users', 'orders.user_id', 'users.id')
          .orderBy('orders.created_at', 'desc')
          .limit(5),
        db('orders').select('status').count('id as count').groupBy('status'),
      ]);

      res.json({
        stats: {
          users: parseInt(usersCount.total),
          orders: parseInt(ordersCount.total),
          revenue: parseFloat(ordersTotal.sum || 0).toFixed(2),
          products: parseInt(productsCount.total),
        },
        recent_orders: recentOrders,
        orders_by_status: ordersByStatus,
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = statsController;
