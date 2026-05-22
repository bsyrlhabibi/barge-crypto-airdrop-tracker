require('dotenv').config();
const pgPromise = require('pg-promise');

const pgp = pgPromise({
  capSQL: true
});

const db = pgp({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'barge_airdrop',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  max: 30,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Test connection
db.connect()
  .then(obj => {
    console.log('✅ Database connected successfully');
    obj.done();
  })
  .catch(error => {
    console.error('❌ Database connection failed:', error.message);
    process.exit(1);
  });

module.exports = db;
