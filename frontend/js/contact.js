/**
 * Страница контактов и обратной связи
 */
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    validation.clearForm(form);

    const isValid = validation.validateForm(form, {
      name: [validation.rules.required, validation.rules.maxLength(100)],
      email: [validation.rules.required, validation.rules.email],
      message: [validation.rules.required, validation.rules.maxLength(2000)],
    });

    if (!isValid) return;

    const data = {
      name: form.querySelector('[name="name"]').value,
      email: form.querySelector('[name="email"]').value,
      subject: form.querySelector('[name="subject"]')?.value || '',
      message: form.querySelector('[name="message"]').value,
    };

    const btn = form.querySelector('[type="submit"]');
    btn.disabled = true;
    btn.textContent = 'Отправляем...';

    try {
      await api.contact.send(data);
      notifications.success('Сообщение отправлено! Мы свяжемся с вами в ближайшее время.');
      form.reset();
    } catch (err) {
      notifications.error(err.message);
      if (err.details) validation.showServerErrors(form, err.details);
    } finally {
      btn.disabled = false;
      btn.textContent = 'Отправить сообщение';
    }
  });

  // Предзаполняем email если авторизован
  if (auth.isLoggedIn()) {
    const user = auth.getUser();
    const emailInput = form.querySelector('[name="email"]');
    const nameInput = form.querySelector('[name="name"]');
    if (emailInput && user.email) emailInput.value = user.email;
    if (nameInput && user.name) nameInput.value = user.name;
  }
});
