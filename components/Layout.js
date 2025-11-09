import NavBar from './NavBar';

export default function Layout({ children }) {
  return (
    <>
      <header className="site-header">
        <div className="site-header-inner">
          <div className="brand">CareChain HMS</div>
          <NavBar />
        </div>
      </header>
      <main className="page">
        <div className="card">
          {children}
        </div>
      </main>
    </>
  );
}