import 'dotenv/config';
import { getPool, runSqlFile } from './db.js';

async function main() {
  const pool = getPool();
  // Verify connection
  await pool.query('SELECT 1');
  await runSqlFile('scripts/schema.sql');
  console.log('Schema ensured.');
  await pool.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
