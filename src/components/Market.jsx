import { useEffect, useRef } from 'react';
import { MARKET_STATS, COMPETITORS } from '../data/content';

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
    { threshold: 0.25 }
  );
  io.observe(el);
}

export default function Market() {
  const headRef = useRef(null);
  const proseRef = useRef(null);

  useEffect(() => {
    if (headRef.current) onEnterOnce(headRef.current, (t) => t.classList.add('in'));
    if (proseRef.current) onEnterOnce(proseRef.current, (t) => t.classList.add('in'));
  }, []);

  return (
    <section className="s02" id="market">
      <div className="s02-leadin">
        Tapping into a high-growth market — <b>45–50% CAGR in India EV charging.</b>
      </div>
      <h2 ref={headRef} aria-label="High Growth. Massive Market.">
        <span className="clipln">High Growth.</span>
        <span className="clipln">Massive Market.</span>
      </h2>

      <div className="s02-grid">
        <div className="s02-prose" ref={proseRef}>
          <p>
            India&apos;s EV adoption is accelerating, yet charging infrastructure lags behind.
            The global EV charging market is ~$60B, with India&apos;s urban serviceable market
            projected at <strong>$1.3B (~₹110B) by 2030</strong>.
          </p>
          <p>
            Our 2-year obtainable target (SOM) focuses on high-density metro corridors and
            intercity highways — starting with a <strong>₹10.2 Crore</strong> footprint across
            urban fleets and stranded/on-demand charging sessions.
          </p>

          <div className="comp-mini-list">
            {COMPETITORS.map((c) => (
              <div className="comp-mini-item" key={c.num}>
                <span className="comp-num">{c.num}</span>
                <div>
                  <strong>{c.name}</strong> <span className="comp-type">({c.type})</span>
                  <div className="comp-weak">{c.weakness}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="stat-wall" id="statWall">
          {MARKET_STATS.map((m) => (
            <div className={`sw-stat ${m.color}`} key={m.label}>
              <div className="lbl">{m.label}</div>
              <div className="num">{m.value}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
