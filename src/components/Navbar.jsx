import { useState, useEffect, useRef } from 'react';
import { NAV_LINKS } from '../data/content';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState('');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
      const ids = NAV_LINKS.map(l => l.href.replace('#', ''));
      for (const id of [...ids].reverse()) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 100) { setActiveId(id); break; }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      {/* Ticker */}
      <div className="ticker" aria-hidden="true">
        <div className="ticker-rail">
          {Array(3).fill(null).map((_, i) => (
            <span key={i}>
              ● AI-POWERED EV CHARGING —&nbsp;<b>ELIMINATING RANGE ANXIETY</b>&nbsp;— ON-DEMAND MOBILE VANS — REAL-TIME STATION DATA — AI ROUTING — BENGALURU PILOT — SMART EV ECOSYSTEM — IOT MONITORING — ₹1.75M PROJECTED REVENUE — &nbsp;
            </span>
          ))}
        </div>
      </div>

      {/* Nav */}
      <nav className="navbar">
        <div className="navbar-inner">
          <div className="wordmark">HOVER<span className="dot">●</span>CHARGE</div>

          <div className="nav-links">
            {NAV_LINKS.map(l => (
              <a
                key={l.href}
                href={l.href}
                className={`nav-link${activeId === l.href.replace('#', '') ? ' active' : ''}`}
              >
                {l.label}
              </a>
            ))}
          </div>

          <a href="#contact" className="nav-cta">Get in Touch →</a>

          <button
            className="hamburger"
            onClick={() => setMenuOpen(o => !o)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {menuOpen
                ? <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>
                : <><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></>
              }
            </svg>
          </button>
        </div>

        <div className={`mobile-menu${menuOpen ? ' open' : ''}`}>
          {NAV_LINKS.map(l => (
            <a key={l.href} href={l.href} className="mobile-nav-link" onClick={() => setMenuOpen(false)}>
              {l.label}
            </a>
          ))}
          <a href="#contact" className="mobile-nav-link" style={{ color: 'var(--lime)', fontWeight: 700 }} onClick={() => setMenuOpen(false)}>
            Get in Touch →
          </a>
        </div>
      </nav>
    </>
  );
}
