const CartItem = require('../models/CartItem');
const Product = require('../models/Product');

const cartController = {
  // GET /api/cart
  async getCart(req, res, next) {
    try {
      const items = await CartItem.findByUser(req.user.id);
      const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      res.json({ items, total: parseFloat(total.toFixed(2)) });
    } catch (err) {
      next(err);
    }
  },

  // POST /api/cart
  async addItem(req, res, next) {
    try {
      const { product_id, quantity = 1 } = req.body;

      const product = await Product.findById(product_id);
      if (!product || !product.is_active) {
        return res.status(404).json({ error: 'Товар не найден' });
      }
      if (product.stock < quantity) {
        return res.status(400).json({ error: 'Недостаточно товара на складе' });
      }

      const existing = await CartItem.findOne(req.user.id, product_id);
      if (existing) {
        const newQty = existing.quantity + quantity;
        if (product.stock < newQty) {
          return res.status(400).json({ error: 'Недостаточно товара на складе' });
        }
        await CartItem.update(existing.id, newQty);
      } else {
        await CartItem.add(req.user.id, product_id, quantity);
      }

      const items = await CartItem.findByUser(req.user.id);
      const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      res.json({ items, total: parseFloat(total.toFixed(2)) });
    } catch (err) {
      next(err);
    }
  },

  // PUT /api/cart/:id
  async updateItem(req, res, next) {
    try {
      const { quantity } = req.body;
      const item = await CartItem.findById(req.params.id);

      if (!item || item.user_id !== req.user.id) {
        return res.status(404).json({ error: 'Позиция корзины не найдена' });
      }

      if (quantity <= 0) {
        await CartItem.delete(item.id);
      } else {
        const product = await Product.findById(item.product_id);
        if (product.stock < quantity) {
          return res.status(400).json({ error: 'Недостаточно товара на складе' });
        }
        await CartItem.update(item.id, quantity);
      }

      const items = await CartItem.findByUser(req.user.id);
      const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
      res.json({ items, total: parseFloat(total.toFixed(2)) });
    } catch (err) {
      next(err);
    }
  },

  // DELETE /api/cart/:id
  async removeItem(req, res, next) {
    try {
      const item = await CartItem.findById(req.params.id);
      if (!item || item.user_id !== req.user.id) {
        return res.status(404).json({ error: 'Позиция корзины не найдена' });
      }
      await CartItem.delete(item.id);

      const items = await CartItem.findByUser(req.user.id);
      const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
      res.json({ items, total: parseFloat(total.toFixed(2)) });
    } catch (err) {
      next(err);
    }
  },

  // DELETE /api/cart
  async clearCart(req, res, next) {
    try {
      await CartItem.clearByUser(req.user.id);
      res.json({ items: [], total: 0 });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = cartController;
