import { getContract } from '../../lib/blockchain';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'Method not allowed' });
  const { ip_hash } = req.body || {};
  if (!ip_hash) return res.status(400).json({ message: 'ip_hash required' });
  try {
    const contract = await getContract();
    const report = await contract.getReport(ip_hash);
    res.status(200).json({ count: report.count?.toString?.() || report[0]?.toString?.(), lastSeen: report.lastSeen?.toString?.() || report[1]?.toString?.() });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}