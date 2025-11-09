import { withRateLimiter } from '../../../lib/rateLimiterAndReporter';
import { getUserFromReq } from '../../../lib/auth';
import { getPool } from '../../../lib/db';

async function handler(req, res) {
  const user = await getUserFromReq(req);
  if (!user) return res.status(401).json({ message: 'Not authenticated' });
  const pool = await getPool();
  if (req.method === 'GET') {
    const [rows] = await pool.query('SELECT * FROM appointments WHERE user_id = ? ORDER BY appt_date DESC', [user.id]);
    return res.status(200).json({ appointments: rows });
  }
  if (req.method === 'POST') {
    const { appt_date, reason } = req.body || {};
    if (!appt_date) return res.status(400).json({ message: 'Missing appt_date' });
    await pool.execute('INSERT INTO appointments (user_id, appt_date, reason, status) VALUES (?, ?, ?, ?)', [user.id, appt_date, reason || null, 'pending']);
    return res.status(200).json({ ok: true });
  }
  return res.status(405).json({ message: 'Method not allowed' });
}

export default withRateLimiter(handler, '/appointments');