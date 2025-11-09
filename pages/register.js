import { useState } from 'react';

export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [age, setAge] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [name, setName] = useState('');
  const [status, setStatus] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setStatus('Submitting…');
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
          role,
          age: Number(age),
          contact_number: contactNumber,
          name,
        })
      });
      const data = await res.json();
      setStatus(
        res.ok
          ? `Registered. Your User ID: ${data.user_id}. You can login now.`
          : 'Failed: ' + (data.message || '')
      );
    } catch (err) { setStatus('Error: ' + err.message); }
  };

  return (
    <div className="stack">
      <h2>Create Account</h2>
      <form onSubmit={submit} className="stack" style={{ maxWidth: 380 }}>
        <input
          id="name"
          placeholder="Full Name"
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <input
          id="age"
          placeholder="Age"
          type="number"
          min={0}
          max={120}
          required
          value={age}
          onChange={(e) => setAge(e.target.value)}
        />
        <input
          id="contact_number"
          placeholder="Contact Number"
          type="text"
          required
          pattern="[0-9+()\-\s]{7,20}"
          title="7–20 characters; digits, spaces, +, -, ()"
          value={contactNumber}
          onChange={(e) => setContactNumber(e.target.value)}
        />
        <label className="stack">
          Role
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="user">User</option>
            <option value="admin">Admin</option>
            <option value="manager">Appointment Manager</option>
          </select>
        </label>
        <button className="btn" type="submit">Register</button>
      </form>
      <p className="muted">{status}</p>
    </div>
  );
}