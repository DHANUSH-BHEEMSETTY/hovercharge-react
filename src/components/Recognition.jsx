import { RECOGNITION } from '../data/content';

export default function Recognition({ onLaunchApp }) {
  return (
    <section className="s-award" id="recognition">
      <div className="s-award-inner">
        <div className="s-award-left">
          <span className="award-pill">🏆 {RECOGNITION.badge}</span>
          <h2>
            Validated.<br />
            <span className="accent">Awarded #1.</span>
          </h2>
          <p className="award-dignitary">{RECOGNITION.dignitary}</p>
          <p className="award-org">{RECOGNITION.organizer}</p>
          <p className="award-desc">{RECOGNITION.summary}</p>

          <div className="award-actions">
            <a
              href={RECOGNITION.certificateUrl}
              target="_blank"
              rel="noreferrer"
              className="hero-btn-primary"
            >
              View Official Award Letter ↗
            </a>
            <button
              type="button"
              className="hero-btn-secondary"
              onClick={() => onLaunchApp('dispatch')}
            >
              Test Live Prototype →
            </button>
          </div>
        </div>

        <div className="s-award-right">
          {RECOGNITION.highlights.map((h) => (
            <div className="award-stat-card" key={h.label}>
              <div className="award-stat-label">{h.label}</div>
              <div className="award-stat-val">{h.value}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
