import { ROADMAP_PHASES } from '../data/content';

export default function Roadmap() {
  return (
    <section className="s06" id="roadmap">
      <div className="s06-leadin">
        A clear path to market — <b>built phase by phase, city by city.</b>
      </div>
      <h2>The Roadmap.</h2>

      <div className="timeline">
        {ROADMAP_PHASES.map((p, i) => (
          <div className="tl-row" key={p.phase}>
            <div className="tl-num">{String(i + 1).padStart(2, '0')}</div>
            <div className="tl-body">
              <div className="tl-phase">{p.phase}</div>
              <div className="tl-title">{p.title}</div>
              <div className="tl-desc">{p.desc}</div>
              <div className="tl-funds">Funds Required: {p.funds}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
