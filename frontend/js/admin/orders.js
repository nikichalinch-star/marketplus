/**
 * Управление заказами (admin)
 */
document.addEventListener('DOMContentLoaded', async () => {
  if (!auth.requireAdmin()) return;

  const tableBody = document.getElementById('orders-table-body');
  const statusFilter = document.getElementById('status-filter');
  const paginationEl = document.getElementById('pagination');

  let currentPage = 1;
  let currentStatus = '';

  async function loadOrders() {
    if (!tableBody) return;
    tableBody.innerHTML = '<tr><td colspan="6" class="text-center">Загрузка...</td></tr>';

    try {
      const params = { page: currentPage, limit: 20 };
      if (currentStatus) params.status = currentStatus;

      const { data: orders, pagination } = await api.admin.getOrders(params);

      if (!orders.length) {
        tableBody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">Заказов нет</td></tr>';
        if (paginationEl) paginationEl.innerHTML = '';
        return;
      }

      tableBody.innerHTML = orders.map((o) => `
        <tr>
          <td><a href="/pages/admin/order-detail.html?id=${o.id}">#${o.id}</a></td>
          <td>${utils.escapeHtml(o.user_name)}<br><small class="text-muted">${o.user_email}</small></td>
          <td>${utils.formatPrice(o.total)}</td>
          <td>
            <select class="status-select" data-id="${o.id}" style="padding:4px 8px;border:1px solid var(--border-color);border-radius:4px;font-size:0.8rem">
              ${['new','processing','shipped','delivered','cancelled'].map((s) =>
                `<option value="${s}" ${o.status === s ? 'selected' : ''}>${utils.orderStatusLabel(s)}</option>`
              ).join('')}
            </select>
          </td>
          <td>${utils.formatDateTime(o.created_at)}</td>
          <td>
            <a href="/pages/admin/order-detail.html?id=${o.id}" class="btn btn-outline btn-sm">Детали</a>
          </td>
        </tr>
      `).join('');

      tableBody.querySelectorAll('.status-select').forEach((select) => {
        select.addEventListener('change', async () => {
          try {
            await api.admin.updateOrderStatus(select.dataset.id, select.value);
            notifications.success('Статус обновлён');
          } catch (err) {
            notifications.error(err.message);
          }
        });
      });

      // Пагинация
      if (paginationEl && pagination.pages > 1) {
        let html = '';
        for (let i = 1; i <= pagination.pages; i++) {
          html += `<button class="${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
        }
        paginationEl.innerHTML = html;
        paginationEl.querySelectorAll('button').forEach((btn) => {
          btn.addEventListener('click', () => {
            currentPage = parseInt(btn.dataset.page);
            loadOrders();
          });
        });
      }
    } catch (err) {
      tableBody.innerHTML = `<tr><td colspan="6" class="text-danger">Ошибка: ${err.message}</td></tr>`;
    }
  }

  if (statusFilter) {
    statusFilter.addEventListener('change', () => {
      currentStatus = statusFilter.value;
      currentPage = 1;
      loadOrders();
    });
  }

  loadOrders();
});
