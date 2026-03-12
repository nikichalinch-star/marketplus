/**
 * Клиентская валидация форм
 */
const validation = {
  // Правила валидации
  rules: {
    required: (value) => value.trim() !== '' || 'Поле обязательно для заполнения',
    email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || 'Некорректный email',
    minLength: (min) => (value) => value.length >= min || `Минимум ${min} символов`,
    maxLength: (max) => (value) => value.length <= max || `Максимум ${max} символов`,
    phone: (value) => !value || /^[\d\s\+\-\(\)]{7,20}$/.test(value) || 'Некорректный номер телефона',
    positive: (value) => parseFloat(value) > 0 || 'Значение должно быть положительным',
    integer: (value) => Number.isInteger(Number(value)) || 'Значение должно быть целым числом',
  },

  // Валидация одного поля
  validateField(input, rules) {
    const value = input.value;
    for (const rule of rules) {
      const result = rule(value);
      if (result !== true) {
        this.setError(input, result);
        return false;
      }
    }
    this.clearError(input);
    return true;
  },

  // Установить ошибку
  setError(input, message) {
    input.classList.add('is-invalid');
    let errorEl = input.parentElement.querySelector('.form-error');
    if (!errorEl) {
      errorEl = document.createElement('div');
      errorEl.className = 'form-error';
      input.parentElement.appendChild(errorEl);
    }
    errorEl.textContent = message;
  },

  // Очистить ошибку
  clearError(input) {
    input.classList.remove('is-invalid');
    const errorEl = input.parentElement.querySelector('.form-error');
    if (errorEl) errorEl.remove();
  },

  // Валидация всей формы
  validateForm(form, schema) {
    let isValid = true;
    for (const [name, rules] of Object.entries(schema)) {
      const input = form.querySelector(`[name="${name}"]`);
      if (input && !this.validateField(input, rules)) {
        isValid = false;
      }
    }
    return isValid;
  },

  // Показать ошибки с сервера
  showServerErrors(form, details) {
    if (!details) return;
    details.forEach(({ field, message }) => {
      const input = form.querySelector(`[name="${field}"]`);
      if (input) this.setError(input, message);
    });
  },

  // Очистить все ошибки формы
  clearForm(form) {
    form.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
    form.querySelectorAll('.form-error').forEach((el) => el.remove());
  },
};

window.validation = validation;
