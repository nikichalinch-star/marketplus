const Category = require('../models/Category');
const { slugify } = require('../utils/helpers');

const categoryController = {
  // GET /api/categories
  async getAll(req, res, next) {
    try {
      const categories = await Category.findAll();
      res.json({ categories });
    } catch (err) {
      next(err);
    }
  },

  // GET /api/categories/:id
  async getOne(req, res, next) {
    try {
      const category = await Category.findById(req.params.id);
      if (!category) return res.status(404).json({ error: 'Категория не найдена' });
      const { total } = await Category.productCount(category.id);
      res.json({ category: { ...category, product_count: total } });
    } catch (err) {
      next(err);
    }
  },

  // POST /api/categories (admin)
  async create(req, res, next) {
    try {
      const { name, description, sort_order } = req.body;
      const slug = slugify(name);

      const existing = await Category.findBySlug(slug);
      if (existing) {
        return res.status(409).json({ error: 'Категория с таким названием уже существует' });
      }

      const category = await Category.create({ name, slug, description, sort_order: sort_order || 0 });
      res.status(201).json({ category });
    } catch (err) {
      next(err);
    }
  },

  // PUT /api/categories/:id (admin)
  async update(req, res, next) {
    try {
      const { name, description, sort_order } = req.body;
      const category = await Category.findById(req.params.id);
      if (!category) return res.status(404).json({ error: 'Категория не найдена' });

      const slug = name ? slugify(name) : category.slug;
      await Category.update(req.params.id, { name, slug, description, sort_order });
      const updated = await Category.findById(req.params.id);
      res.json({ category: updated });
    } catch (err) {
      next(err);
    }
  },

  // DELETE /api/categories/:id (admin)
  async delete(req, res, next) {
    try {
      const category = await Category.findById(req.params.id);
      if (!category) return res.status(404).json({ error: 'Категория не найдена' });
      await Category.delete(req.params.id);
      res.json({ message: 'Категория удалена' });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = categoryController;
