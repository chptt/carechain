import Link from 'next/link';

export default function NavBar() {
  return (
    <nav className="nav">
      <Link href="/">Home</Link>
      <Link href="/register">Register</Link>
      <Link href="/login">Login</Link>
      <Link href="/dashboard">User</Link>
      <Link href="/manager">Manager</Link>
      <Link href="/admin">Admin</Link>
      <Link href="/admin/ddos-monitor">DDoS</Link>
    </nav>
  );
}