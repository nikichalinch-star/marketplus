/**
 * Страница профиля пользователя
 */
document.addEventListener('DOMContentLoaded', async () => {
  if (!auth.requireAuth()) return;

  const profileForm = document.getElementById('profile-form');
  const passwordForm = document.getElementById('password-form');
  const userNameEl = document.getElementById('profile-name');
  const userEmailEl = document.getElementById('profile-email');
  const avatarEl = document.getElementById('profile-avatar');

  // Загружаем профиль
  async function loadProfile() {
    try {
      const { user } = await api.users.getProfile();

      if (userNameEl) userNameEl.textContent = user.name;
      if (userEmailEl) userEmailEl.textContent = user.email;
      if (avatarEl) avatarEl.textContent = utils.userInitials(user.name);

      if (profileForm) {
        profileForm.querySelector('[name="name"]').value = user.name || '';
        profileForm.querySelector('[name="phone"]').value = user.phone || '';
        profileForm.querySelector('[name="address"]').value = user.address || '';
      }
    } catch (err) {
      notifications.error('Ошибка загрузки профиля');
    }
  }

  // Обновление профиля
  if (profileForm) {
    profileForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      validation.clearForm(profileForm);

      const isValid = validation.validateForm(profileForm, {
        name: [validation.rules.required, validation.rules.maxLength(100)],
        phone: [validation.rules.phone],
      });

      if (!isValid) return;

      const data = {
        name: profileForm.querySelector('[name="name"]').value,
        phone: profileForm.querySelector('[name="phone"]').value,
        address: profileForm.querySelector('[name="address"]').value,
      };

      const btn = profileForm.querySelector('[type="submit"]');
      btn.disabled = true;

      try {
        const { user } = await api.users.updateProfile(data);
        auth.setSession(auth.getToken(), user);
        auth.updateHeader();
        notifications.success('Профиль обновлён');
        loadProfile();
      } catch (err) {
        notifications.error(err.message);
        if (err.details) validation.showServerErrors(profileForm, err.details);
      } finally {
        btn.disabled = false;
      }
    });
  }

  // Смена пароля
  if (passwordForm) {
    passwordForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      validation.clearForm(passwordForm);

      const newPass = passwordForm.querySelector('[name="new_password"]').value;
      const confirmPass = passwordForm.querySelector('[name="confirm_password"]')?.value;

      if (confirmPass !== undefined && newPass !== confirmPass) {
        const confirmInput = passwordForm.querySelector('[name="confirm_password"]');
        validation.setError(confirmInput, 'Пароли не совпадают');
        return;
      }

      const isValid = validation.validateForm(passwordForm, {
        current_password: [validation.rules.required],
        new_password: [validation.rules.required, validation.rules.minLength(6)],
      });

      if (!isValid) return;

      const btn = passwordForm.querySelector('[type="submit"]');
      btn.disabled = true;

      try {
        await api.users.changePassword({
          current_password: passwordForm.querySelector('[name="current_password"]').value,
          new_password: newPass,
        });
        notifications.success('Пароль изменён');
        passwordForm.reset();
      } catch (err) {
        notifications.error(err.message);
      } finally {
        btn.disabled = false;
      }
    });
  }

  loadProfile();
});
