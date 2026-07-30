import { useEffect, useRef } from 'react';
import { MARKET_STATS } from '../data/content';

function onEnterOnce(el, cb) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { cb(e.target); io.unobserve(e.target); } });
  }, { threshold: 0.25 });
  io.observe(el);
}

function countUp(el, target) {
  const dur = 1100;
  let start = null;
  const step = ts => {
    if (!start) start = ts;
    const p = Math.min(1, (ts - start) / dur);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = el.dataset.prefix + (target * eased).toFixed(parseInt(el.dataset.dec || '0')) + (el.dataset.suffix || '');
    if (p < 1) requestAnimationFrame(step);
    else el.textContent = el.dataset.prefix + target.toFixed(parseInt(el.dataset.dec || '0')) + (el.dataset.suffix || '');
  };
  requestAnimationFrame(step);
}

export default function Market() {
  const headRef  = useRef(null);
  const proseRef = useRef(null);
  const wallRef  = useRef(null);

  useEffect(() => {
    if (headRef.current)  onEnterOnce(headRef.current,  t => t.classList.add('in'));
    if (proseRef.current) onEnterOnce(proseRef.current, t => t.classList.add('in'));
    if (wallRef.current) {
      onEnterOnce(wallRef.current, () => {
        const nums = document.querySelectorAll('#statWall .num');
        nums.forEach((n, i) => setTimeout(() => countUp(n, parseFloat(n.dataset.count)), i * 200));
      });
    }
  }, []);

  return (
    <section className="s02" id="market">
      <div className="s02-leadin">Tapping into a high-growth market — <b>a multi-billion-dollar opportunity.</b></div>
      <h2 ref={headRef} aria-label="High Growth. Massive Market.">
        <span className="clipln">High Growth.</span>
        <span className="clipln">Massive Market.</span>
      </h2>

      <div className="s02-grid">
        <div className="s02-prose" ref={proseRef}>
          <p>
            India's EV market is on a hypergrowth trajectory, fuelled by government incentives, falling battery costs,
            and rising fuel prices. But the market's full potential remains locked behind a critical bottleneck:
            charging infrastructure. The TAM for EV charging in India alone is projected to reach{' '}
            <strong>₹320 billion by 2030</strong>.
          </p>
          <p>
            HoverCharge sits at the intersection of this gap: we don't just build chargers — we build the
            intelligent, on-demand ecosystem that makes EV ownership viable for every Indian. Our SAM targets
            urban metros where EV adoption is fastest and anxiety is highest.
          </p>
          <p>
            <strong>Competitors leave gaps. We fill them.</strong> Tata Power EZ focuses on fixed infrastructure,
            VoltUp only swaps batteries, and SparXcharge has no AI routing or mobile vans. We own the layer they all miss.
          </p>
        </div>

        <div className="stat-wall" id="statWall" ref={wallRef}>
          <div className="sw-stat lime">
            <div className="lbl">Total Addressable Market</div>
            <div className="num" data-count="320" data-dec="0" data-prefix="₹" data-suffix="B">₹0B</div>
          </div>
          <div className="sw-stat cyan">
            <div className="lbl">Serviceable Available Market</div>
            <div className="num" data-count="85" data-dec="0" data-prefix="₹" data-suffix="B">₹0B</div>
          </div>
          <div className="sw-stat signal">
            <div className="lbl">Serviceable Obtainable Market</div>
            <div className="num" data-count="12" data-dec="0" data-prefix="₹" data-suffix="B">₹0B</div>
          </div>
        </div>
      </div>
    </section>
  );
}
