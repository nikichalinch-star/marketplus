/**
 * Страница карточки товара
 */
document.addEventListener('DOMContentLoaded', async () => {
  const productId = utils.getUrlParam('id');
  if (!productId) {
    window.location.href = '/pages/catalog.html';
    return;
  }

  const container = document.getElementById('product-container');
  const reviewsContainer = document.getElementById('reviews-container');
  const reviewForm = document.getElementById('review-form');

  utils.showLoader(container);

  try {
    const { product } = await api.products.getOne(productId);
    renderProduct(product);
    await loadReviews();
  } catch (err) {
    container.innerHTML = `<div class="empty-state"><h3>Товар не найден</h3><a href="/pages/catalog.html" class="btn btn-primary mt-4">В каталог</a></div>`;
  }

  function renderProduct(product) {
    const discount = utils.discountPercent(product.price, product.old_price);

    // Хлебные крошки
    const breadcrumb = document.getElementById('breadcrumb');
    if (breadcrumb) {
      breadcrumb.innerHTML = `
        <a href="/">Главная</a>
        <span class="breadcrumb-sep">›</span>
        <a href="/pages/catalog.html">Каталог</a>
        ${product.category_name ? `
          <span class="breadcrumb-sep">›</span>
          <a href="/pages/catalog.html?category_id=${product.category_id}">${product.category_name}</a>
        ` : ''}
        <span class="breadcrumb-sep">›</span>
        <span>${product.name}</span>
      `;
    }

    container.innerHTML = `
      <div class="product-detail">
        <div class="product-gallery">
          <img class="product-main-image" src="${utils.productImage(product.image)}" alt="${utils.escapeHtml(product.name)}">
        </div>
        <div class="product-info">
          ${product.category_name ? `<div class="product-category">${product.category_name}</div>` : ''}
          <h1 class="product-title">${utils.escapeHtml(product.name)}</h1>
          <div class="d-flex align-center gap-2 mb-4">
            ${utils.renderStars(product.avg_rating)}
            <span class="text-muted">${product.avg_rating} (${product.review_count} отзывов)</span>
          </div>
          <div class="product-price-block">
            <span class="product-price-current">${utils.formatPrice(product.price)}</span>
            ${product.old_price ? `<span class="product-price-old">${utils.formatPrice(product.old_price)}</span>` : ''}
            ${discount > 0 ? `<span class="product-discount">-${discount}%</span>` : ''}
          </div>
          <div class="product-stock mb-4">
            ${product.stock > 0
              ? `<span class="text-success">✓ В наличии (${product.stock} шт.)</span>`
              : `<span class="text-danger">✗ Нет в наличии</span>`
            }
          </div>
          <div class="product-actions">
            <button id="add-to-cart-btn" class="btn btn-primary btn-lg" ${product.stock === 0 ? 'disabled' : ''} data-id="${product.id}">
              🛒 В корзину
            </button>
            <button id="favorite-btn" class="btn btn-outline btn-lg" data-id="${product.id}">
              🤍 В избранное
            </button>
          </div>
          ${product.description ? `
            <div class="product-description mt-8">
              <h3 class="mb-3">Описание</h3>
              <p style="line-height:1.8;color:var(--text-secondary)">${utils.escapeHtml(product.description)}</p>
            </div>
          ` : ''}
        </div>
      </div>
    `;

    // Кнопка в корзину
    document.getElementById('add-to-cart-btn')?.addEventListener('click', async () => {
      if (!auth.requireAuth()) return;
      try {
        await api.cart.add({ product_id: product.id, quantity: 1 });
        notifications.success('Товар добавлен в корзину');
      } catch (err) {
        notifications.error(err.message);
      }
    });

    // Кнопка избранное
    const favBtn = document.getElementById('favorite-btn');
    if (favBtn) {
      // Проверяем, в избранном ли
      if (auth.isLoggedIn()) {
        api.favorites.getAll().then(({ favorites }) => {
          const isFav = favorites.some((f) => f.product_id === product.id);
          if (isFav) {
            favBtn.textContent = '❤️ В избранном';
            favBtn.classList.add('active');
          }
        }).catch(() => {});
      }

      favBtn.addEventListener('click', async () => {
        if (!auth.requireAuth()) return;
        const isActive = favBtn.classList.contains('active');
        try {
          if (isActive) {
            await api.favorites.remove(product.id);
            favBtn.textContent = '🤍 В избранное';
            favBtn.classList.remove('active');
            notifications.info('Удалено из избранного');
          } else {
            await api.favorites.add(product.id);
            favBtn.textContent = '❤️ В избранном';
            favBtn.classList.add('active');
            notifications.success('Добавлено в избранное');
          }
        } catch (err) {
          notifications.error(err.message);
        }
      });
    }
  }

  async function loadReviews() {
    if (!reviewsContainer) return;
    try {
      const { reviews } = await api.products.getReviews(productId);

      if (!reviews.length) {
        reviewsContainer.innerHTML = '<p class="text-muted">Отзывов пока нет. Будьте первым!</p>';
        return;
      }

      reviewsContainer.innerHTML = reviews.map((r) => `
        <div class="review-card">
          <div class="review-header">
            <div>
              <span class="review-author">${utils.escapeHtml(r.user_name)}</span>
              <span class="ml-2">${utils.renderStars(r.rating)}</span>
            </div>
            <span class="review-date">${utils.formatDate(r.created_at)}</span>
          </div>
          ${r.comment ? `<p class="review-text">${utils.escapeHtml(r.comment)}</p>` : ''}
          ${auth.isLoggedIn() && (auth.getUser()?.id === r.user_id || auth.isAdmin())
            ? `<button class="btn btn-ghost btn-sm delete-review-btn" data-id="${r.id}">Удалить</button>`
            : ''
          }
        </div>
      `).join('');

      reviewsContainer.querySelectorAll('.delete-review-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          if (!confirm('Удалить отзыв?')) return;
          try {
            await api.reviews.delete(btn.dataset.id);
            notifications.success('Отзыв удалён');
            loadReviews();
          } catch (err) {
            notifications.error(err.message);
          }
        });
      });
    } catch (err) {
      reviewsContainer.innerHTML = '<p class="text-danger">Ошибка загрузки отзывов</p>';
    }
  }

  // Форма отзыва
  if (reviewForm) {
    if (!auth.isLoggedIn()) {
      reviewForm.innerHTML = `<p>Чтобы оставить отзыв, <a href="/pages/login.html">войдите</a> в аккаунт.</p>`;
    } else {
      reviewForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const rating = reviewForm.querySelector('[name="rating"]').value;
        const comment = reviewForm.querySelector('[name="comment"]').value;

        if (!rating) {
          notifications.warning('Выберите рейтинг');
          return;
        }

        try {
          await api.products.addReview(productId, { rating: parseInt(rating), comment });
          notifications.success('Отзыв добавлен');
          reviewForm.reset();
          loadReviews();
        } catch (err) {
          notifications.error(err.message);
        }
      });
    }
  }
});
