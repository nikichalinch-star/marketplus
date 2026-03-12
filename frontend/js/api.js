/**
 * HTTP-клиент для работы с API
 */
const API_BASE = '/api';

function getToken() {
  return localStorage.getItem('token');
}

async function request(method, path, data = null, isFormData = false) {
  const headers = {};
  const token = getToken();

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (!isFormData && data) {
    headers['Content-Type'] = 'application/json';
  }

  const options = {
    method,
    headers,
  };

  if (data) {
    options.body = isFormData ? data : JSON.stringify(data);
  }

  const response = await fetch(`${API_BASE}${path}`, options);

  // Если 401 — токен истёк, разлогиниваем
  if (response.status === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    if (!window.location.pathname.includes('/login')) {
      window.location.href = '/pages/login.html';
    }
    throw new Error('Сессия истекла. Войдите снова.');
  }

  const json = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(json.error || `Ошибка ${response.status}`);
    error.details = json.details;
    error.status = response.status;
    throw error;
  }

  return json;
}

const api = {
  get: (path) => request('GET', path),
  post: (path, data) => request('POST', path, data),
  put: (path, data) => request('PUT', path, data),
  delete: (path) => request('DELETE', path),
  upload: (path, formData) => request('POST', path, formData, true),

  // Auth
  auth: {
    register: (data) => api.post('/auth/register', data),
    login: (data) => api.post('/auth/login', data),
    logout: () => api.post('/auth/logout'),
    me: () => api.get('/auth/me'),
    forgotPassword: (data) => api.post('/auth/forgot-password', data),
    resetPassword: (data) => api.post('/auth/reset-password', data),
  },

  // Users
  users: {
    getProfile: () => api.get('/users/profile'),
    updateProfile: (data) => api.put('/users/profile', data),
    changePassword: (data) => api.put('/users/password', data),
  },

  // Categories
  categories: {
    getAll: () => api.get('/categories'),
    getOne: (id) => api.get(`/categories/${id}`),
    create: (data) => api.post('/categories', data),
    update: (id, data) => api.put(`/categories/${id}`, data),
    delete: (id) => api.delete(`/categories/${id}`),
  },

  // Products
  products: {
    getAll: (params = {}) => {
      const qs = new URLSearchParams(params).toString();
      return api.get(`/products${qs ? '?' + qs : ''}`);
    },
    getOne: (id) => api.get(`/products/${id}`),
    create: (data) => api.post('/products', data),
    update: (id, data) => api.put(`/products/${id}`, data),
    delete: (id) => api.delete(`/products/${id}`),
    uploadImage: (id, formData) => api.upload(`/products/${id}/upload`, formData),
    getReviews: (id) => api.get(`/products/${id}/reviews`),
    addReview: (id, data) => api.post(`/products/${id}/reviews`, data),
  },

  // Cart
  cart: {
    get: () => api.get('/cart'),
    add: (data) => api.post('/cart', data),
    update: (id, data) => api.put(`/cart/${id}`, data),
    remove: (id) => api.delete(`/cart/${id}`),
    clear: () => api.delete('/cart'),
  },

  // Orders
  orders: {
    getAll: () => api.get('/orders'),
    getOne: (id) => api.get(`/orders/${id}`),
    create: (data) => api.post('/orders', data),
    cancel: (id) => api.put(`/orders/${id}/cancel`),
  },

  // Reviews
  reviews: {
    delete: (id) => api.delete(`/reviews/${id}`),
  },

  // Favorites
  favorites: {
    getAll: () => api.get('/favorites'),
    add: (productId) => api.post(`/favorites/${productId}`),
    remove: (productId) => api.delete(`/favorites/${productId}`),
  },

  // Chat
  chat: {
    getMessages: (params = {}) => {
      const qs = new URLSearchParams(params).toString();
      return api.get(`/chat/messages${qs ? '?' + qs : ''}`);
    },
    getConversations: () => api.get('/chat/conversations'),
  },

  // Contact
  contact: {
    send: (data) => api.post('/contact', data),
    getAll: () => api.get('/contact'),
    markRead: (id) => api.put(`/contact/${id}/read`),
  },

  // Admin
  admin: {
    getOrders: (params = {}) => {
      const qs = new URLSearchParams(params).toString();
      return api.get(`/admin/orders${qs ? '?' + qs : ''}`);
    },
    updateOrderStatus: (id, status) => api.put(`/admin/orders/${id}/status`, { status }),
    getUsers: (params = {}) => {
      const qs = new URLSearchParams(params).toString();
      return api.get(`/admin/users${qs ? '?' + qs : ''}`);
    },
    getStats: () => api.get('/admin/stats'),
  },
};

window.api = api;
