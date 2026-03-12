/**
 * Управление категориями (admin)
 */
document.addEventListener('DOMContentLoaded', async () => {
  if (!auth.requireAdmin()) return;

  const tableBody = document.getElementById('categories-table-body');
  const form = document.getElementById('category-form');
  const formTitle = document.getElementById('form-title');
  const cancelBtn = document.getElementById('cancel-btn');

  let editingId = null;

  async function loadCategories() {
    if (!tableBody) return;
    try {
      const { categories } = await api.categories.getAll();

      if (!categories.length) {
        tableBody.innerHTML = '<tr><td colspan="4" class="text-center text-muted">Категорий нет</td></tr>';
        return;
      }

      tableBody.innerHTML = categories.map((c) => `
        <tr>
          <td>${c.id}</td>
          <td>${utils.escapeHtml(c.name)}</td>
          <td>${c.sort_order}</td>
          <td>
            <button class="btn btn-outline btn-sm edit-btn" data-id="${c.id}" data-name="${utils.escapeHtml(c.name)}" data-desc="${utils.escapeHtml(c.description || '')}" data-sort="${c.sort_order}">✏️ Изменить</button>
            <button class="btn btn-danger btn-sm delete-btn" data-id="${c.id}">🗑️</button>
          </td>
        </tr>
      `).join('');

      tableBody.querySelectorAll('.edit-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          editingId = btn.dataset.id;
          if (formTitle) formTitle.textContent = 'Редактировать категорию';
          if (form) {
            form.querySelector('[name="name"]').value = btn.dataset.name;
            form.querySelector('[name="description"]').value = btn.dataset.desc;
            form.querySelector('[name="sort_order"]').value = btn.dataset.sort;
          }
          if (cancelBtn) cancelBtn.classList.remove('hidden');
          form?.scrollIntoView({ behavior: 'smooth' });
        });
      });

      tableBody.querySelectorAll('.delete-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          if (!confirm('Удалить категорию? Товары в ней останутся без категории.')) return;
          try {
            await api.categories.delete(btn.dataset.id);
            notifications.success('Категория удалена');
            loadCategories();
          } catch (err) {
            notifications.error(err.message);
          }
        });
      });
    } catch (err) {
      tableBody.innerHTML = `<tr><td colspan="4" class="text-danger">Ошибка: ${err.message}</td></tr>`;
    }
  }

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      validation.clearForm(form);

      const isValid = validation.validateForm(form, {
        name: [validation.rules.required, validation.rules.maxLength(100)],
      });
      if (!isValid) return;

      const data = {
        name: form.querySelector('[name="name"]').value,
        description: form.querySelector('[name="description"]').value,
        sort_order: parseInt(form.querySelector('[name="sort_order"]').value) || 0,
      };

      const btn = form.querySelector('[type="submit"]');
      btn.disabled = true;

      try {
        if (editingId) {
          await api.categories.update(editingId, data);
          notifications.success('Категория обновлена');
        } else {
          await api.categories.create(data);
          notifications.success('Категория создана');
        }
        form.reset();
        editingId = null;
        if (formTitle) formTitle.textContent = 'Добавить категорию';
        if (cancelBtn) cancelBtn.classList.add('hidden');
        loadCategories();
      } catch (err) {
        notifications.error(err.message);
      } finally {
        btn.disabled = false;
      }
    });
  }

  if (cancelBtn) {
    cancelBtn.addEventListener('click', () => {
      editingId = null;
      form?.reset();
      if (formTitle) formTitle.textContent = 'Добавить категорию';
      cancelBtn.classList.add('hidden');
    });
  }

  loadCategories();
});
