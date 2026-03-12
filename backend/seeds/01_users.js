const bcrypt = require('bcryptjs');

exports.seed = async function (knex) {
  await knex('users').del();

  const adminHash = await bcrypt.hash('admin123', 10);
  const userHash = await bcrypt.hash('user123', 10);

  await knex('users').insert([
    {
      id: 1,
      name: 'Администратор',
      email: 'admin@shop.com',
      password_hash: adminHash,
      role: 'admin',
      phone: '+7 (999) 000-00-00',
      address: 'г. Москва, ул. Примерная, д. 1',
      email_verified: true,
    },
    {
      id: 2,
      name: 'Иван Петров',
      email: 'user@shop.com',
      password_hash: userHash,
      role: 'user',
      phone: '+7 (999) 111-22-33',
      address: 'г. Санкт-Петербург, пр. Невский, д. 10, кв. 5',
      email_verified: true,
    },
    {
      id: 3,
      name: 'Мария Сидорова',
      email: 'maria@shop.com',
      password_hash: userHash,
      role: 'user',
      phone: '+7 (999) 444-55-66',
      address: 'г. Казань, ул. Баумана, д. 20',
      email_verified: true,
    },
  ]);
};
