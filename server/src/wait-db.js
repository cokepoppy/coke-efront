import 'dotenv/config';
import { getPool } from './db.js';

const maxAttempts = Number(process.env.DB_WAIT_MAX_ATTEMPTS || 30);
const delayMs = Number(process.env.DB_WAIT_DELAY_MS || 2000);

async function wait(ms){ return new Promise(r=> setTimeout(r, ms)) }

async function main(){
  const pool = getPool();
  for (let i=1; i<=maxAttempts; i++) {
    try {
      await pool.query('SELECT 1');
      console.log(`[wait-db] DB is ready (attempt ${i}).`);
      await pool.end();
      return;
    } catch (e) {
      console.log(`[wait-db] DB not ready yet (attempt ${i}/${maxAttempts}): ${e.code || e.message}`);
      await wait(delayMs);
    }
  }
  try { await pool.end(); } catch {}
  console.error('[wait-db] Gave up waiting for DB.');
  process.exit(1);
}

main();
