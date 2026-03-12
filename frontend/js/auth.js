/**
 * Управление авторизацией на клиенте
 */
const auth = {
  getUser() {
    try {
      return JSON.parse(localStorage.getItem('user'));
    } catch {
      return null;
    }
  },

  getToken() {
    return localStorage.getItem('token');
  },

  isLoggedIn() {
    return !!this.getToken();
  },

  isAdmin() {
    const user = this.getUser();
    return user && user.role === 'admin';
  },

  setSession(token, user) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  },

  clearSession() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  async logout() {
    try {
      await api.auth.logout();
    } catch {}
    this.clearSession();
    window.location.href = '/';
  },

  // Перенаправить на логин, если не авторизован
  requireAuth() {
    if (!this.isLoggedIn()) {
      window.location.href = `/pages/login.html?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`;
      return false;
    }
    return true;
  },

  // Перенаправить на главную, если уже авторизован
  requireGuest() {
    if (this.isLoggedIn()) {
      window.location.href = '/';
      return false;
    }
    return true;
  },

  // Перенаправить, если не admin
  requireAdmin() {
    if (!this.isLoggedIn()) {
      window.location.href = '/pages/login.html';
      return false;
    }
    if (!this.isAdmin()) {
      window.location.href = '/';
      return false;
    }
    return true;
  },

  // Обновить UI хедера в зависимости от состояния авторизации
  updateHeader() {
    const user = this.getUser();
    const loginLink = document.getElementById('nav-login');
    const profileLink = document.getElementById('nav-profile');
    const adminLink = document.getElementById('nav-admin');
    const logoutBtn = document.getElementById('nav-logout');

    if (user) {
      if (loginLink) loginLink.classList.add('hidden');
      if (profileLink) {
        profileLink.classList.remove('hidden');
        const nameEl = profileLink.querySelector('.nav-label');
        if (nameEl) nameEl.textContent = user.name.split(' ')[0];
      }
      if (adminLink) {
        adminLink.classList.toggle('hidden', user.role !== 'admin');
      }
      if (logoutBtn) logoutBtn.classList.remove('hidden');
    } else {
      if (loginLink) loginLink.classList.remove('hidden');
      if (profileLink) profileLink.classList.add('hidden');
      if (adminLink) adminLink.classList.add('hidden');
      if (logoutBtn) logoutBtn.classList.add('hidden');
    }
  },
};

// Обновляем хедер при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
  auth.updateHeader();

  // Кнопка выхода
  const logoutBtn = document.getElementById('nav-logout');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      auth.logout();
    });
  }
});

window.auth = auth;
