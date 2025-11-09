import { getPool } from './db';

export async function getQuarantineAction(ip_hash, dateBucket) {
  const pool = await getPool();
  const [rows] = await pool.query('SELECT action FROM ddos_quarantine WHERE ip_hash = ? AND date_bucket = ? LIMIT 1', [ip_hash, dateBucket]);
  return rows[0]?.action || null;
}