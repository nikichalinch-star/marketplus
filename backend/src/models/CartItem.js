const db = require('../config/db');

const TABLE = 'cart_items';

const CartItem = {
  findByUser: (user_id) =>
    db(TABLE)
      .select('cart_items.*', 'products.name', 'products.price', 'products.image', 'products.stock', 'products.is_active')
      .join('products', 'cart_items.product_id', 'products.id')
      .where('cart_items.user_id', user_id),

  findOne: (user_id, product_id) => db(TABLE).where({ user_id, product_id }).first(),

  findById: (id) => db(TABLE).where({ id }).first(),

  add: (user_id, product_id, quantity = 1) =>
    db(TABLE).insert({ user_id, product_id, quantity }),

  update: (id, quantity) =>
    db(TABLE).where({ id }).update({ quantity, updated_at: new Date().toISOString() }),

  delete: (id) => db(TABLE).where({ id }).del(),

  clearByUser: (user_id) => db(TABLE).where({ user_id }).del(),
};

module.exports = CartItem;
