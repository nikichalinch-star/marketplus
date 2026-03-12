const bcrypt = require('bcryptjs');
const User = require('../models/User');

const userController = {
  // GET /api/users/profile
  async getProfile(req, res, next) {
    try {
      const user = await User.findById(req.user.id);
      if (!user) return res.status(404).json({ error: 'Пользователь не найден' });
      res.json({ user: User.safe(user) });
    } catch (err) {
      next(err);
    }
  },

  // PUT /api/users/profile
  async updateProfile(req, res, next) {
    try {
      const { name, phone, address } = req.body;
      await User.update(req.user.id, { name, phone, address });
      const user = await User.findById(req.user.id);
      res.json({ user: User.safe(user) });
    } catch (err) {
      next(err);
    }
  },

  // PUT /api/users/password
  async changePassword(req, res, next) {
    try {
      const { current_password, new_password } = req.body;
      const user = await User.findById(req.user.id);

      const valid = await bcrypt.compare(current_password, user.password_hash);
      if (!valid) {
        return res.status(400).json({ error: 'Текущий пароль неверен' });
      }

      const password_hash = await bcrypt.hash(new_password, 10);
      await User.update(req.user.id, { password_hash });
      res.json({ message: 'Пароль успешно изменён' });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = userController;
