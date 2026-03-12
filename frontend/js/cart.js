/**
 * Страница корзины
 */
document.addEventListener('DOMContentLoaded', async () => {
  if (!auth.requireAuth()) return;

  const cartContainer = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total');
  const checkoutBtn = document.getElementById('checkout-btn');
  const clearBtn = document.getElementById('clear-cart-btn');

  async function loadCart() {
    utils.showLoader(cartContainer);
    try {
      const { items, total } = await api.cart.get();

      if (!items.length) {
        utils.showEmpty(
          cartContainer,
          '🛒',
          'Корзина пуста',
          'Добавьте товары из каталога',
          '<a href="/pages/catalog.html" class="btn btn-primary mt-4">Перейти в каталог</a>'
        );
        if (totalEl) totalEl.textContent = utils.formatPrice(0);
        if (checkoutBtn) checkoutBtn.disabled = true;
        if (clearBtn) clearBtn.disabled = true;
        return;
      }

      if (checkoutBtn) checkoutBtn.disabled = false;
      if (clearBtn) clearBtn.disabled = false;
      if (totalEl) totalEl.textContent = utils.formatPrice(total);

      cartContainer.innerHTML = items.map((item) => `
        <div class="cart-item" data-id="${item.id}">
          <img class="cart-item-image" src="${utils.productImage(item.image)}" alt="${utils.escapeHtml(item.name)}">
          <div class="cart-item-info">
            <a href="/pages/product.html?id=${item.product_id}" class="cart-item-name">${utils.escapeHtml(item.name)}</a>
            <div class="cart-item-price">${utils.formatPrice(item.price)} за шт.</div>
          </div>
          <div class="quantity-control">
            <button class="qty-minus" data-id="${item.id}" data-qty="${item.quantity}">−</button>
            <span>${item.quantity}</span>
            <button class="qty-plus" data-id="${item.id}" data-qty="${item.quantity}" data-stock="${item.stock}">+</button>
          </div>
          <div class="cart-item-subtotal" style="font-weight:700;min-width:100px;text-align:right">
            ${utils.formatPrice(item.price * item.quantity)}
          </div>
          <button class="btn btn-ghost btn-icon remove-btn" data-id="${item.id}" title="Удалить">✕</button>
        </div>
      `).join('');

      // Обработчики
      cartContainer.querySelectorAll('.qty-minus').forEach((btn) => {
        btn.addEventListener('click', () => updateQty(btn.dataset.id, parseInt(btn.dataset.qty) - 1));
      });

      cartContainer.querySelectorAll('.qty-plus').forEach((btn) => {
        btn.addEventListener('click', () => {
          const newQty = parseInt(btn.dataset.qty) + 1;
          if (newQty > parseInt(btn.dataset.stock)) {
            notifications.warning('Недостаточно товара на складе');
            return;
          }
          updateQty(btn.dataset.id, newQty);
        });
      });

      cartContainer.querySelectorAll('.remove-btn').forEach((btn) => {
        btn.addEventListener('click', () => removeItem(btn.dataset.id));
      });
    } catch (err) {
      cartContainer.innerHTML = `<p class="text-danger">Ошибка загрузки корзины: ${err.message}</p>`;
    }
  }

  async function updateQty(itemId, quantity) {
    try {
      await api.cart.update(itemId, { quantity });
      loadCart();
    } catch (err) {
      notifications.error(err.message);
    }
  }

  async function removeItem(itemId) {
    try {
      await api.cart.remove(itemId);
      notifications.info('Товар удалён из корзины');
      loadCart();
    } catch (err) {
      notifications.error(err.message);
    }
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', async () => {
      if (!confirm('Очистить корзину?')) return;
      try {
        await api.cart.clear();
        notifications.info('Корзина очищена');
        loadCart();
      } catch (err) {
        notifications.error(err.message);
      }
    });
  }

  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      window.location.href = '/pages/checkout.html';
    });
  }

  loadCart();
});
