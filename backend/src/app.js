const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const path = require('path');

const { errorHandler, notFound } = require('./middleware/errorHandler');

// Роуты
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const categoryRoutes = require('./routes/categories');
const productRoutes = require('./routes/products');
const cartRoutes = require('./routes/cart');
const orderRoutes = require('./routes/orders');
const reviewRoutes = require('./routes/reviews');
const favoriteRoutes = require('./routes/favorites');
const chatRoutes = require('./routes/chat');
const contactRoutes = require('./routes/contact');
const adminRoutes = require('./routes/admin');
const statsRoutes = require('./routes/stats');

const app = express();

// Безопасность
app.use(
  helmet({
    contentSecurityPolicy: false, // Отключаем для удобства разработки
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// CORS
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  })
);

// Логирование
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Парсинг тела запроса
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Статические файлы: загруженные изображения
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Статические файлы: frontend
app.use(express.static(path.join(__dirname, '../../frontend')));

// API маршруты
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/stats', statsRoutes);

// Для всех остальных GET-запросов (не API) — отдаём index.html
app.get(/^(?!\/api).*/, (req, res) => {
  res.sendFile(path.join(__dirname, '../../frontend/index.html'));
});

// 404 для API
app.use('/api', notFound);

// Глобальный обработчик ошибок
app.use(errorHandler);

module.exports = app;
