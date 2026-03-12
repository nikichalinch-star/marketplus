const transporter = require('../config/mail');

const FROM = process.env.MAIL_FROM || 'Shop <noreply@shop.com>';

const mailService = {
  async sendOrderConfirmation(user, order, items) {
    if (!process.env.MAIL_USER) return; // Email не настроен

    const itemsList = items
      .map((i) => `<tr><td>${i.name}</td><td>${i.quantity}</td><td>${i.price} ₽</td></tr>`)
      .join('');

    await transporter.sendMail({
      from: FROM,
      to: user.email,
      subject: `Заказ #${order.id} подтверждён`,
      html: `
        <h2>Спасибо за заказ!</h2>
        <p>Ваш заказ <strong>#${order.id}</strong> принят и находится в обработке.</p>
        <h3>Состав заказа:</h3>
        <table border="1" cellpadding="8" style="border-collapse:collapse">
          <tr><th>Товар</th><th>Кол-во</th><th>Цена</th></tr>
          ${itemsList}
        </table>
        <p><strong>Итого: ${order.total} ₽</strong></p>
        <p>Адрес доставки: ${order.shipping_address}</p>
        <p>Способ оплаты: ${order.payment_method}</p>
      `,
    });
  },

  async sendPasswordReset(email, token) {
    if (!process.env.MAIL_USER) return;

    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/pages/forgot-password.html?token=${token}&email=${encodeURIComponent(email)}`;

    await transporter.sendMail({
      from: FROM,
      to: email,
      subject: 'Сброс пароля',
      html: `
        <h2>Сброс пароля</h2>
        <p>Вы запросили сброс пароля. Нажмите на ссылку ниже:</p>
        <a href="${resetUrl}" style="background:#4f46e5;color:white;padding:12px 24px;text-decoration:none;border-radius:6px;display:inline-block">
          Сбросить пароль
        </a>
        <p>Ссылка действительна 1 час.</p>
        <p>Если вы не запрашивали сброс пароля — проигнорируйте это письмо.</p>
      `,
    });
  },

  async sendContactNotification(message) {
    if (!process.env.MAIL_USER) return;

    await transporter.sendMail({
      from: FROM,
      to: process.env.MAIL_USER,
      subject: `Новое сообщение от ${message.name}`,
      html: `
        <h2>Новое обращение через форму обратной связи</h2>
        <p><strong>Имя:</strong> ${message.name}</p>
        <p><strong>Email:</strong> ${message.email}</p>
        <p><strong>Тема:</strong> ${message.subject || 'Не указана'}</p>
        <p><strong>Сообщение:</strong></p>
        <p>${message.message}</p>
      `,
    });
  },
};

module.exports = mailService;
