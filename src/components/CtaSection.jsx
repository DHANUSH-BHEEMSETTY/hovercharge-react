import { useEffect, useRef, useState } from 'react';

function onEnterOnce(el, cb) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { cb(e.target); io.unobserve(e.target); } });
  }, { threshold: 0.1 });
  io.observe(el);
}

export default function CtaSection() {
  const outerRef = useRef(null);
  const pinRef   = useRef(null);
  const hRef     = useRef(null);
  const statusRef = useRef(null);
  const litRef   = useRef(false);
  const [email, setEmail] = useState('');
  const [formStatus, setFormStatus] = useState('idle');

  const handleJoin = (e) => {
    e.preventDefault();
    if (!email) return;
    setFormStatus('loading');
    setTimeout(() => {
      setFormStatus('success');
      setEmail('');
    }, 1000);
  };

  useEffect(() => {
    const outer = outerRef.current;
    const pin   = pinRef.current;
    const h     = hRef.current;
    const status= statusRef.current;
    const ink   = [12, 13, 10], bone = [236, 234, 220];
    const onInk = [233, 231, 216], onBone = [21, 22, 15];
    const mix   = (a, b, t) => `rgb(${Math.round(a[0]+(b[0]-a[0])*t)},${Math.round(a[1]+(b[1]-a[1])*t)},${Math.round(a[2]+(b[2]-a[2])*t)})`;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

    const update = () => {
      if (!outer || !pin) return;
      const r = outer.getBoundingClientRect();
      const total = outer.offsetHeight - window.innerHeight;
      const p = clamp(-r.top / total, 0, 1);

      if (!litRef.current && r.top <= window.innerHeight * 0.4) {
        pin.classList.add('lit'); litRef.current = true;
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
            <span>Est. launch: Q1 2026 · Bengaluru First</span>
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
            onChange={e => setEmail(e.target.value)}
            disabled={formStatus !== 'idle'}
            required
          />
          <button type="submit" id="ctaJoinBtn" disabled={formStatus !== 'idle'}>
            {formStatus === 'loading' ? 'Joining...' : formStatus === 'success' ? 'Joined ✓' : 'Join Waitlist →'}
          </button>
        </form>
        <div className="fineprint" style={{ color: formStatus === 'success' ? 'var(--lime)' : 'var(--muted-lime)' }}>
          {formStatus === 'success' ? 'Thanks for subscribing! We will keep you updated.' : 'Be the first to experience charge-anywhere freedom in India.'}
        </div>

        <footer>
          <div className="foot-grid" id="footGrid">
            <div className="foot-col">
              <div className="foot-wordmark">HOVER<span className="dot">●</span>CHARGE</div>
              <div className="foot-fine">India's AI-powered EV charging platform. Built at VIT-AP University, Amaravati.</div>
            </div>
            <div className="foot-col">
              <div className="foot-cat">Platform</div>
              <ul>
                <li><a href="#solution">Features</a></li>
                <li><a href="#ai-tools">AI Tools</a></li>
                <li><a href="#roadmap">Roadmap</a></li>
              </ul>
            </div>
            <div className="foot-col">
              <div className="foot-cat">Company</div>
              <ul>
                <li><a href="#market">Market</a></li>
                <li><a href="#financials">Financials</a></li>
                <li><a href="#team">Team</a></li>
              </ul>
            </div>
            <div className="foot-col">
              <div className="foot-cat">Contact</div>
              <ul>
                <li><a href="mailto:dhanushbheemisetty0@gmail.com">dhanushbheemisetty0@gmail.com</a></li>
                <li>VIT-AP University, Amaravati</li>
                <li>© 2025 HoverCharge</li>
              </ul>
            </div>
          </div>
        </footer>
      </section>
    </>
  );
}
