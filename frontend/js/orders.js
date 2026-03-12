/**
 * Страница истории заказов
 */
document.addEventListener('DOMContentLoaded', async () => {
  if (!auth.requireAuth()) return;

  const container = document.getElementById('orders-container');
  utils.showLoader(container);

  try {
    const { orders } = await api.orders.getAll();

    if (!orders.length) {
      utils.showEmpty(
        container,
        '📦',
        'Заказов пока нет',
        'Оформите первый заказ в нашем магазине',
        '<a href="/pages/catalog.html" class="btn btn-primary mt-4">Перейти в каталог</a>'
      );
      return;
    }

    container.innerHTML = orders.map((order) => `
      <div class="card mb-4">
        <div class="card-header">
          <div>
            <strong>Заказ #${order.id}</strong>
            <span class="text-muted ml-2">${utils.formatDateTime(order.created_at)}</span>
          </div>
          <span class="badge status-${order.status}">${utils.orderStatusLabel(order.status)}</span>
        </div>
        <div class="card-body">
          <div class="d-flex justify-between align-center">
            <div>
              <div class="text-muted" style="font-size:0.875rem">Адрес: ${utils.escapeHtml(order.shipping_address)}</div>
              <div class="text-muted" style="font-size:0.875rem">Оплата: ${order.payment_method === 'cash' ? 'Наличными' : order.payment_method === 'card' ? 'Картой' : 'Онлайн'}</div>
            </div>
            <div style="text-align:right">
              <div style="font-size:1.25rem;font-weight:700">${utils.formatPrice(order.total)}</div>
              <a href="/pages/orders.html?id=${order.id}" class="btn btn-outline btn-sm mt-2">Подробнее</a>
              ${['new', 'processing'].includes(order.status)
                ? `<button class="btn btn-danger btn-sm mt-2 cancel-btn" data-id="${order.id}">Отменить</button>`
                : ''
              }
            </div>
          </div>
        </div>
      </div>
    `).join('');

    container.querySelectorAll('.cancel-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('Отменить заказ?')) return;
        try {
          await api.orders.cancel(btn.dataset.id);
          notifications.success('Заказ отменён');
          location.reload();
        } catch (err) {
          notifications.error(err.message);
        }
      });
    });

    // Если открыт конкретный заказ
    const orderId = utils.getUrlParam('id');
    if (orderId) {
      loadOrderDetail(orderId);
    }
  } catch (err) {
    container.innerHTML = `<p class="text-danger">Ошибка загрузки заказов: ${err.message}</p>`;
  }

  async function loadOrderDetail(orderId) {
    const detailContainer = document.getElementById('order-detail');
    if (!detailContainer) return;

    try {
      const { order } = await api.orders.getOne(orderId);
      detailContainer.innerHTML = `
        <div class="card">
          <div class="card-header">
            <h3>Заказ #${order.id}</h3>
            <span class="badge status-${order.status}">${utils.orderStatusLabel(order.status)}</span>
          </div>
          <div class="card-body">
            <div class="mb-4">
              <strong>Получатель:</strong> ${utils.escapeHtml(order.shipping_name)}<br>
              <strong>Телефон:</strong> ${utils.escapeHtml(order.shipping_phone)}<br>
              <strong>Адрес:</strong> ${utils.escapeHtml(order.shipping_address)}<br>
              ${order.shipping_comment ? `<strong>Комментарий:</strong> ${utils.escapeHtml(order.shipping_comment)}<br>` : ''}
              <strong>Дата:</strong> ${utils.formatDateTime(order.created_at)}
            </div>
            <h4 class="mb-3">Состав заказа</h4>
            ${order.items.map((item) => `
              <div class="d-flex justify-between align-center mb-3">
                <div>
                  <div style="font-weight:600">${utils.escapeHtml(item.product_name)}</div>
                  <div class="text-muted" style="font-size:0.875rem">${item.quantity} × ${utils.formatPrice(item.price)}</div>
                </div>
                <div style="font-weight:700">${utils.formatPrice(item.price * item.quantity)}</div>
              </div>
            `).join('')}
            <div class="order-total">
              <span>Итого</span>
              <span>${utils.formatPrice(order.total)}</span>
            </div>
          </div>
        </div>
      `;
      detailContainer.scrollIntoView({ behavior: 'smooth' });
    } catch (err) {
      detailContainer.innerHTML = `<p class="text-danger">Ошибка загрузки заказа</p>`;
    }
  }
});
