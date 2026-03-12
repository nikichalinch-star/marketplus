const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.MAIL_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
});

// Проверка соединения при запуске (не блокирует сервер)
if (process.env.MAIL_USER && process.env.MAIL_PASS) {
  transporter.verify((error) => {
    if (error) {
      console.warn('[Mail] Предупреждение: не удалось подключиться к SMTP:', error.message);
    } else {
      console.log('[Mail] SMTP-соединение установлено');
    }
  });
}

module.exports = transporter;
