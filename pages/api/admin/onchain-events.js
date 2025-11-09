import { getContract } from '../../../lib/blockchain';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ message: 'Method not allowed' });
  try {
    const contract = await getContract();
    const filter = contract.filters.Report();
    const logs = await contract.queryFilter(filter, 0, 'latest');
    const events = logs.slice(-200).map((log) => ({
      ipHash: log.args.ipHash,
      count: Number(log.args.count.toString()),
      timestamp: Number(log.args.timestamp.toString()),
      reporter: log.args.reporter,
      txHash: log.transactionHash,
    }));
    res.status(200).json({ events });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}