import { useState, useEffect } from 'react';
import { Menu, X, Zap, ArrowRight, ArrowLeft } from 'lucide-react';
import { NAV_LINKS } from '../data/content';

export default function Navbar({ mode, onSwitchMode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`hc-nav${scrolled ? ' scrolled' : ''}`}>
      <div className="hc-nav-inner">
        <button
          type="button"
          className="hc-brand"
          onClick={() => {
            onSwitchMode('landing');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <span className="hc-brand-icon">
            <Zap size={15} strokeWidth={2.5} />
          </span>
          <span>
            Hover<strong>Charge</strong>
          </span>
        </button>

        {mode === 'landing' ? (
          <nav className="hc-nav-links" aria-label="Primary">
            {NAV_LINKS.map((l) => (
              <a key={l.href} href={l.href} className="hc-nav-link">
                {l.label}
              </a>
            ))}
          </nav>
        ) : (
          <div className="hc-nav-mode-pill">
            INTERACTIVE PROTOTYPE · IN DEVELOPMENT
          </div>
        )}

        <div className="hc-nav-actions">
          {mode === 'landing' ? (
            <button
              type="button"
              className="hc-btn-primary hc-btn-sm"
              onClick={() => onSwitchMode('app')}
            >
              Launch Prototype <ArrowRight size={15} />
            </button>
          ) : (
            <button
              type="button"
              className="hc-btn-ghost hc-btn-sm"
              onClick={() => onSwitchMode('landing')}
            >
              <ArrowLeft size={15} /> Back to Overview
            </button>
          )}

          <button
            type="button"
            className="hc-hamburger"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="hc-mobile-drawer">
          {mode === 'landing' &&
            NAV_LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="hc-mobile-link"
                onClick={() => setMenuOpen(false)}
              >
                {l.label}
              </a>
            ))}
          <button
            type="button"
            className="hc-btn-primary"
            style={{ width: '100%', marginTop: '0.5rem' }}
            onClick={() => {
              setMenuOpen(false);
              onSwitchMode(mode === 'landing' ? 'app' : 'landing');
            }}
          >
            {mode === 'landing' ? 'Launch Prototype →' : '← Back to Overview'}
          </button>
        </div>
      )}
    </header>
  );
}
