/**
 * Утилиты для Frontend
 */

// Форматирование цены
function formatPrice(price) {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 0,
  }).format(price);
}

// Форматирование даты
function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

// Форматирование даты и времени
function formatDateTime(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Генерация HTML звёзд рейтинга
function renderStars(rating, maxStars = 5) {
  const r = parseFloat(rating) || 0;
  let html = '<span class="stars">';
  for (let i = 1; i <= maxStars; i++) {
    html += `<span class="${i <= r ? 'star-filled' : 'star-empty'}">★</span>`;
  }
  html += '</span>';
  return html;
}

// Статус заказа на русском
function orderStatusLabel(status) {
  const labels = {
    new: 'Новый',
    processing: 'В обработке',
    shipped: 'Отправлен',
    delivered: 'Доставлен',
    cancelled: 'Отменён',
  };
  return labels[status] || status;
}

// Изображение товара (с заглушкой)
function productImage(image) {
  return image || '/assets/images/placeholder.png';
}

// Вычисление скидки в процентах
function discountPercent(price, oldPrice) {
  if (!oldPrice || oldPrice <= price) return 0;
  return Math.round((1 - price / oldPrice) * 100);
}

// Получение параметра из URL
function getUrlParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

// Обновление параметра в URL без перезагрузки
function setUrlParam(name, value) {
  const url = new URL(window.location);
  if (value) {
    url.searchParams.set(name, value);
  } else {
    url.searchParams.delete(name);
  }
  window.history.pushState({}, '', url);
}

// Дебаунс
function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

// Инициалы пользователя
function userInitials(name) {
  if (!name) return '?';
  return name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

// Экранирование HTML
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// Показать/скрыть лоадер
function showLoader(container) {
  if (container) {
    container.innerHTML = '<div class="page-loader"><div class="spinner"></div></div>';
  }
}

// Показать пустое состояние
function showEmpty(container, icon, title, text, actionHtml = '') {
  if (container) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">${icon}</div>
        <h3>${title}</h3>
        <p>${text}</p>
        ${actionHtml}
      </div>
    `;
  }
}

window.utils = {
  formatPrice,
  formatDate,
  formatDateTime,
  renderStars,
  orderStatusLabel,
  productImage,
  discountPercent,
  getUrlParam,
  setUrlParam,
  debounce,
  userInitials,
  escapeHtml,
  showLoader,
  showEmpty,
};
