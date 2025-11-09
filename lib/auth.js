import jwt from 'jsonwebtoken';
import { serialize } from 'cookie';
import { getPool } from './db';

const COOKIE_NAME = 'session_token';

export function signSession(payload) {
  const secret = process.env.JWT_SECRET || 'dev-secret';
  return jwt.sign(payload, secret, { expiresIn: '2h' });
}

export function verifySession(token) {
  const secret = process.env.JWT_SECRET || 'dev-secret';
  try { return jwt.verify(token, secret); } catch { return null; }
}

export function setSessionCookie(res, token) {
  const cookie = serialize(COOKIE_NAME, token, {
    httpOnly: true, secure: false, path: '/', sameSite: 'lax', maxAge: 2 * 60 * 60,
  });
  res.setHeader('Set-Cookie', cookie);
}

export function clearSessionCookie(res) {
  const cookie = serialize(COOKIE_NAME, '', { httpOnly: true, secure: false, path: '/', sameSite: 'lax', maxAge: 0 });
  res.setHeader('Set-Cookie', cookie);
}

export function getTokenFromReq(req) {
  const cookieHeader = req.headers.cookie || '';
  const parts = cookieHeader.split(';').map((s) => s.trim());
  for (const p of parts) { if (p.startsWith(COOKIE_NAME + '=')) return p.split('=')[1]; }
  return null;
}

export async function getUserFromReq(req) {
  const token = getTokenFromReq(req);
  const data = token ? verifySession(token) : null;
  if (!data?.userId) return null;
  const pool = await getPool();
  const [rows] = await pool.query('SELECT id, email, role FROM users WHERE id = ? LIMIT 1', [data.userId]);
  return rows[0] || null;
}