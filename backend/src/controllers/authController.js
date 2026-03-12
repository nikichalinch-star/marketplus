const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const mailService = require('../services/mailService');

function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

const authController = {
  // POST /api/auth/register
  async register(req, res, next) {
    try {
      const { name, email, password } = req.body;

      const existing = await User.findByEmail(email);
      if (existing) {
        return res.status(409).json({ error: 'Пользователь с таким email уже существует' });
      }

      const password_hash = await bcrypt.hash(password, 10);
      const user = await User.create({ name, email, password_hash, role: 'user' });

      const token = generateToken(user);
      res.status(201).json({ token, user: User.safe(user) });
    } catch (err) {
      next(err);
    }
  },

  // POST /api/auth/login
  async login(req, res, next) {
    try {
      const { email, password } = req.body;

      const user = await User.findByEmail(email);
      if (!user) {
        return res.status(401).json({ error: 'Неверный email или пароль' });
      }

      const valid = await bcrypt.compare(password, user.password_hash);
      if (!valid) {
        return res.status(401).json({ error: 'Неверный email или пароль' });
      }

      const token = generateToken(user);
      res.json({ token, user: User.safe(user) });
    } catch (err) {
      next(err);
    }
  },

  // POST /api/auth/logout
  logout(req, res) {
    // JWT stateless — клиент просто удаляет токен
    res.json({ message: 'Выход выполнен успешно' });
  },

  // GET /api/auth/me
  async me(req, res, next) {
    try {
      const user = await User.findById(req.user.id);
      if (!user) return res.status(404).json({ error: 'Пользователь не найден' });
      res.json({ user: User.safe(user) });
    } catch (err) {
      next(err);
    }
  },

  // POST /api/auth/forgot-password
  async forgotPassword(req, res, next) {
    try {
      const { email } = req.body;
      const user = await User.findByEmail(email);

      // Всегда возвращаем 200, чтобы не раскрывать существование email
      if (!user) {
        return res.json({ message: 'Если email зарегистрирован, вы получите письмо с инструкциями' });
      }

      const token = crypto.randomBytes(32).toString('hex');
      const expires = new Date(Date.now() + 60 * 60 * 1000).toISOString(); // 1 час

      await User.update(user.id, { reset_token: token, reset_token_expires: expires });

      // Отправляем email (если настроен)
      await mailService.sendPasswordReset(user.email, token).catch((err) => {
        console.warn('[Mail] Не удалось отправить письмо сброса пароля:', err.message);
      });

      res.json({ message: 'Если email зарегистрирован, вы получите письмо с инструкциями' });
    } catch (err) {
      next(err);
    }
  },

  // POST /api/auth/reset-password
  async resetPassword(req, res, next) {
    try {
      const { token, password } = req.body;

      const user = await User.findByEmail(req.body.email);
      if (
        !user ||
        user.reset_token !== token ||
        !user.reset_token_expires ||
        new Date(user.reset_token_expires) < new Date()
      ) {
        return res.status(400).json({ error: 'Недействительный или истёкший токен сброса пароля' });
      }

      const password_hash = await bcrypt.hash(password, 10);
      await User.update(user.id, {
        password_hash,
        reset_token: null,
        reset_token_expires: null,
      });

      res.json({ message: 'Пароль успешно изменён' });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = authController;
