const path = require('path');
const multer = require('multer');
const Product = require('../models/Product');
const { slugify, paginate, paginatedResponse } = require('../utils/helpers');

// Настройка multer для загрузки изображений
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `product-${Date.now()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.webp'];
    if (allowed.includes(path.extname(file.originalname).toLowerCase())) {
      cb(null, true);
    } else {
      cb(new Error('Разрешены только изображения: jpg, jpeg, png, webp'));
    }
  },
});

const productController = {
  uploadMiddleware: upload.single('image'),

  // GET /api/products
  async getAll(req, res, next) {
    try {
      const { search, category_id, min_price, max_price, sort, order, page, limit } = req.query;
      const { page: p, limit: l, offset } = paginate(page, limit);

      const filters = { search, category_id, min_price, max_price, sort, order, limit: l, offset };
      const [products, countResult] = await Promise.all([
        Product.findAll(filters),
        Product.count({ search, category_id, min_price, max_price }),
      ]);

      res.json(paginatedResponse(products, parseInt(countResult.total), p, l));
    } catch (err) {
      next(err);
    }
  },

  // GET /api/products/:id
  async getOne(req, res, next) {
    try {
      const product = await Product.findById(req.params.id);
      if (!product) return res.status(404).json({ error: 'Товар не найден' });

      const rating = await Product.getRating(product.id);
      res.json({
        product: {
          ...product,
          avg_rating: rating ? parseFloat(rating.avg_rating || 0).toFixed(1) : '0.0',
          review_count: rating ? parseInt(rating.review_count) : 0,
        },
      });
    } catch (err) {
      next(err);
    }
  },

  // POST /api/products (admin)
  async create(req, res, next) {
    try {
      const { name, description, price, old_price, stock, category_id } = req.body;
      const slug = slugify(name) + '-' + Date.now();

      const product = await Product.create({
        name,
        slug,
        description,
        price: parseFloat(price),
        old_price: old_price ? parseFloat(old_price) : null,
        stock: parseInt(stock) || 0,
        category_id: category_id || null,
        is_active: true,
      });

      res.status(201).json({ product });
    } catch (err) {
      next(err);
    }
  },

  // PUT /api/products/:id (admin)
  async update(req, res, next) {
    try {
      const product = await Product.findById(req.params.id);
      if (!product) return res.status(404).json({ error: 'Товар не найден' });

      const { name, description, price, old_price, stock, category_id, is_active } = req.body;
      const updateData = {};

      if (name !== undefined) { updateData.name = name; updateData.slug = slugify(name) + '-' + product.id; }
      if (description !== undefined) updateData.description = description;
      if (price !== undefined) updateData.price = parseFloat(price);
      if (old_price !== undefined) updateData.old_price = old_price ? parseFloat(old_price) : null;
      if (stock !== undefined) updateData.stock = parseInt(stock);
      if (category_id !== undefined) updateData.category_id = category_id || null;
      if (is_active !== undefined) updateData.is_active = is_active;

      await Product.update(req.params.id, updateData);
      const updated = await Product.findById(req.params.id);
      res.json({ product: updated });
    } catch (err) {
      next(err);
    }
  },

  // DELETE /api/products/:id (admin)
  async delete(req, res, next) {
    try {
      const product = await Product.findById(req.params.id);
      if (!product) return res.status(404).json({ error: 'Товар не найден' });
      await Product.delete(req.params.id);
      res.json({ message: 'Товар удалён' });
    } catch (err) {
      next(err);
    }
  },

  // POST /api/products/:id/upload (admin)
  async uploadImage(req, res, next) {
    try {
      if (!req.file) return res.status(400).json({ error: 'Файл не загружен' });

      const imageUrl = `/uploads/${req.file.filename}`;
      await Product.update(req.params.id, { image: imageUrl });
      res.json({ image: imageUrl });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = productController;
