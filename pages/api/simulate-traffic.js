import axios from 'axios';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'Method not allowed' });
  const { N = 200, M = 5, routes = ['/api/login', '/api/create-appointment'] } = req.body || {};
  const ips = Array.from({ length: M }).map((_, i) => `192.0.2.${i + 1}`);
  try {
    const start = Date.now();
    const promises = [];
    for (let n = 0; n < N; n++) {
      const ip = ips[Math.floor(Math.random() * ips.length)];
      const route = routes[Math.floor(Math.random() * routes.length)];
      promises.push(
        axios.post(`http://localhost:3000${route}`, {}, { headers: { 'x-forwarded-for': ip } }).catch(() => null)
      );
    }
    await Promise.all(promises);
    const duration = Date.now() - start;
    res.status(200).json({ ok: true, sent: N, from_ips: M, durationMs: duration });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
}