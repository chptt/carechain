import { getPool } from '../../../lib/db';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ message: 'Method not allowed' });
  try {
    const pool = await getPool();
    const [rows] = await pool.query('SELECT * FROM ddos_reports ORDER BY last_seen DESC LIMIT 100');
    res.status(200).json({ reports: rows });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}