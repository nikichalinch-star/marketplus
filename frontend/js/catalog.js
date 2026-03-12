/**
 * Страница каталога товаров
 */
document.addEventListener('DOMContentLoaded', async () => {
  const productsGrid = document.getElementById('products-grid');
  const paginationEl = document.getElementById('pagination');
  const countEl = document.getElementById('products-count');
  const sortSelect = document.getElementById('sort-select');
  const filterForm = document.getElementById('filter-form');
  const categoryList = document.getElementById('category-list');
  const searchInput = document.getElementById('catalog-search');

  let currentPage = 1;
  let currentFilters = {};

  // Читаем параметры из URL
  const urlParams = new URLSearchParams(window.location.search);
  currentFilters = {
    category_id: urlParams.get('category_id') || '',
    search: urlParams.get('search') || '',
    min_price: urlParams.get('min_price') || '',
    max_price: urlParams.get('max_price') || '',
    sort: urlParams.get('sort') || 'created_at',
    order: urlParams.get('order') || 'desc',
  };
  currentPage = parseInt(urlParams.get('page')) || 1;

  // Заполняем форму из URL
  if (searchInput && currentFilters.search) searchInput.value = currentFilters.search;
  if (sortSelect && currentFilters.sort) {
    sortSelect.value = `${currentFilters.sort}_${currentFilters.order}`;
  }

  // Загружаем категории
  async function loadCategories() {
    if (!categoryList) return;
    try {
      const { categories } = await api.categories.getAll();
      categoryList.innerHTML = `
        <li><a href="#" class="category-filter ${!currentFilters.category_id ? 'active' : ''}" data-id="">Все категории</a></li>
        ${categories.map((c) => `
          <li><a href="#" class="category-filter ${currentFilters.category_id == c.id ? 'active' : ''}" data-id="${c.id}">${c.name}</a></li>
        `).join('')}
      `;

      categoryList.querySelectorAll('.category-filter').forEach((link) => {
        link.addEventListener('click', (e) => {
          e.preventDefault();
          currentFilters.category_id = link.dataset.id;
          currentPage = 1;
          loadProducts();
          categoryList.querySelectorAll('.category-filter').forEach((l) => l.classList.remove('active'));
          link.classList.add('active');
        });
      });
    } catch (err) {
      console.error('Ошибка загрузки категорий:', err);
    }
  }

  // Загружаем товары
  async function loadProducts() {
    utils.showLoader(productsGrid);

    const params = {
      page: currentPage,
      limit: 12,
      ...currentFilters,
    };

    // Убираем пустые параметры
    Object.keys(params).forEach((k) => { if (!params[k]) delete params[k]; });

    // Обновляем URL
    const qs = new URLSearchParams(params).toString();
    window.history.pushState({}, '', `?${qs}`);

    try {
      const result = await api.products.getAll(params);
      const { data: products, pagination } = result;

      if (!products.length) {
        utils.showEmpty(
          productsGrid,
          '🔍',
          'Товары не найдены',
          'Попробуйте изменить параметры поиска',
          '<a href="/pages/catalog.html" class="btn btn-outline mt-4">Сбросить фильтры</a>'
        );
        if (paginationEl) paginationEl.innerHTML = '';
        if (countEl) countEl.textContent = 'Найдено: 0 товаров';
        return;
      }

      if (countEl) countEl.textContent = `Найдено: ${pagination.total} товаров`;

      // Получаем избранное для отображения
      let favoriteIds = new Set();
      if (auth.isLoggedIn()) {
        try {
          const { favorites } = await api.favorites.getAll();
          favoriteIds = new Set(favorites.map((f) => f.product_id));
        } catch {}
      }

      productsGrid.innerHTML = products.map((p) => renderProductCard(p, favoriteIds)).join('');

      // Обработчики кнопок
      productsGrid.querySelectorAll('.add-to-cart-btn').forEach((btn) => {
        btn.addEventListener('click', () => addToCart(btn.dataset.id));
      });

      productsGrid.querySelectorAll('.favorite-btn').forEach((btn) => {
        btn.addEventListener('click', () => toggleFavorite(btn, btn.dataset.id));
      });

      renderPagination(pagination);
    } catch (err) {
      productsGrid.innerHTML = `<p class="text-danger">Ошибка загрузки товаров: ${err.message}</p>`;
    }
  }

  function renderProductCard(product, favoriteIds = new Set()) {
    const discount = utils.discountPercent(product.price, product.old_price);
    const isFav = favoriteIds.has(product.id);
    return `
      <div class="product-card">
        <div class="product-image">
          <a href="/pages/product.html?id=${product.id}">
            <img src="${utils.productImage(product.image)}" alt="${utils.escapeHtml(product.name)}" loading="lazy">
          </a>
          ${discount > 0 ? `<span class="product-badge">-${discount}%</span>` : ''}
          <button class="favorite-btn ${isFav ? 'active' : ''}" data-id="${product.id}" title="В избранное">
            ${isFav ? '❤️' : '🤍'}
          </button>
        </div>
        <div class="product-body">
          ${product.category_name ? `<div class="product-category">${product.category_name}</div>` : ''}
          <a href="/pages/product.html?id=${product.id}" class="product-name">${utils.escapeHtml(product.name)}</a>
          <div class="product-footer">
            <div class="product-price">
              <span class="price-current">${utils.formatPrice(product.price)}</span>
              ${product.old_price ? `<span class="price-old">${utils.formatPrice(product.old_price)}</span>` : ''}
            </div>
            <button class="btn btn-primary btn-sm add-to-cart-btn" data-id="${product.id}" ${product.stock === 0 ? 'disabled' : ''}>
              ${product.stock === 0 ? 'Нет в наличии' : '🛒'}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function renderPagination(pagination) {
    if (!paginationEl || pagination.pages <= 1) {
      if (paginationEl) paginationEl.innerHTML = '';
      return;
    }

    let html = `<button ${currentPage === 1 ? 'disabled' : ''} data-page="${currentPage - 1}">‹</button>`;
    for (let i = 1; i <= pagination.pages; i++) {
      if (i === 1 || i === pagination.pages || Math.abs(i - currentPage) <= 2) {
        html += `<button class="${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
      } else if (Math.abs(i - currentPage) === 3) {
        html += `<button disabled>…</button>`;
      }
    }
    html += `<button ${currentPage === pagination.pages ? 'disabled' : ''} data-page="${currentPage + 1}">›</button>`;

    paginationEl.innerHTML = html;
    paginationEl.querySelectorAll('button[data-page]').forEach((btn) => {
      btn.addEventListener('click', () => {
        currentPage = parseInt(btn.dataset.page);
        loadProducts();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
  }

  async function addToCart(productId) {
    if (!auth.requireAuth()) return;
    try {
      await api.cart.add({ product_id: parseInt(productId), quantity: 1 });
      notifications.success('Товар добавлен в корзину');
      updateCartBadge();
    } catch (err) {
      notifications.error(err.message);
    }
  }

  async function toggleFavorite(btn, productId) {
    if (!auth.requireAuth()) return;
    const isActive = btn.classList.contains('active');
    try {
      if (isActive) {
        await api.favorites.remove(productId);
        btn.classList.remove('active');
        btn.textContent = '🤍';
        notifications.info('Удалено из избранного');
      } else {
        await api.favorites.add(productId);
        btn.classList.add('active');
        btn.textContent = '❤️';
        notifications.success('Добавлено в избранное');
      }
    } catch (err) {
      notifications.error(err.message);
    }
  }

  async function updateCartBadge() {
    try {
      const { items } = await api.cart.get();
      const badge = document.getElementById('cart-badge');
      if (badge) {
        badge.textContent = items.length;
        badge.classList.toggle('hidden', items.length === 0);
      }
    } catch {}
  }

  // Сортировка
  if (sortSelect) {
    sortSelect.addEventListener('change', () => {
      const [sort, order] = sortSelect.value.split('_');
      currentFilters.sort = sort;
      currentFilters.order = order;
      currentPage = 1;
      loadProducts();
    });
  }

  // Фильтр по цене
  if (filterForm) {
    filterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const minPrice = filterForm.querySelector('[name="min_price"]');
      const maxPrice = filterForm.querySelector('[name="max_price"]');
      if (minPrice) currentFilters.min_price = minPrice.value;
      if (maxPrice) currentFilters.max_price = maxPrice.value;
      currentPage = 1;
      loadProducts();
    });

    const resetBtn = filterForm.querySelector('[type="reset"]');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        currentFilters.min_price = '';
        currentFilters.max_price = '';
        currentPage = 1;
        setTimeout(loadProducts, 0);
      });
    }
  }

  // Поиск
  if (searchInput) {
    const debouncedSearch = utils.debounce(() => {
      currentFilters.search = searchInput.value;
      currentPage = 1;
      loadProducts();
    }, 500);
    searchInput.addEventListener('input', debouncedSearch);
  }

  // Инициализация
  await loadCategories();
  await loadProducts();
  if (auth.isLoggedIn()) updateCartBadge();
});
