import { useEffect, useRef } from 'react';

const PROBLEM_STATS = [
  { num: '01', label: 'EV-to-Charger Ratio', where: 'India avg. vs global 1:20', bad: '1:135', good: '0 (us)' },
  { num: '02', label: 'Range Anxiety Rate', where: 'Among potential EV buyers', bad: '58%', good: '↓ 0%' },
  { num: '03', label: 'Dead Zones', where: 'Highways without chargers', bad: '~72%', good: '0 (us)' },
  { num: '04', label: 'Avg Wait Time', where: 'At existing stations, peak hrs', bad: '47 min', good: '<5 min' },
  { num: '05', label: 'Hidden Infra Cost', where: 'Paid by EV buyers indirectly', bad: '₹347B', good: '₹0' },
];

function onEnterOnce(el, cb, threshold = 0.15) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { cb(e.target); io.unobserve(e.target); } });
  }, { threshold });
  io.observe(el);
  return io;
}

export default function Problem() {
  const outerRef  = useRef(null);
  const pinRef    = useRef(null);
  const progRef   = useRef(null);
  const headRef   = useRef(null);

  useEffect(() => {
    const outer = outerRef.current;
    const prog  = progRef.current;
    const head  = headRef.current;
    const fillWords = head ? head.querySelectorAll('.fw') : [];
    const rows  = document.querySelectorAll('.stat-row');

    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

    const update = () => {
      if (!outer || !prog) return;
      const r = outer.getBoundingClientRect();
      const total = outer.offsetHeight - window.innerHeight;
      const p = clamp(-r.top / total, 0, 1);
      prog.style.width = `${p * 100}%`;

      // Word fill across [0, 0.65]
      fillWords.forEach((fw, i) => {
        const wStart = (i / fillWords.length) * 0.65;
        const wEnd   = ((i + 1) / fillWords.length) * 0.65;
        const wp = clamp((p - wStart) / (wEnd - wStart), 0, 1);
        fw.classList.toggle('off', wp <= 0.5);
        fw.style.opacity = (0.4 + wp * 0.6).toString();
      });

      // Row reveal across [0.65, 0.97]
      const tp = clamp((p - 0.65) / 0.32, 0, 1);
      const count = Math.floor(tp * rows.length + 0.0001);
      rows.forEach((row, j) => row.classList.toggle('in', j < count + (tp > 0 ? 1 : 0)));
    };

    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <div className="s01-outer" id="problem" ref={outerRef}>
      <div className="s01-pin" ref={pinRef}>
        <span className="doc-tab">§ 01 / The Infrastructure Crisis</span>

        <div className="s01-head">
          <h2 ref={headRef} aria-label="India's Range Anxiety Crisis.">
            <span className="fw off">India's</span>{' '}
            <span className="fw off">Range</span><br />
            <span className="fw off">Anxiety</span>{' '}
            <span className="fw off">Crisis.</span>
          </h2>
        </div>

        <p className="s01-note">
          Figures from EV industry reports and India's NITI Aayog (2024).
          The gap is real — and HoverCharge closes it.
        </p>

        <div className="stat-table">
          <div className="stat-grid">
            <div className="gh">#</div>
            <div className="gh">Metric</div>
            <div className="gh where">Where It Hurts</div>
            <div className="gh r">Current Reality</div>
            <div className="gh r lime">HoverCharge</div>

            {PROBLEM_STATS.map(s => (
              <div className="stat-row" key={s.num}>
                <span className="cell">{s.num}</span>
                <span className="cell name">{s.label}</span>
                <span className="cell where">{s.where}</span>
                <span className="cell bad">{s.bad}</span>
                <span className="cell good">{s.good}</span>
              </div>
            ))}

            <div className="stat-row stat-total">
              <span className="cell" />
              <span className="cell name">Overall Impact</span>
              <span className="cell where">For every EV buyer in India</span>
              <span className="cell bad">Severe Anxiety</span>
              <span className="cell good">Peace of Mind</span>
            </div>
          </div>
        </div>

        <div className="s01-progress" ref={progRef} />
      </div>
    </div>
  );
}
