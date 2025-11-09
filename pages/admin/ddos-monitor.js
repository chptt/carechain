import { useEffect, useState, useRef } from 'react';

// Static past attack trends for demo purposes
const PAST_TRENDS = [
  { label: '2025-09 W37', requests: 8400, anchors: 28, distinct: 220 },
  { label: '2025-09 W38', requests: 9100, anchors: 35, distinct: 240 },
  { label: '2025-09 W39', requests: 10200, anchors: 41, distinct: 265 },
  { label: '2025-10 W40', requests: 12500, anchors: 62, distinct: 380 },
  { label: '2025-10 W41', requests: 9700, anchors: 33, distinct: 250 },
  { label: '2025-10 W42', requests: 8800, anchors: 30, distinct: 230 },
  { label: '2025-10 W43', requests: 11100, anchors: 44, distinct: 300 },
  { label: '2025-10 W44', requests: 10650, anchors: 39, distinct: 280 },
];

export default function DdosMonitor() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadReports = async () => {
    setLoading(true);
    try {
      const repRes = await fetch('/api/admin/ddos-reports');
      const repData = await repRes.json();
      setReports(repData.reports || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadReports(); }, []);

  const action = async (ip_hash, action) => {
    await fetch('/api/admin/action', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ip_hash, action }),
    });
    loadReports();
  };

  const fetchOnChain = async (ip_hash) => {
    const res = await fetch('/api/onchain-report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ip_hash }),
    });
    const data = await res.json();
    alert(JSON.stringify(data, null, 2));
  };

  return (
    <div className="stack">
      <h2>Admin: DDoS Monitor</h2>
      <p className="muted">Lists recent suspicious hashed reports and on-chain anchors.</p>
      {loading && <p>Loading…</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <table>
        <thead>
          <tr>
            <th>ip_hash</th>
            <th>route</th>
            <th>first_seen</th>
            <th>last_seen</th>
            <th>count</th>
            <th>onchain_tx_hash</th>
            <th>actions</th>
          </tr>
        </thead>
        <tbody>
          {reports.map((r) => (
            <tr key={r.id}>
              <td>{r.ip_hash}</td>
              <td>{r.route}</td>
              <td>{new Date(r.first_seen).toLocaleString()}</td>
              <td>{new Date(r.last_seen).toLocaleString()}</td>
              <td>{r.count}</td>
              <td>{r.onchain_tx_hash || '-'}</td>
              <td>
                <button className="btn" onClick={() => fetchOnChain(r.ip_hash)}>On-chain</button>{' '}
                <button className="btn" onClick={() => action(r.ip_hash, 'quarantine')}>Quarantine</button>{' '}
                <button className="btn btn-secondary" onClick={() => action(r.ip_hash, 'whitelist')}>Whitelist</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Event Timeline removed per request */}

      <div style={{ marginTop: 24 }}>
        <h3>Past Attack Trends (Static)</h3>
        <p className="muted">Historical snapshot for demonstration. Not live data.</p>
        <PastTrendsChart data={PAST_TRENDS} />
      </div>

      <div className="muted" style={{ marginTop: 16 }}>
        Quarantine guidance: See <code>scripts/block-ip.sh</code> for example firewall/Nginx blocking. Ensure legal and operational approvals before any auto-blocking in production.
      </div>
    </div>
  );
}

// TimelineChart removed per request

function PastTrendsChart({ data = [] }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = (canvas.width = canvas.offsetWidth);
    const height = (canvas.height = 220);
    ctx.clearRect(0, 0, width, height);

    const padding = 30;
    const chartW = width - padding * 2;
    const chartH = height - padding * 2;
    const primary = getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim() || '#0f766e';
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--color-accent').trim() || '#2563eb';

    const maxReq = Math.max(1, ...data.map((d) => d.requests));
    const maxAnch = Math.max(1, ...data.map((d) => d.anchors));

    // axes
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--color-surface') || '#fff';
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = '#b5c2d0';
    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, padding + chartH);
    ctx.lineTo(padding + chartW, padding + chartH);
    ctx.stroke();

    const gap = 10;
    const barW = Math.max(8, Math.floor((chartW - gap * (data.length - 1)) / data.length));

    data.forEach((d, i) => {
      const x = padding + i * (barW + gap);
      const hReq = Math.round((d.requests / maxReq) * chartH);
      const yReq = padding + chartH - hReq;
      ctx.fillStyle = primary;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(x, yReq, barW, hReq);

      // narrow overlay bar for anchors
      const anchorW = Math.max(4, Math.floor(barW * 0.35));
      const hAnch = Math.round((d.anchors / maxAnch) * chartH);
      const yAnch = padding + chartH - hAnch;
      ctx.globalAlpha = 1;
      ctx.fillStyle = accent;
      ctx.fillRect(x + Math.floor((barW - anchorW) / 2), yAnch, anchorW, hAnch);

      // label
      ctx.fillStyle = '#334155';
      ctx.font = '12px system-ui';
      const label = d.label.replace('2025-', '');
      ctx.fillText(label, x, padding + chartH + 14);
    });

    // legend
    ctx.fillStyle = primary;
    ctx.fillRect(width - 190, padding - 20, 12, 12);
    ctx.fillStyle = '#334155';
    ctx.fillText('Requests', width - 170, padding - 10);
    ctx.fillStyle = accent;
    ctx.fillRect(width - 110, padding - 20, 12, 12);
    ctx.fillStyle = '#334155';
    ctx.fillText('On-chain anchors', width - 90, padding - 10);
  }, [data]);

  return (
    <div>
      <canvas ref={canvasRef} style={{ width: '100%', height: 220, borderRadius: 'var(--radius-2)', boxShadow: 'var(--shadow-1)', background: 'var(--color-surface)' }} />
    </div>
  );
}