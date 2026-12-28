import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand">
            <svg viewBox="0 0 36 36" width="30" height="30" aria-hidden="true">
              <rect width="36" height="36" rx="7" fill="#0d0f12" stroke="#eab308" strokeWidth="1.8" />
              <circle cx="5.5" cy="5.5" r="1.1" fill="#64748b" />
              <circle cx="30.5" cy="5.5" r="1.1" fill="#64748b" />
              <circle cx="5.5" cy="30.5" r="1.1" fill="#64748b" />
              <circle cx="30.5" cy="30.5" r="1.1" fill="#64748b" />
              <path
                d="M8 27V13.5L18 8L28 13.5V16H13.5V27H8Z"
                fill="#facc15"
              />
              <path d="M22 16V22H19L23.5 27L28 22H25V16H22Z" fill="#94a3b8" />
              <rect x="7" y="26.5" width="22" height="3" rx="1" fill="#eab308" />
            </svg>
            <span>Megamachines Index</span>
          </Link>
          <nav className="nav-links" aria-label="Primary navigation">
            <NavLink to="/" end>Atlas</NavLink>
            <NavLink to="/machines/">Machines</NavLink>
            <NavLink to="/lists/">Top 10 Lists</NavLink>
            <NavLink to="/compare/">Compare</NavLink>
            <NavLink to="/about/">About</NavLink>
          </nav>
        </div>
      </header>
      <main className="main-content">{children}</main>
      <footer className="site-footer">
        <div className="container footer-inner">
          <p className="muted">
            Megamachines Index &middot; Open-data atlas of 100 record-breaking machines &middot; Part of the{' '}
            <a href="https://mainindex.fun">mainindex.fun</a> network
          </p>
          <div className="footer-links">
            <Link to="/machines/">Machines</Link>
            <Link to="/lists/">Lists</Link>
            <Link to="/compare/">Compare</Link>
            <Link to="/about/">About</Link>
            <Link to="/contact/">Contact</Link>
            <Link to="/privacy/">Privacy</Link>
            <Link to="/terms/">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
