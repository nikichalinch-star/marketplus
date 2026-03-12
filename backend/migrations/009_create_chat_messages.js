exports.up = function (knex) {
  return knex.schema.createTable('chat_messages', (table) => {
    table.increments('id').primary();
    table.integer('sender_id').unsigned().references('id').inTable('users').onDelete('CASCADE').notNullable();
    table.integer('receiver_id').unsigned().references('id').inTable('users').onDelete('CASCADE').notNullable();
    table.text('message').notNullable();
    table.boolean('is_read').notNullable().defaultTo(false);
    table.timestamp('created_at').defaultTo(knex.fn.now());
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('chat_messages');
};
