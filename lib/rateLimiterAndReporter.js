import policy from './policy.json';
import { ethers } from 'ethers';
import { getPool } from './db';
import { reportHashOnChain } from './blockchain';
import { getQuarantineAction } from './quarantine';

const mem = {};

function getIp(req) {
  const xf = req.headers['x-forwarded-for'];
  if (typeof xf === 'string' && xf.length > 0) return xf.split(',')[0].trim();
  return req.socket?.remoteAddress || 'unknown';
}

function hashIp(ip, salt, dateBucket) {
  const input = ip + salt + dateBucket;
  const bytes = ethers.utils.toUtf8Bytes(input);
  return ethers.utils.keccak256(bytes);
}

export function withRateLimiter(handler, routeKey) {
  return async (req, res) => {
    const dateBucket = new Date().toISOString().slice(0, 10);
    const ip = getIp(req);
    const salt = process.env.SALT_SECRET || 'dev-salt';
    const ipHash = hashIp(ip, salt, dateBucket);

    // Quarantine/whitelist check
    try {
      const action = await getQuarantineAction(ipHash, dateBucket);
      if (action === 'whitelist') {
        // bypass rate limiting
        return handler(req, res);
      }
      if (action === 'quarantine') {
        return res.status(429).json({ message: 'Request blocked (quarantine)' });
      }
    } catch {}

    const limit = (policy.thresholds[routeKey]?.limitPerMinute || policy.default.limitPerMinute);
    const windowKey = Math.floor(Date.now() / 60000); // per-minute window
    mem[routeKey] = mem[routeKey] || {};
    mem[routeKey][ipHash] = mem[routeKey][ipHash] || { windowKey, count: 0 };
    const rec = mem[routeKey][ipHash];
    if (rec.windowKey !== windowKey) { rec.windowKey = windowKey; rec.count = 0; }
    rec.count++;

    if (rec.count > limit) {
      console.log('[DDOS] Threshold exceeded:', { route: routeKey, ipHash, count: rec.count, limit });
      // Flag and report
      try {
        const pool = await getPool();
        const route = routeKey;
        const now = new Date();
        // Upsert off-chain record
        await pool.execute(
          'INSERT INTO ddos_reports (ip_hash, salt_id, route, first_seen, last_seen, count) VALUES (?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE last_seen = VALUES(last_seen), count = count + 1',
          [ipHash, 'SALT_ID_CURRENT', route, now, now, 1]
        );

        // On-chain anchor
        let txHash = null;
        try {
          console.log('[DDOS] Sending report to blockchain:', { ipHash, count: rec.count });
          const onchain = await reportHashOnChain(ipHash, rec.count);
          txHash = onchain.txHash;
          if (txHash) {
            console.log('[DDOS] Tx confirmed!', txHash);
          } else {
            console.log('[DDOS] No txHash returned from reportHashOnChain');
          }
        } catch (e) {
          // swallow chain errors for availability; still block
          console.error('[DDOS] Chain report error:', e.message);
        }

        if (txHash) {
          await pool.execute('UPDATE ddos_reports SET onchain_tx_hash = ? WHERE ip_hash = ? AND route = ?', [txHash, ipHash, route]);
        }
      } catch (e) {
        console.error('[DDOS] Report error:', e.message);
      }
      return res.status(429).json({ message: 'Rate limit exceeded' });
    }

    return handler(req, res);
  };
}