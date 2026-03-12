exports.up = function (knex) {
  return knex.schema.createTable('favorites', (table) => {
    table.increments('id').primary();
    table.integer('user_id').unsigned().references('id').inTable('users').onDelete('CASCADE').notNullable();
    table.integer('product_id').unsigned().references('id').inTable('products').onDelete('CASCADE').notNullable();
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.unique(['user_id', 'product_id']);
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('favorites');
};
