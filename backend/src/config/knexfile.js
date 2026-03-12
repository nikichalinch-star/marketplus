require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });

const path = require('path');

module.exports = {
  development: {
    client: 'sqlite3',
    connection: {
      filename: path.resolve(__dirname, '../../', process.env.DB_FILENAME || 'database.sqlite'),
    },
    useNullAsDefault: true,
    migrations: {
      directory: path.resolve(__dirname, '../../migrations'),
      tableName: 'knex_migrations',
    },
    seeds: {
      directory: path.resolve(__dirname, '../../seeds'),
    },
  },

  production: {
    // Для перехода на PostgreSQL замените client и connection:
    // client: 'pg',
    // connection: {
    //   host: process.env.DB_HOST,
    //   port: process.env.DB_PORT || 5432,
    //   database: process.env.DB_NAME,
    //   user: process.env.DB_USER,
    //   password: process.env.DB_PASS,
    // },
    client: 'sqlite3',
    connection: {
      filename: path.resolve(__dirname, '../../', process.env.DB_FILENAME || 'database.sqlite'),
    },
    useNullAsDefault: true,
    migrations: {
      directory: path.resolve(__dirname, '../../migrations'),
      tableName: 'knex_migrations',
    },
    seeds: {
      directory: path.resolve(__dirname, '../../seeds'),
    },
  },
};
