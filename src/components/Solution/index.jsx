import { useEffect, useRef, useState } from 'react';
import { FEATURES } from '../../data/content';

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
    { threshold: 0.2 }
  );
  io.observe(el);
}

export default function Solution({ onLaunchApp }) {
  const rowRefs = useRef([]);
  const [openIdx, setOpenIdx] = useState(0);

  useEffect(() => {
    rowRefs.current.forEach((row) => {
      if (!row) return;
      onEnterOnce(row, (t) => t.classList.add('in'));
    });
  }, []);

  return (
    <section className="s03" id="solution">
      <div className="s03-eyebrow">
        <span>§ 03 / How HoverCharge Works (Click any row)</span>
        <span>On-demand vans + <b>station-aware AI routing.</b></span>
      </div>

      {FEATURES.map((f, i) => {
        const isOpen = openIdx === i;
        return (
          <div
            key={f.num}
            className={`s03-row${f.highlight ? ' highlight' : ''}${isOpen ? ' expanded' : ''}`}
            ref={(el) => (rowRefs.current[i] = el)}
            data-dir={i % 2 === 0 ? '-1' : '1'}
            onClick={() => setOpenIdx(isOpen ? -1 : i)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setOpenIdx(isOpen ? -1 : i);
              }
            }}
          >
            <div className="s03-row-top">
              <span className="s03-num">{f.num}</span>
              <span className="s03-name">{f.title}</span>
              <span className="s03-detail">{f.detail} {isOpen ? '−' : '+'}</span>
            </div>
            {isOpen && (
              <div className="s03-desc-panel">
                <p>{f.desc}</p>
                <button
                  type="button"
                  className="s03-try-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onLaunchApp(i === 1 || i === 2 ? 'planner' : 'dispatch');
                  }}
                >
                  Try in Working App →
                </button>
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
}
