import { useState } from 'react';

export default function Appointment() {
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [reason, setReason] = useState('');
  const [status, setStatus] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setStatus('Submitting…');
    try {
      const res = await fetch('/api/create-appointment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, date, reason }),
      });
      const data = await res.json();
      setStatus(`Appointment ${res.ok ? 'created' : 'failed'}: ${data.message || ''}`);
    } catch (err) {
      setStatus('Error: ' + err.message);
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <h2>Create Appointment</h2>
      <form onSubmit={submit} style={{ display: 'grid', gap: 8, maxWidth: 360 }}>
        <input placeholder="Patient Name" value={name} onChange={(e) => setName(e.target.value)} />
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <input placeholder="Reason" value={reason} onChange={(e) => setReason(e.target.value)} />
        <button type="submit">Create</button>
      </form>
      <p>{status}</p>
    </div>
  );
}