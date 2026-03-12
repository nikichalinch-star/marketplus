/**
 * Страница оформления заказа
 */
document.addEventListener('DOMContentLoaded', async () => {
  if (!auth.requireAuth()) return;

  const form = document.getElementById('checkout-form');
  const summaryContainer = document.getElementById('order-summary-items');
  const totalEl = document.getElementById('order-total');
  const submitBtn = document.getElementById('submit-order-btn');

  // Загружаем корзину для отображения в сводке
  async function loadSummary() {
    try {
      const { items, total } = await api.cart.get();

      if (!items.length) {
        window.location.href = '/pages/cart.html';
        return;
      }

      if (summaryContainer) {
        summaryContainer.innerHTML = items.map((item) => `
          <div class="d-flex justify-between align-center mb-3">
            <div>
              <div style="font-size:0.875rem;font-weight:600">${utils.escapeHtml(item.name)}</div>
              <div style="font-size:0.75rem;color:var(--text-muted)">${item.quantity} × ${utils.formatPrice(item.price)}</div>
            </div>
            <div style="font-weight:700">${utils.formatPrice(item.price * item.quantity)}</div>
          </div>
        `).join('');
      }

      if (totalEl) totalEl.textContent = utils.formatPrice(total);
    } catch (err) {
      notifications.error('Ошибка загрузки корзины');
    }
  }

  // Предзаполняем форму данными пользователя
  async function prefillForm() {
    try {
      const { user } = await api.users.getProfile();
      if (form) {
        const nameInput = form.querySelector('[name="shipping_name"]');
        const phoneInput = form.querySelector('[name="shipping_phone"]');
        const addressInput = form.querySelector('[name="shipping_address"]');
        if (nameInput && user.name) nameInput.value = user.name;
        if (phoneInput && user.phone) phoneInput.value = user.phone;
        if (addressInput && user.address) addressInput.value = user.address;
      }
    } catch {}
  }

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      validation.clearForm(form);

      const isValid = validation.validateForm(form, {
        shipping_name: [validation.rules.required],
        shipping_phone: [validation.rules.required, validation.rules.phone],
        shipping_address: [validation.rules.required],
      });

      if (!isValid) return;

      const data = {
        shipping_name: form.querySelector('[name="shipping_name"]').value,
        shipping_phone: form.querySelector('[name="shipping_phone"]').value,
        shipping_address: form.querySelector('[name="shipping_address"]').value,
        shipping_comment: form.querySelector('[name="shipping_comment"]')?.value || '',
        payment_method: form.querySelector('[name="payment_method"]:checked')?.value || 'cash',
      };

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Оформляем...';
      }

      try {
        const { order } = await api.orders.create(data);
        notifications.success(`Заказ #${order.id} успешно оформлен!`);
        setTimeout(() => {
          window.location.href = `/pages/orders.html`;
        }, 1500);
      } catch (err) {
        notifications.error(err.message);
        if (err.details) validation.showServerErrors(form, err.details);
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Оформить заказ';
        }
      }
    });
  }

  await loadSummary();
  await prefillForm();
});
