/**
 * Дашборд администратора
 */
document.addEventListener('DOMContentLoaded', async () => {
  if (!auth.requireAdmin()) return;

  const statsContainer = document.getElementById('stats-container');
  const recentOrdersContainer = document.getElementById('recent-orders');

  try {
    const { stats, recent_orders, orders_by_status } = await api.admin.getStats();

    // Карточки статистики
    if (statsContainer) {
      statsContainer.innerHTML = `
        <div class="stat-card">
          <div class="stat-icon blue">👥</div>
          <div class="stat-info">
            <div class="stat-value">${stats.users}</div>
            <div class="stat-label">Пользователей</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon green">📦</div>
          <div class="stat-info">
            <div class="stat-value">${stats.orders}</div>
            <div class="stat-label">Заказов</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon yellow">💰</div>
          <div class="stat-info">
            <div class="stat-value">${utils.formatPrice(stats.revenue)}</div>
            <div class="stat-label">Выручка</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon purple">🛍️</div>
          <div class="stat-info">
            <div class="stat-value">${stats.products}</div>
            <div class="stat-label">Товаров</div>
          </div>
        </div>
      `;
    }

    // Последние заказы
    if (recentOrdersContainer) {
      if (!recent_orders.length) {
        recentOrdersContainer.innerHTML = '<p class="text-muted">Заказов пока нет</p>';
      } else {
        recentOrdersContainer.innerHTML = `
          <div class="table-wrapper">
            <table class="table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Покупатель</th>
                  <th>Сумма</th>
                  <th>Статус</th>
                  <th>Дата</th>
                </tr>
              </thead>
              <tbody>
                ${recent_orders.map((o) => `
                  <tr>
                    <td><a href="/pages/admin/order-detail.html?id=${o.id}">#${o.id}</a></td>
                    <td>${utils.escapeHtml(o.user_name)}</td>
                    <td>${utils.formatPrice(o.total)}</td>
                    <td><span class="badge status-${o.status}">${utils.orderStatusLabel(o.status)}</span></td>
                    <td>${utils.formatDateTime(o.created_at)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `;
      }
    }

    // Статистика по статусам
    const statusContainer = document.getElementById('orders-by-status');
    if (statusContainer && orders_by_status.length) {
      statusContainer.innerHTML = orders_by_status.map((s) => `
        <div class="d-flex justify-between align-center mb-3">
          <span class="badge status-${s.status}">${utils.orderStatusLabel(s.status)}</span>
          <strong>${s.count}</strong>
        </div>
      `).join('');
    }
  } catch (err) {
    notifications.error('Ошибка загрузки статистики: ' + err.message);
  }
});
