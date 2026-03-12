/**
 * Страница избранного
 */
document.addEventListener('DOMContentLoaded', async () => {
  if (!auth.requireAuth()) return;

  const container = document.getElementById('favorites-grid');
  utils.showLoader(container);

  try {
    const { favorites } = await api.favorites.getAll();

    if (!favorites.length) {
      utils.showEmpty(
        container,
        '❤️',
        'Избранное пусто',
        'Добавляйте понравившиеся товары в избранное',
        '<a href="/pages/catalog.html" class="btn btn-primary mt-4">Перейти в каталог</a>'
      );
      return;
    }

    container.innerHTML = favorites.map((item) => {
      const discount = utils.discountPercent(item.price, item.old_price);
      return `
        <div class="product-card" data-product-id="${item.product_id}">
          <div class="product-image">
            <a href="/pages/product.html?id=${item.product_id}">
              <img src="${utils.productImage(item.image)}" alt="${utils.escapeHtml(item.name)}" loading="lazy">
            </a>
            ${discount > 0 ? `<span class="product-badge">-${discount}%</span>` : ''}
            <button class="favorite-btn active remove-fav-btn" data-id="${item.product_id}" title="Удалить из избранного">❤️</button>
          </div>
          <div class="product-body">
            <a href="/pages/product.html?id=${item.product_id}" class="product-name">${utils.escapeHtml(item.name)}</a>
            <div class="product-footer">
              <div class="product-price">
                <span class="price-current">${utils.formatPrice(item.price)}</span>
                ${item.old_price ? `<span class="price-old">${utils.formatPrice(item.old_price)}</span>` : ''}
              </div>
              <button class="btn btn-primary btn-sm add-to-cart-btn" data-id="${item.product_id}" ${item.stock === 0 ? 'disabled' : ''}>
                ${item.stock === 0 ? 'Нет' : '🛒'}
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');

    container.querySelectorAll('.remove-fav-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await api.favorites.remove(btn.dataset.id);
          btn.closest('.product-card').remove();
          notifications.info('Удалено из избранного');
          if (!container.querySelector('.product-card')) {
            utils.showEmpty(container, '❤️', 'Избранное пусто', 'Добавляйте понравившиеся товары в избранное');
          }
        } catch (err) {
          notifications.error(err.message);
        }
      });
    });

    container.querySelectorAll('.add-to-cart-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await api.cart.add({ product_id: parseInt(btn.dataset.id), quantity: 1 });
          notifications.success('Товар добавлен в корзину');
        } catch (err) {
          notifications.error(err.message);
        }
      });
    });
  } catch (err) {
    container.innerHTML = `<p class="text-danger">Ошибка загрузки избранного: ${err.message}</p>`;
  }
});
