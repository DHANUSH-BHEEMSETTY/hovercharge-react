import { useEffect, useRef, useState } from 'react';
import { CONTACT_INFO } from '../data/content';

function onEnterOnce(el, cb) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          cb(e.target);
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.1 }
  );
  io.observe(el);
}

export default function CtaSection({ onLaunchApp }) {
  const outerRef = useRef(null);
  const pinRef = useRef(null);
  const hRef = useRef(null);
  const statusRef = useRef(null);
  const litRef = useRef(false);
  const [email, setEmail] = useState('');
  const [waitlist, setWaitlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('hc_waitlist') || '[]');
    } catch {
      return [];
    }
  });
  const [joined, setJoined] = useState(false);

  const handleJoin = (e) => {
    e.preventDefault();
    const cleaned = email.trim().toLowerCase();
    if (!cleaned) return;
    const next = waitlist.includes(cleaned) ? waitlist : [...waitlist, cleaned];
    setWaitlist(next);
    try {
      localStorage.setItem('hc_waitlist', JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
    setJoined(true);
    setEmail('');
  };

  useEffect(() => {
    const outer = outerRef.current;
    const pin = pinRef.current;
    const h = hRef.current;
    const status = statusRef.current;
    const ink = [12, 13, 10];
    const bone = [236, 234, 220];
    const onInk = [233, 231, 216];
    const onBone = [21, 22, 15];
    const mix = (a, b, t) =>
      `rgb(${Math.round(a[0] + (b[0] - a[0]) * t)},${Math.round(a[1] + (b[1] - a[1]) * t)},${Math.round(a[2] + (b[2] - a[2]) * t)})`;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

    const update = () => {
      if (!outer || !pin) return;
      const r = outer.getBoundingClientRect();
      const total = outer.offsetHeight - window.innerHeight;
      if (total <= 0) return;
      const p = clamp(-r.top / total, 0, 1);

      if (!litRef.current && r.top <= window.innerHeight * 0.4) {
        pin.classList.add('lit');
        litRef.current = true;
      }
      const ip = clamp((p - 0.25) / 0.5, 0, 1);
      pin.style.background = mix(bone, ink, ip);
      if (h) h.style.color = mix(onBone, onInk, ip);
      if (status) status.style.color = mix(onBone, onInk, ip);
    };

    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  useEffect(() => {
    const footCols = document.querySelectorAll('#footGrid .foot-col');
    const grid = document.getElementById('footGrid');
    if (grid) {
      onEnterOnce(grid, () => {
        footCols.forEach((c, i) => setTimeout(() => c.classList.add('in'), i * 120));
      });
    }
  }, []);

  return (
    <>
      <div className="s-cta-outer" id="signup" ref={outerRef}>
        <div className="s-cta-pin" ref={pinRef}>
          <div className="s-cta-status" ref={statusRef}>
            <span>§ 08 / Join HoverCharge</span>
            <span>Working Prototype · Bengaluru Pilot Waitlist</span>
          </div>
          <h2 className="s-cta-h" ref={hRef}>
            Stop Worrying<br />About <span className="accent">Range.</span>
          </h2>
        </div>
      </div>

      <section className="s-cta-after">
        <form className="cta-form" onSubmit={handleJoin}>
          <input
            type="email"
            placeholder="your@email.com"
            aria-label="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={joined}
            required
          />
          <button type="submit" id="ctaJoinBtn" disabled={joined}>
            {joined ? 'On Waitlist ✓' : 'Join Pilot Waitlist →'}
          </button>
        </form>
        <div className="fineprint" style={{ color: joined ? 'var(--lime)' : 'var(--muted-lime)' }}>
          {joined
            ? `Saved locally for pilot updates (${waitlist.length} registered in this browser).`
            : 'Or jump straight into the interactive prototype app right now.'}
        </div>

        <div style={{ marginTop: '1.5rem' }}>
          <button type="button" className="hero-btn-primary" onClick={() => onLaunchApp('dispatch')}>
            Launch Working Prototype App →
          </button>
        </div>

        <footer>
          <div className="foot-grid" id="footGrid">
            <div className="foot-col">
              <div className="foot-wordmark">HOVER<span className="dot">●</span>CHARGE</div>
              <div className="foot-fine">
                On-demand mobile EV charging &amp; station-aware AI route planner. 1st Place Winner at VLaunch Pad 2025 (VIT-AP).
              </div>
            </div>
            <div className="foot-col">
              <div className="foot-cat">Prototype App</div>
              <ul>
                <li><button type="button" className="foot-link-btn" onClick={() => onLaunchApp('dispatch')}>Van Dispatch</button></li>
                <li><button type="button" className="foot-link-btn" onClick={() => onLaunchApp('planner')}>Route Planner</button></li>
                <li><button type="button" className="foot-link-btn" onClick={() => onLaunchApp('assistant')}>AI Assistant</button></li>
              </ul>
            </div>
            <div className="foot-col">
              <div className="foot-cat">Venture</div>
              <ul>
                <li><a href="#recognition">VLaunch Pad 2025</a></li>
                <li><a href="#market">Market &amp; Competitors</a></li>
                <li><a href="#financials">Unit Economics</a></li>
              </ul>
            </div>
            <div className="foot-col">
              <div className="foot-cat">Founder</div>
              <ul>
                <li><a href={`mailto:${CONTACT_INFO.email}`}>{CONTACT_INFO.email}</a></li>
                <li><a href={CONTACT_INFO.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a></li>
                <li><a href={CONTACT_INFO.github} target="_blank" rel="noreferrer">GitHub ↗</a></li>
              </ul>
            </div>
          </div>
        </footer>
      </section>
    </>
  );
}
