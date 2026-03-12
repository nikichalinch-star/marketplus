exports.up = function (knex) {
  return knex.schema.createTable('users', (table) => {
    table.increments('id').primary();
    table.string('name', 100).notNullable();
    table.string('email', 255).notNullable().unique();
    table.string('password_hash', 255).notNullable();
    table.string('role', 20).notNullable().defaultTo('user');
    table.string('phone', 30).nullable();
    table.string('address', 500).nullable();
    table.boolean('email_verified').notNullable().defaultTo(false);
    table.string('reset_token', 255).nullable();
    table.datetime('reset_token_expires').nullable();
    table.timestamps(true, true);
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('users');
};
