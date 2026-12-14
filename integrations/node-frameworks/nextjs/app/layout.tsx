import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import 'wakuframe/css';
import 'wakuframe/themes/mint.css';
import { WakuframeInit } from '../components/WakuframeInit';

export const metadata: Metadata = {
  title: 'Next.js App — Wakuframe',
  description: 'Neo-brutalist admin workspace powered by Wakuframe.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-wk-theme="mint">
      <body>
        <WakuframeInit />
        <div className="wk-shell">
          <aside className="wk-sidebar" id="wk-sidebar" aria-label="Primary navigation">
            <div className="wk-sidebar-brand">
              <a href="/" className="wk-brand-link">
                <span className="wk-brand-mark" data-wk-brand-short>WK</span>
                <span className="wk-brand-text">
                  <strong className="wk-brand-name" data-wk-brand>Wakuframe</strong>
                  <span className="wk-brand-version">v<span data-wk-version>0.2.0</span></span>
                </span>
              </a>
              <button type="button" className="wk-sidebar-close" data-wk-sidebar-close aria-label="Close navigation">
                <svg className="wk-icon" aria-hidden="true"><use href="#wk-icon-x" /></svg>
              </button>
            </div>
            <nav className="wk-sidebar-nav" aria-label="Sidebar navigation">
              <div className="wk-nav-group">
                <span className="wk-nav-label">Workspace</span>
                <ul className="wk-nav-list">
                  <li>
                    <a href="/" className="wk-nav-link wk-nav-link--active" aria-current="page">
                      <svg className="wk-icon" aria-hidden="true"><use href="#wk-icon-dashboard" /></svg>
                      <span className="wk-nav-text">Dashboard</span>
                    </a>
                  </li>
                </ul>
              </div>
            </nav>
          </aside>

          <div className="wk-sidebar-backdrop" data-wk-sidebar-backdrop aria-hidden="true" />

          <div className="wk-main">
            <header className="wk-topbar">
              <div className="wk-topbar-left">
                <button
                  type="button"
                  className="wk-topbar-menu-btn"
                  data-wk-sidebar-toggle
                  aria-controls="wk-sidebar"
                  aria-expanded="false"
                  aria-label="Open navigation"
                >
                  <svg className="wk-icon" aria-hidden="true"><use href="#wk-icon-menu" /></svg>
                </button>
                <button
                  type="button"
                  className="wk-topbar-collapse-btn"
                  data-wk-sidebar-collapse
                  aria-controls="wk-sidebar"
                  aria-expanded="true"
                  aria-label="Toggle sidebar"
                >
                  <svg className="wk-icon" aria-hidden="true"><use href="#wk-icon-chevron-left" /></svg>
                </button>
              </div>
            </header>

            <main className="wk-content">{children}</main>

            <footer className="wk-footer">
              <div className="wk-footer-inner">
                <p className="wk-mb-0">&copy; <span data-wk-year>2026</span> <strong data-wk-brand>Wakuframe</strong></p>
                <p className="wk-font-mono wk-text-xs wk-mb-0">v<span data-wk-version>0.2.0</span></p>
              </div>
            </footer>
          </div>
        </div>
      </body>
    </html>
  );
}
