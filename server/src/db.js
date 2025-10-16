import mysql from 'mysql2/promise';
import fs from 'fs/promises';
import path from 'path';

let pool;

export function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.MYSQL_HOST,
      port: Number(process.env.MYSQL_PORT || 3306),
      user: process.env.MYSQL_USER,
      password: process.env.MYSQL_PASSWORD,
      database: process.env.MYSQL_DATABASE,
      connectionLimit: 10,
      timezone: 'Z',
      dateStrings: true
    });
  }
  return pool;
}

export async function runSqlFile(relativePath) {
  // Support running inside container (cwd=/app) and from repo root (cwd=repo)
  const candidates = [
    path.join(process.cwd(), relativePath),
    path.join(process.cwd(), 'server', relativePath)
  ];
  let sql;
  let filePath;
  for (const p of candidates) {
    try {
      sql = await fs.readFile(p, 'utf-8');
      filePath = p;
      break;
    } catch (e) {
      if (e && e.code === 'ENOENT') continue;
      throw e;
    }
  }
  if (!sql) throw new Error(`SQL file not found: ${relativePath}`);
  const statements = sql
    .split(/;\s*\n/g)
    .map(s => s.trim())
    .filter(Boolean);
  const conn = await getPool().getConnection();
  try {
    for (const stmt of statements) {
      await conn.query(stmt);
    }
  } finally {
    conn.release();
  }
}
