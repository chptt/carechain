import { getUserFromReq } from '../../../lib/auth';
import { getPool } from '../../../lib/db';

export default async function handler(req, res) {
  const user = await getUserFromReq(req);
  if (!user) return res.status(401).json({ message: 'Not authenticated' });
  if (user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  const pool = await getPool();
  const [rows] = await pool.query('SELECT id, email, role, created_at FROM users ORDER BY created_at DESC');
  res.status(200).json({ users: rows });
}