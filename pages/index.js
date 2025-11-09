import Link from 'next/link';

export default function Home() {
  return (
    <div className="stack">
      <h1>CareChain HMS</h1>
      <p className="muted">Demo HMS with blockchain-backed DDoS logging & simulation.</p>
      <div className="grid">
        <div className="card">
          <h3>Accounts</h3>
          <div className="stack">
            <Link className="btn" href="/register">Register</Link>
            <Link className="btn" href="/login">Login</Link>
          </div>
        </div>
        <div className="card">
          <h3>User</h3>
          <div className="stack">
            <Link className="btn" href="/dashboard">User Dashboard</Link>
            <Link className="btn" href="/appointment">Create Appointment</Link>
          </div>
        </div>
        <div className="card">
          <h3>Admin & Manager</h3>
          <div className="stack">
            <Link className="btn" href="/admin">Admin Dashboard</Link>
            <Link className="btn" href="/manager">Appointment Manager</Link>
            <Link className="btn btn-secondary" href="/admin/ddos-monitor">DDoS Monitor</Link>
          </div>
        </div>
      </div>
    </div>
  );
}