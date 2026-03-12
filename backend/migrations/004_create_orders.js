exports.up = function (knex) {
  return knex.schema.createTable('orders', (table) => {
    table.increments('id').primary();
    table.integer('user_id').unsigned().references('id').inTable('users').onDelete('CASCADE').notNullable();
    table.string('status', 30).notNullable().defaultTo('new');
    table.decimal('total', 10, 2).notNullable();
    table.string('shipping_name', 150).notNullable();
    table.string('shipping_phone', 30).notNullable();
    table.string('shipping_address', 500).notNullable();
    table.text('shipping_comment').nullable();
    table.string('payment_method', 30).notNullable().defaultTo('cash');
    table.timestamps(true, true);
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('orders');
};
