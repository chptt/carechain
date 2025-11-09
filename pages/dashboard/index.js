import { useEffect, useState } from 'react';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [date, setDate] = useState('');
  const [reason, setReason] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    (async () => {
      const me = await fetch('/api/me');
      if (me.status !== 200) { window.location.href = '/login'; return; }
      const data = await me.json();
      setUser(data.user);
      await loadAppointments();
    })();
  }, []);

  const loadAppointments = async () => {
    const res = await fetch('/api/appointments');
    if (res.ok) { const data = await res.json(); setAppointments(data.appointments || []); }
  };

  const create = async (e) => {
    e.preventDefault();
    setMsg('Creating…');
    const res = await fetch('/api/appointments', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ appt_date: date, reason }) });
    const data = await res.json();
    setMsg(res.ok ? 'Created' : 'Failed: ' + (data.message || ''));
    if (res.ok) { setDate(''); setReason(''); loadAppointments(); }
  };

  return (
    <div style={{ padding: 24 }}>
      <h2>User Dashboard</h2>
      <p>Welcome {user?.email}</p>
      <h3>Create Appointment</h3>
      <form onSubmit={create} style={{ display: 'grid', gap: 8, maxWidth: 360 }}>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <input placeholder="Reason" value={reason} onChange={(e) => setReason(e.target.value)} />
        <button type="submit">Create</button>
      </form>
      <p>{msg}</p>
      <h3>Your Appointments</h3>
      <table border="1" cellPadding="6" style={{ borderCollapse: 'collapse' }}>
        <thead><tr><th>Date</th><th>Reason</th><th>Status</th></tr></thead>
        <tbody>
          {appointments.map(a => (
            <tr key={a.id}><td>{a.appt_date}</td><td>{a.reason || '-'}</td><td>{a.status}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}