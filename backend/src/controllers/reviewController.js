const Review = require('../models/Review');
const Product = require('../models/Product');

const reviewController = {
  // GET /api/products/:id/reviews
  async getByProduct(req, res, next) {
    try {
      const reviews = await Review.findByProduct(req.params.id);
      res.json({ reviews });
    } catch (err) {
      next(err);
    }
  },

  // POST /api/products/:id/reviews
  async create(req, res, next) {
    try {
      const product_id = parseInt(req.params.id);
      const { rating, comment } = req.body;

      const product = await Product.findById(product_id);
      if (!product) return res.status(404).json({ error: 'Товар не найден' });

      const existing = await Review.findByUserAndProduct(req.user.id, product_id);
      if (existing) {
        return res.status(409).json({ error: 'Вы уже оставили отзыв на этот товар' });
      }

      const review = await Review.create({
        user_id: req.user.id,
        product_id,
        rating: parseInt(rating),
        comment: comment || null,
      });

      // Получаем отзыв с именем пользователя
      const full = await Review.findByProduct(product_id).then((reviews) =>
        reviews.find((r) => r.id === review.id)
      );

      res.status(201).json({ review: full });
    } catch (err) {
      next(err);
    }
  },

  // DELETE /api/reviews/:id
  async delete(req, res, next) {
    try {
      const review = await Review.findById(req.params.id);
      if (!review) return res.status(404).json({ error: 'Отзыв не найден' });

      if (review.user_id !== req.user.id && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Доступ запрещён' });
      }

      await Review.delete(review.id);
      res.json({ message: 'Отзыв удалён' });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = reviewController;
