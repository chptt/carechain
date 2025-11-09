import { withRateLimiter } from '../../lib/rateLimiterAndReporter';
import { getPool } from '../../lib/db';
import bcrypt from 'bcryptjs';

async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'Method not allowed' });
  const { email, password, role = 'user', age, contact_number, name } = req.body || {};
  if (!email || !password) return res.status(400).json({ message: 'Missing email or password' });
  const allowedRoles = ['user', 'admin', 'manager'];
  if (!allowedRoles.includes(role)) return res.status(400).json({ message: 'Invalid role' });
  // Simple safety: allow admin self-register only if env flag is set
  if (role === 'admin' && process.env.ALLOW_ADMIN_SELF_REGISTER !== 'true') {
    return res.status(403).json({ message: 'Admin self-register disabled' });
  }
  // Validate age and contact number
  const ageNum = Number(age);
  if (!Number.isInteger(ageNum) || ageNum < 0 || ageNum > 120) {
    return res.status(400).json({ message: 'Invalid age. Must be 0–120.' });
  }
  const contact = (contact_number || '').trim();
  const contactRe = /^[+0-9\s\-()]{7,20}$/;
  if (!contactRe.test(contact)) {
    return res.status(400).json({ message: 'Invalid contact number.' });
  }
  const safeName = (name || '').trim();
  if (safeName.length < 1 || safeName.length > 255) {
    return res.status(400).json({ message: 'Invalid name length.' });
  }
  try {
    const pool = await getPool();
    const [exists] = await pool.query('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
    if (exists[0]) return res.status(409).json({ message: 'Email already registered' });
    const hash = await bcrypt.hash(password, 10);
    const [result] = await pool.execute(
      'INSERT INTO users (email, password_hash, role, age, contact_number, name) VALUES (?, ?, ?, ?, ?, ?)',
      [email, hash, role, ageNum, contact, safeName]
    );
    res.status(200).json({ ok: true, user_id: result.insertId });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}

export default withRateLimiter(handler, '/register');