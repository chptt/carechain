import { useEffect, useState } from 'react';

export default function Manager() {
  const [user, setUser] = useState(null);
  const [schedules, setSchedules] = useState([]);
  const [form, setForm] = useState({ doctor_id: '', day_of_week: 'Mon', start_time: '09:00', end_time: '17:00' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    (async () => {
      const me = await fetch('/api/me');
      if (me.status !== 200) { window.location.href = '/login'; return; }
      const data = await me.json();
      if (!['manager','admin'].includes(data.user.role)) { window.location.href = '/dashboard'; return; }
      setUser(data.user);
      await loadSchedules();
    })();
  }, []);

  const loadSchedules = async () => {
    const res = await fetch('/api/doctor-schedules');
    if (res.ok) { const data = await res.json(); setSchedules(data.schedules || []); }
  };

  const submit = async (e) => {
    e.preventDefault();
    setMsg('Saving…');
    const res = await fetch('/api/doctor-schedules', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    const data = await res.json();
    setMsg(res.ok ? 'Saved' : 'Failed: ' + (data.message || ''));
    if (res.ok) loadSchedules();
  };

  return (
    <div style={{ padding: 24 }}>
      <h2>Appointment Manager</h2>
      <p>Welcome {user?.email}</p>
      <h3>Add Doctor Schedule</h3>
      <form onSubmit={submit} style={{ display: 'grid', gap: 8, maxWidth: 420 }}>
        <input placeholder="Doctor ID" value={form.doctor_id} onChange={(e) => setForm({ ...form, doctor_id: e.target.value })} />
        <select value={form.day_of_week} onChange={(e) => setForm({ ...form, day_of_week: e.target.value })}>
          {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <input type="time" value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} />
        <input type="time" value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} />
        <button type="submit">Save</button>
      </form>
      <p>{msg}</p>
      <h3>Existing Schedules</h3>
      <table border="1" cellPadding="6" style={{ borderCollapse: 'collapse' }}>
        <thead><tr><th>Doctor</th><th>Specialty</th><th>Day</th><th>Start</th><th>End</th></tr></thead>
        <tbody>
          {schedules.map(s => (
            <tr key={s.id}><td>{s.doctor}</td><td>{s.specialty || '-'}</td><td>{s.day_of_week}</td><td>{s.start_time}</td><td>{s.end_time}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}