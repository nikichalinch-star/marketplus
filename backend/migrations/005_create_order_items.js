exports.up = function (knex) {
  return knex.schema.createTable('order_items', (table) => {
    table.increments('id').primary();
    table.integer('order_id').unsigned().references('id').inTable('orders').onDelete('CASCADE').notNullable();
    table.integer('product_id').unsigned().references('id').inTable('products').onDelete('SET NULL').nullable();
    table.string('product_name', 255).notNullable(); // Сохраняем название на момент заказа
    table.integer('quantity').notNullable();
    table.decimal('price', 10, 2).notNullable(); // Цена на момент заказа
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('order_items');
};
