const ORDER_STATUSES = {
  NEW: 'new',
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
};

const ORDER_STATUS_LABELS = {
  new: 'Новый',
  processing: 'В обработке',
  shipped: 'Отправлен',
  delivered: 'Доставлен',
  cancelled: 'Отменён',
};

const ROLES = {
  USER: 'user',
  ADMIN: 'admin',
};

const PAYMENT_METHODS = {
  CASH: 'cash',
  CARD: 'card',
  ONLINE: 'online',
};

module.exports = {
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
  ROLES,
  PAYMENT_METHODS,
};
