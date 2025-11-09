import { useEffect, useState } from 'react';

export default function Admin() {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    (async () => {
      const me = await fetch('/api/me');
      if (me.status !== 200) { window.location.href = '/login'; return; }
      const data = await me.json();
      if (data.user.role !== 'admin') { window.location.href = '/dashboard'; return; }
      setUser(data.user);
      await loadData();
    })();
  }, []);

  const loadData = async () => {
    const u = await fetch('/api/admin/users');
    if (u.ok) { const data = await u.json(); setUsers(data.users || []); }
    const a = await fetch('/api/admin/appointments');
    if (a.ok) { const data = await a.json(); setAppointments(data.appointments || []); }
  };

  return (
    <div style={{ padding: 24 }}>
      <h2>Admin Dashboard</h2>
      <p>Welcome {user?.email}</p>
      <p><a href="/admin/ddos-monitor">Go to DDoS Monitor</a></p>
      <h3>Users</h3>
      <table border="1" cellPadding="6" style={{ borderCollapse: 'collapse' }}>
        <thead><tr><th>Email</th><th>Role</th></tr></thead>
        <tbody>{users.map(u => (<tr key={u.id}><td>{u.email}</td><td>{u.role}</td></tr>))}</tbody>
      </table>
      <h3>Appointments</h3>
      <table border="1" cellPadding="6" style={{ borderCollapse: 'collapse' }}>
        <thead><tr><th>User</th><th>Date</th><th>Reason</th><th>Status</th></tr></thead>
        <tbody>{appointments.map(a => (<tr key={a.id}><td>{a.user_email}</td><td>{a.appt_date}</td><td>{a.reason || '-'}</td><td>{a.status}</td></tr>))}</tbody>
      </table>
    </div>
  );
}