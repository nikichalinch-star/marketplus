/**
 * Управление товарами (admin)
 */
document.addEventListener('DOMContentLoaded', async () => {
  if (!auth.requireAdmin()) return;

  const tableBody = document.getElementById('products-table-body');
  const searchInput = document.getElementById('search-input');
  const categoryFilter = document.getElementById('category-filter');
  const paginationEl = document.getElementById('pagination');

  let currentPage = 1;
  let currentSearch = '';
  let currentCategory = '';

  // Загружаем категории для фильтра
  async function loadCategories() {
    if (!categoryFilter) return;
    try {
      const { categories } = await api.categories.getAll();
      categoryFilter.innerHTML = `<option value="">Все категории</option>` +
        categories.map((c) => `<option value="${c.id}">${c.name}</option>`).join('');
    } catch {}
  }

  async function loadProducts() {
    if (!tableBody) return;
    tableBody.innerHTML = '<tr><td colspan="7" class="text-center">Загрузка...</td></tr>';

    try {
      const params = { page: currentPage, limit: 15 };
      if (currentSearch) params.search = currentSearch;
      if (currentCategory) params.category_id = currentCategory;
      params.is_active = undefined; // Показываем все товары

      const { data: products, pagination } = await api.products.getAll(params);

      if (!products.length) {
        tableBody.innerHTML = '<tr><td colspan="7" class="text-center text-muted">Товары не найдены</td></tr>';
        if (paginationEl) paginationEl.innerHTML = '';
        return;
      }

      tableBody.innerHTML = products.map((p) => `
        <tr>
          <td>${p.id}</td>
          <td>
            <img class="product-thumb" src="${utils.productImage(p.image)}" alt="${utils.escapeHtml(p.name)}">
          </td>
          <td>
            <a href="/pages/product.html?id=${p.id}">${utils.escapeHtml(p.name)}</a>
          </td>
          <td>${p.category_name || '—'}</td>
          <td>${utils.formatPrice(p.price)}</td>
          <td>${p.stock}</td>
          <td>
            <span class="badge ${p.is_active ? 'badge-success' : 'badge-gray'}">${p.is_active ? 'Активен' : 'Скрыт'}</span>
          </td>
          <td>
            <a href="/pages/admin/product-form.html?id=${p.id}" class="btn btn-outline btn-sm">✏️</a>
            <button class="btn btn-danger btn-sm delete-btn" data-id="${p.id}">🗑️</button>
          </td>
        </tr>
      `).join('');

      tableBody.querySelectorAll('.delete-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          if (!confirm('Удалить товар?')) return;
          try {
            await api.products.delete(btn.dataset.id);
            notifications.success('Товар удалён');
            loadProducts();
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
            loadProducts();
          });
        });
      }
    } catch (err) {
      tableBody.innerHTML = `<tr><td colspan="7" class="text-danger">Ошибка: ${err.message}</td></tr>`;
    }
  }

  if (searchInput) {
    searchInput.addEventListener('input', utils.debounce(() => {
      currentSearch = searchInput.value;
      currentPage = 1;
      loadProducts();
    }, 400));
  }

  if (categoryFilter) {
    categoryFilter.addEventListener('change', () => {
      currentCategory = categoryFilter.value;
      currentPage = 1;
      loadProducts();
    });
  }

  await loadCategories();
  await loadProducts();
});
