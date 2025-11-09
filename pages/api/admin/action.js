import { getPool } from '../../../lib/db';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'Method not allowed' });
  const { ip_hash, action, ip } = req.body || {};
  if (!ip_hash || !['quarantine', 'whitelist'].includes(action)) {
    return res.status(400).json({ message: 'Invalid parameters' });
  }
  try {
    const dateBucket = new Date().toISOString().slice(0, 10);
    const pool = await getPool();
    await pool.execute(
      'INSERT INTO ddos_quarantine (ip_hash, date_bucket, action) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE action = VALUES(action), updated_at = CURRENT_TIMESTAMP',
      [ip_hash, dateBucket, action]
    );
    const resp = { ok: true };
    if (action === 'quarantine') {
      const allowAutoBlock = process.env.AUTO_BLOCK_ALLOWED === 'true';
      if (!allowAutoBlock) {
        resp.note = 'Auto-blocking disabled. See scripts/block-ip.sh and ensure legal/operational approvals before enabling.';
      } else if (ip) {
        // We do NOT execute firewall changes here; return a suggested command instead.
        resp.blockCommand = `sudo ./scripts/block-ip.sh ${ip} block`;
        resp.caution = 'Ensure allowlists and change-management are in place.';
      } else {
        resp.note = 'Provide raw IP to suggest a block command. Only hashed IPs are stored by design.';
      }
    }
    res.status(200).json(resp);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}