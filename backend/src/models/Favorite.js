const db = require('../config/db');

const TABLE = 'favorites';

const Favorite = {
  findByUser: (user_id) =>
    db(TABLE)
      .select('favorites.*', 'products.name', 'products.price', 'products.old_price', 'products.image', 'products.stock', 'products.is_active')
      .join('products', 'favorites.product_id', 'products.id')
      .where('favorites.user_id', user_id)
      .orderBy('favorites.created_at', 'desc'),

  findOne: (user_id, product_id) => db(TABLE).where({ user_id, product_id }).first(),

  add: (user_id, product_id) => db(TABLE).insert({ user_id, product_id }),

  remove: (user_id, product_id) => db(TABLE).where({ user_id, product_id }).del(),
};

module.exports = Favorite;
