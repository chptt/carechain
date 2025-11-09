import { getUserFromReq } from '../../lib/auth';
import { getPool } from '../../lib/db';

export default async function handler(req, res) {
  const user = await getUserFromReq(req);
  if (!user) return res.status(401).json({ message: 'Not authenticated' });
  if (user.role !== 'manager' && user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  const pool = await getPool();
  if (req.method === 'GET') {
    const [rows] = await pool.query('SELECT ds.id, d.name as doctor, d.specialty, ds.day_of_week, ds.start_time, ds.end_time FROM doctor_schedules ds JOIN doctors d ON ds.doctor_id = d.id ORDER BY d.name');
    return res.status(200).json({ schedules: rows });
  }
  if (req.method === 'POST') {
    const { doctor_id, day_of_week, start_time, end_time } = req.body || {};
    if (!doctor_id || !day_of_week || !start_time || !end_time) return res.status(400).json({ message: 'Missing fields' });
    await pool.execute('INSERT INTO doctor_schedules (doctor_id, day_of_week, start_time, end_time) VALUES (?, ?, ?, ?)', [doctor_id, day_of_week, start_time, end_time]);
    return res.status(200).json({ ok: true });
  }
  return res.status(405).json({ message: 'Method not allowed' });
}