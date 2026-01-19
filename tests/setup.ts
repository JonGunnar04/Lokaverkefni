import { beforeAll, afterAll } from 'vitest';
import fs from 'fs';
import path from 'path';

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_secret';

import db from '../src/config/db';

beforeAll(async () => {
  const schemaPath = path.join(process.cwd(), 'src', 'db', 'schema.sql');
  const seedPath = path.join(process.cwd(), 'src', 'db', 'seed_dev.sql');

  const schemaSql = fs.readFileSync(schemaPath, 'utf-8');
  const seedSql = fs.readFileSync(seedPath, 'utf-8');

  await db.none(schemaSql);
  await db.none(seedSql);
});

afterAll(async () => {
  const pool = (db as any).$pool;
  if (pool && typeof pool.end === 'function') {
    await pool.end();
  }
});
