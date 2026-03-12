/**
 * Список пользователей (admin)
 */
document.addEventListener('DOMContentLoaded', async () => {
  if (!auth.requireAdmin()) return;

  const tableBody = document.getElementById('users-table-body');
  const paginationEl = document.getElementById('pagination');
  let currentPage = 1;

  async function loadUsers() {
    if (!tableBody) return;
    tableBody.innerHTML = '<tr><td colspan="5" class="text-center">Загрузка...</td></tr>';

    try {
      const { data: users, pagination } = await api.admin.getUsers({ page: currentPage, limit: 20 });

      if (!users.length) {
        tableBody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">Пользователей нет</td></tr>';
        return;
      }

      tableBody.innerHTML = users.map((u) => `
        <tr>
          <td>${u.id}</td>
          <td>
            <div style="font-weight:600">${utils.escapeHtml(u.name)}</div>
            <div class="text-muted" style="font-size:0.8rem">${u.email}</div>
          </td>
          <td>${u.phone || '—'}</td>
          <td><span class="badge ${u.role === 'admin' ? 'badge-primary' : 'badge-gray'}">${u.role === 'admin' ? 'Администратор' : 'Пользователь'}</span></td>
          <td>${utils.formatDate(u.created_at)}</td>
        </tr>
      `).join('');

      if (paginationEl && pagination.pages > 1) {
        let html = '';
        for (let i = 1; i <= pagination.pages; i++) {
          html += `<button class="${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
        }
        paginationEl.innerHTML = html;
        paginationEl.querySelectorAll('button').forEach((btn) => {
          btn.addEventListener('click', () => {
            currentPage = parseInt(btn.dataset.page);
            loadUsers();
          });
        });
      }
    } catch (err) {
      tableBody.innerHTML = `<tr><td colspan="5" class="text-danger">Ошибка: ${err.message}</td></tr>`;
    }
  }

  loadUsers();
});
