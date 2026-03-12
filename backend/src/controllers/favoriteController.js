const Favorite = require('../models/Favorite');
const Product = require('../models/Product');

const favoriteController = {
  // GET /api/favorites
  async getAll(req, res, next) {
    try {
      const favorites = await Favorite.findByUser(req.user.id);
      res.json({ favorites });
    } catch (err) {
      next(err);
    }
  },

  // POST /api/favorites/:productId
  async add(req, res, next) {
    try {
      const product_id = parseInt(req.params.productId);
      const product = await Product.findById(product_id);
      if (!product) return res.status(404).json({ error: 'Товар не найден' });

      const existing = await Favorite.findOne(req.user.id, product_id);
      if (existing) {
        return res.status(409).json({ error: 'Товар уже в избранном' });
      }

      await Favorite.add(req.user.id, product_id);
      res.status(201).json({ message: 'Добавлено в избранное' });
    } catch (err) {
      next(err);
    }
  },

  // DELETE /api/favorites/:productId
  async remove(req, res, next) {
    try {
      const product_id = parseInt(req.params.productId);
      await Favorite.remove(req.user.id, product_id);
      res.json({ message: 'Удалено из избранного' });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = favoriteController;
