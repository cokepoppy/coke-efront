import 'dotenv/config';
import { getPool, runSqlFile } from './db.js';

async function main() {
  const pool = getPool();
  await pool.query('SELECT 1');
  await runSqlFile('scripts/seed.sql');
  console.log('Seed completed.');
  await pool.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
