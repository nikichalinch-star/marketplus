const db = require('../config/db');

const TABLE = 'orders';

const Order = {
  findById: (id) => db(TABLE).where({ id }).first(),

  findByUser: (user_id) =>
    db(TABLE).where({ user_id }).orderBy('created_at', 'desc'),

  findAll: ({ page = 1, limit = 20, status } = {}) => {
    let query = db(TABLE)
      .select('orders.*', 'users.name as user_name', 'users.email as user_email')
      .join('users', 'orders.user_id', 'users.id')
      .orderBy('orders.created_at', 'desc');
    if (status) query = query.where('orders.status', status);
    return query.limit(limit).offset((page - 1) * limit);
  },

  count: ({ status } = {}) => {
    let query = db(TABLE).count('id as total');
    if (status) query = query.where({ status });
    return query.first();
  },

  create: (data) => db(TABLE).insert(data).then((ids) => Order.findById(ids[0])),

  updateStatus: (id, status) =>
    db(TABLE).where({ id }).update({ status, updated_at: new Date().toISOString() }),

  getItems: (order_id) =>
    db('order_items')
      .select('order_items.*', 'products.image')
      .leftJoin('products', 'order_items.product_id', 'products.id')
      .where({ order_id }),
};

module.exports = Order;
