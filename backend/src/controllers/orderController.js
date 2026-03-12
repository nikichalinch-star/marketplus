const db = require('../config/db');
const Order = require('../models/Order');
const CartItem = require('../models/CartItem');
const Product = require('../models/Product');
const mailService = require('../services/mailService');
const { ORDER_STATUSES } = require('../utils/constants');

const orderController = {
  // GET /api/orders
  async getMyOrders(req, res, next) {
    try {
      const orders = await Order.findByUser(req.user.id);
      res.json({ orders });
    } catch (err) {
      next(err);
    }
  },

  // GET /api/orders/:id
  async getOne(req, res, next) {
    try {
      const order = await Order.findById(req.params.id);
      if (!order) return res.status(404).json({ error: 'Заказ не найден' });

      // Пользователь может видеть только свои заказы (admin видит все)
      if (req.user.role !== 'admin' && order.user_id !== req.user.id) {
        return res.status(403).json({ error: 'Доступ запрещён' });
      }

      const items = await Order.getItems(order.id);
      res.json({ order: { ...order, items } });
    } catch (err) {
      next(err);
    }
  },

  // POST /api/orders
  async create(req, res, next) {
    try {
      const { shipping_name, shipping_phone, shipping_address, shipping_comment, payment_method } = req.body;

      // Получаем корзину пользователя
      const cartItems = await CartItem.findByUser(req.user.id);
      if (!cartItems.length) {
        return res.status(400).json({ error: 'Корзина пуста' });
      }

      // Проверяем наличие товаров
      for (const item of cartItems) {
        if (!item.is_active) {
          return res.status(400).json({ error: `Товар "${item.name}" недоступен` });
        }
        if (item.stock < item.quantity) {
          return res.status(400).json({ error: `Недостаточно товара "${item.name}" на складе` });
        }
      }

      const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

      // Создаём заказ в транзакции
      const order = await db.transaction(async (trx) => {
        const [orderId] = await trx('orders').insert({
          user_id: req.user.id,
          status: ORDER_STATUSES.NEW,
          total: parseFloat(total.toFixed(2)),
          shipping_name,
          shipping_phone,
          shipping_address,
          shipping_comment: shipping_comment || null,
          payment_method: payment_method || 'cash',
        });

        // Добавляем позиции заказа
        const orderItems = cartItems.map((item) => ({
          order_id: orderId,
          product_id: item.product_id,
          product_name: item.name,
          quantity: item.quantity,
          price: item.price,
        }));
        await trx('order_items').insert(orderItems);

        // Уменьшаем остаток товаров
        for (const item of cartItems) {
          await trx('products').where({ id: item.product_id }).decrement('stock', item.quantity);
        }

        // Очищаем корзину
        await trx('cart_items').where({ user_id: req.user.id }).del();

        return trx('orders').where({ id: orderId }).first();
      });

      // Отправляем email-уведомление (не блокируем ответ)
      mailService.sendOrderConfirmation(req.user, order, cartItems).catch((err) => {
        console.warn('[Mail] Не удалось отправить подтверждение заказа:', err.message);
      });

      const items = await Order.getItems(order.id);
      res.status(201).json({ order: { ...order, items } });
    } catch (err) {
      next(err);
    }
  },

  // PUT /api/orders/:id/cancel
  async cancel(req, res, next) {
    try {
      const order = await Order.findById(req.params.id);
      if (!order) return res.status(404).json({ error: 'Заказ не найден' });
      if (order.user_id !== req.user.id) return res.status(403).json({ error: 'Доступ запрещён' });

      if (!['new', 'processing'].includes(order.status)) {
        return res.status(400).json({ error: 'Заказ нельзя отменить на данном этапе' });
      }

      await Order.updateStatus(order.id, ORDER_STATUSES.CANCELLED);

      // Возвращаем товары на склад
      const items = await Order.getItems(order.id);
      for (const item of items) {
        if (item.product_id) {
          await db('products').where({ id: item.product_id }).increment('stock', item.quantity);
        }
      }

      const updated = await Order.findById(order.id);
      res.json({ order: updated });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = orderController;
