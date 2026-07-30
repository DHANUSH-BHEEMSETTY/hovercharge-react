import { useEffect, useRef } from 'react';

export default function Hero() {
  const h1Ref = useRef(null);

  /* Per-character reveal — identical to NULL/BANK */
  useEffect(() => {
    const h1 = h1Ref.current;
    if (!h1 || h1.querySelector('.ch')) return; // guard: only inject once

    let charIndex = 0;
    h1.querySelectorAll('.word').forEach(w => {
      const txt = w.getAttribute('data-text');
      for (const c of txt) {
        const span = document.createElement('span');
        span.className = 'ch';
        span.textContent = c;
        span.style.transitionDelay = `${charIndex * 28}ms`;
        w.appendChild(span);
        charIndex++;
      }
    });

    const raf = requestAnimationFrame(() => setTimeout(() => h1.classList.add('lit'), 120));
    return () => cancelAnimationFrame(raf);
  }, []);

  /* Scroll-scrub letter-spacing */
  useEffect(() => {
    const h1 = h1Ref.current;
    const hero = document.getElementById('hero');
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

    const onScroll = () => {
      if (!h1 || !hero) return;
      const hp = clamp(-hero.getBoundingClientRect().top / window.innerHeight, 0, 1);
      h1.style.letterSpacing = `${-0.045 + hp * 0.10}em`;
      h1.style.transform = `translateY(${hp * -8}%)`;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <section className="hero" id="hero">
      <div className="hero-frame" aria-hidden="true" />

      <div className="hero-meta">
        <div className="m">EST. 2025 / BENGALURU, INDIA / AI-FIRST</div>
        <div className="m right">
          <span className="live-chip"><span className="pulse" />AI-Powered · Live</span><br />
          DOC.001 — AN EV INFRASTRUCTURE MANIFESTO<br />
          FILED PUBLICLY · VERSION 1.0
        </div>
      </div>

      <h1
        className="hero-h1"
        ref={h1Ref}
        aria-label="Range Anxiety. Solved."
      >
        <span className="ln">
          <span className="word" data-text="Range" />
          {' '}
          <span className="word" data-text="Anxiety." />
        </span>
        <span className="ln">
          <span className="word accent" data-text="Solved." />
        </span>
      </h1>

      <div className="hero-lower">
        <p className="hero-intro">
          HoverCharge is an AI-powered platform combining real-time station discovery,
          on-demand mobile charging, and smart routing to make EV ownership seamless.
          We're bridging India's critical infrastructure gap —&nbsp;<mark>eliminating range anxiety for good.</mark>
        </p>

        <div className="hero-table">
          <div className="row">
            <span>EVs per charger in India</span>
            <span className="v struck">1:135</span>
          </div>
          <div className="row">
            <span>Global recommended ratio</span>
            <span className="v lime">1:20</span>
          </div>
          <div className="row">
            <span>Buyers deterred by range anxiety</span>
            <span className="v struck">58%</span>
          </div>
          <div className="row">
            <span>HoverCharge reduces that to</span>
            <span className="v lime">0%</span>
          </div>
        </div>
      </div>
    </section>
  );
}
