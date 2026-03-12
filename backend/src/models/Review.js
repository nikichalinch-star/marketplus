const db = require('../config/db');

const TABLE = 'reviews';

const Review = {
  findByProduct: (product_id) =>
    db(TABLE)
      .select('reviews.*', 'users.name as user_name')
      .join('users', 'reviews.user_id', 'users.id')
      .where({ product_id })
      .orderBy('reviews.created_at', 'desc'),

  findById: (id) => db(TABLE).where({ id }).first(),

  findByUserAndProduct: (user_id, product_id) => db(TABLE).where({ user_id, product_id }).first(),

  create: (data) => db(TABLE).insert(data).then((ids) => Review.findById(ids[0])),

  delete: (id) => db(TABLE).where({ id }).del(),
};

module.exports = Review;
