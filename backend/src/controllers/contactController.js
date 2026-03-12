const ContactMessage = require('../models/ContactMessage');
const mailService = require('../services/mailService');

const contactController = {
  // POST /api/contact
  async create(req, res, next) {
    try {
      const { name, email, subject, message } = req.body;
      await ContactMessage.create({ name, email, subject, message });

      // Уведомление администратору
      mailService.sendContactNotification({ name, email, subject, message }).catch((err) => {
        console.warn('[Mail] Не удалось отправить уведомление о сообщении:', err.message);
      });

      res.status(201).json({ message: 'Сообщение отправлено. Мы свяжемся с вами в ближайшее время.' });
    } catch (err) {
      next(err);
    }
  },

  // GET /api/contact (admin)
  async getAll(req, res, next) {
    try {
      const messages = await ContactMessage.findAll();
      res.json({ messages });
    } catch (err) {
      next(err);
    }
  },

  // PUT /api/contact/:id/read (admin)
  async markRead(req, res, next) {
    try {
      await ContactMessage.markRead(req.params.id);
      res.json({ message: 'Отмечено как прочитанное' });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = contactController;
