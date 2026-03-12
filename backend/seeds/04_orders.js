exports.seed = async function (knex) {
  await knex('order_items').del();
  await knex('orders').del();

  await knex('orders').insert([
    {
      id: 1,
      user_id: 2,
      status: 'delivered',
      total: 827.00,
      shipping_name: 'Иван Петров',
      shipping_phone: '+7 (999) 111-22-33',
      shipping_address: 'г. Санкт-Петербург, пр. Невский, д. 10, кв. 5',
      shipping_comment: 'Позвоните за 30 минут',
      payment_method: 'cash',
      created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 2,
      user_id: 2,
      status: 'processing',
      total: 1148.00,
      shipping_name: 'Иван Петров',
      shipping_phone: '+7 (999) 111-22-33',
      shipping_address: 'г. Санкт-Петербург, пр. Невский, д. 10, кв. 5',
      shipping_comment: null,
      payment_method: 'card',
      created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      updated_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 3,
      user_id: 3,
      status: 'new',
      total: 748.00,
      shipping_name: 'Мария Сидорова',
      shipping_phone: '+7 (999) 444-55-66',
      shipping_address: 'г. Казань, ул. Баумана, д. 20',
      shipping_comment: 'Домофон не работает, звоните на телефон',
      payment_method: 'cash',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ]);

  await knex('order_items').insert([
    // Заказ 1
    { order_id: 1, product_id: 1, product_name: 'Порошок стиральный Tide 3кг', quantity: 1, price: 549.00 },
    { order_id: 1, product_id: 2, product_name: 'Средство для мытья посуды Fairy 500мл', quantity: 1, price: 189.00 },
    { order_id: 1, product_id: 7, product_name: 'Сахар белый 1кг', quantity: 1, price: 79.00 },
    // Заказ 2
    { order_id: 2, product_id: 8, product_name: 'Кофе Nescafe Gold 190г', quantity: 1, price: 599.00 },
    { order_id: 2, product_id: 9, product_name: 'Шампунь Head & Shoulders 400мл', quantity: 1, price: 399.00 },
    { order_id: 2, product_id: 11, product_name: 'Мыло Dove 90г', quantity: 1, price: 129.00 },
    // Заказ 3
    { order_id: 3, product_id: 18, product_name: 'Корм для кошек Whiskas 1кг', quantity: 1, price: 299.00 },
    { order_id: 3, product_id: 20, product_name: 'Наполнитель для кошачьего туалета 5л', quantity: 1, price: 399.00 },
    { order_id: 3, product_id: 11, product_name: 'Мыло Dove 90г', quantity: 1, price: 129.00 },
  ]);
};
