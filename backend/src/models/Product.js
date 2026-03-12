const db = require('../config/db');

const TABLE = 'products';

const Product = {
  findById: (id) =>
    db(TABLE)
      .select('products.*', 'categories.name as category_name', 'categories.slug as category_slug')
      .leftJoin('categories', 'products.category_id', 'categories.id')
      .where('products.id', id)
      .first(),

  findBySlug: (slug) => db(TABLE).where({ slug }).first(),

  // Список с фильтрами, поиском, сортировкой и пагинацией
  findAll: ({ search, category_id, min_price, max_price, sort = 'created_at', order = 'desc', limit = 12, offset = 0, is_active = true } = {}) => {
    let query = db(TABLE)
      .select('products.*', 'categories.name as category_name')
      .leftJoin('categories', 'products.category_id', 'categories.id');

    if (is_active !== undefined) query = query.where('products.is_active', is_active);
    if (search) query = query.where('products.name', 'like', `%${search}%`);
    if (category_id) query = query.where('products.category_id', category_id);
    if (min_price) query = query.where('products.price', '>=', min_price);
    if (max_price) query = query.where('products.price', '<=', max_price);

    const allowedSorts = ['price', 'name', 'created_at', 'stock'];
    const sortField = allowedSorts.includes(sort) ? `products.${sort}` : 'products.created_at';
    const sortOrder = order === 'asc' ? 'asc' : 'desc';

    return query.orderBy(sortField, sortOrder).limit(limit).offset(offset);
  },

  count: ({ search, category_id, min_price, max_price, is_active = true } = {}) => {
    let query = db(TABLE);
    if (is_active !== undefined) query = query.where({ is_active });
    if (search) query = query.where('name', 'like', `%${search}%`);
    if (category_id) query = query.where({ category_id });
    if (min_price) query = query.where('price', '>=', min_price);
    if (max_price) query = query.where('price', '<=', max_price);
    return query.count('id as total').first();
  },

  create: (data) => db(TABLE).insert(data).then((ids) => Product.findById(ids[0])),

  update: (id, data) => db(TABLE).where({ id }).update({ ...data, updated_at: new Date().toISOString() }),

  delete: (id) => db(TABLE).where({ id }).del(),

  // Средний рейтинг и количество отзывов
  getRating: (id) =>
    db('reviews')
      .where({ product_id: id })
      .select(db.raw('AVG(rating) as avg_rating, COUNT(id) as review_count'))
      .first(),
};

module.exports = Product;
