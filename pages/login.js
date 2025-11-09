import { useState } from 'react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setStatus('Submitting…');
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      setStatus(`Login ${res.ok ? 'ok' : 'failed'}: ${data.message || ''}`);
      if (res.ok) {
        const role = data.role;
        if (role === 'admin') window.location.href = '/admin';
        else if (role === 'manager') window.location.href = '/manager';
        else window.location.href = '/dashboard';
      }
    } catch (err) {
      setStatus('Error: ' + err.message);
    }
  };

  return (
    <div className="stack">
      <h2>Login</h2>
      <form onSubmit={submit} className="stack" style={{ maxWidth: 360 }}>
        <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className="btn" type="submit">Login</button>
      </form>
      <p className="muted">{status}</p>
    </div>
  );
}