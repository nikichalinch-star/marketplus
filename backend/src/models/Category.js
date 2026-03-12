const db = require('../config/db');

const TABLE = 'categories';

const Category = {
  findAll: () => db(TABLE).orderBy('sort_order', 'asc'),

  findById: (id) => db(TABLE).where({ id }).first(),

  findBySlug: (slug) => db(TABLE).where({ slug }).first(),

  create: (data) => db(TABLE).insert(data).then((ids) => Category.findById(ids[0])),

  update: (id, data) => db(TABLE).where({ id }).update(data),

  delete: (id) => db(TABLE).where({ id }).del(),

  // Количество товаров в категории
  productCount: (id) =>
    db('products').where({ category_id: id, is_active: true }).count('id as total').first(),
};

module.exports = Category;
