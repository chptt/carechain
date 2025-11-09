import { withRateLimiter } from '../../lib/rateLimiterAndReporter';
import { getPool } from '../../lib/db';
import bcrypt from 'bcryptjs';
import { signSession, setSessionCookie } from '../../lib/auth';

async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'Method not allowed' });
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ message: 'Missing email or password' });
  const pool = await getPool();
  const [rows] = await pool.query('SELECT id, email, role, password_hash FROM users WHERE email = ? LIMIT 1', [email]);
  const user = rows[0];
  if (!user) return res.status(401).json({ message: 'Invalid credentials' });
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
  const token = signSession({ userId: user.id, role: user.role });
  setSessionCookie(res, token);
  return res.status(200).json({ message: 'Login successful', role: user.role });
}

export default withRateLimiter(handler, '/login');