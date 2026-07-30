import { useEffect, useRef } from 'react';
import { FEATURES } from '../../data/content';

function onEnterOnce(el, cb) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { cb(e.target); io.unobserve(e.target); } });
  }, { threshold: 0.2 });
  io.observe(el);
}

export default function Solution() {
  const rowRefs = useRef([]);

  useEffect(() => {
    rowRefs.current.forEach(row => {
      if (!row) return;
      onEnterOnce(row, t => t.classList.add('in'));
      row.addEventListener('mouseenter', () => {
        const name = row.querySelector('.s03-name');
        if (name) name.style.transform = 'translateX(18px)';
      });
      row.addEventListener('mouseleave', () => {
        const name = row.querySelector('.s03-name');
        if (name) name.style.transform = '';
      });
    });
  }, []);

  return (
    <section className="s03" id="solution">
      <div className="s03-eyebrow">
        <span>§ 03 / The Features</span>
        <span>Five capabilities. <b>One unified platform.</b></span>
      </div>

      {FEATURES.map((f, i) => (
        <div
          key={f.num}
          className={`s03-row${f.highlight ? ' highlight' : ''}`}
          ref={el => rowRefs.current[i] = el}
          data-dir={i % 2 === 0 ? '-1' : '1'}
        >
          <span className="s03-num">{f.num}</span>
          <span className="s03-name">{f.title}</span>
          <span className="s03-detail">{f.detail}</span>
        </div>
      ))}
    </section>
  );
}
