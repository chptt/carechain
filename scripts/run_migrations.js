require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

async function main() {
  const sql = fs.readFileSync(path.join(__dirname, '..', 'db', 'migrations', '001_init.sql'), 'utf8');
  const {
    MYSQL_HOST = '127.0.0.1', MYSQL_PORT = '3306', MYSQL_USER = 'root', MYSQL_PASSWORD = '', MYSQL_DATABASE = 'carechain'
  } = process.env;
  const conn = await mysql.createConnection({
    host: MYSQL_HOST,
    port: Number(MYSQL_PORT),
    user: MYSQL_USER,
    password: MYSQL_PASSWORD,
    database: MYSQL_DATABASE,
    multipleStatements: true,
  });
  // Execute statements one-by-one to tolerate idempotent ALTERs
  const statements = sql
    .split(';')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  for (const stmt of statements) {
    try {
      await conn.query(stmt);
    } catch (e) {
      // Ignore duplicate column errors (ER_DUP_FIELDNAME)
      if (e && (e.code === 'ER_DUP_FIELDNAME' || e.errno === 1060)) {
        console.log('[migrate] Skipping duplicate column:', e.message);
        continue;
      }
      throw e;
    }
  }
  await conn.end();
  console.log('Migrations applied');
}

main().catch((e) => { console.error(e); process.exit(1); });