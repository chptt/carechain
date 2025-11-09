import { getUserFromReq } from '../../../lib/auth';
import { getPool } from '../../../lib/db';

export default async function handler(req, res) {
  const user = await getUserFromReq(req);
  if (!user) return res.status(401).json({ message: 'Not authenticated' });
  if (user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  const pool = await getPool();
  const [rows] = await pool.query('SELECT a.id, u.email as user_email, a.appt_date, a.reason, a.status FROM appointments a JOIN users u ON a.user_id = u.id ORDER BY a.created_at DESC');
  res.status(200).json({ appointments: rows });
}