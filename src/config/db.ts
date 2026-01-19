import pgPromise from 'pg-promise';
import dotenv from 'dotenv';

dotenv.config();

const pgp = pgPromise({});

const database =
  process.env.NODE_ENV === 'test' && process.env.PGDATABASE_TEST
    ? process.env.PGDATABASE_TEST
    : process.env.PGDATABASE;

const db = pgp({
  host: process.env.PGHOST,
  port: Number(process.env.PGPORT),
  database,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
});

db.connect()
  .then((obj) => {
    console.log(`✅ Connected to PostgreSQL with pg-promise (${database})`);
    obj.done();
  })
  .catch((error) => {
    console.error('❌ Database connection error:', error.message);
  });

export default db;
