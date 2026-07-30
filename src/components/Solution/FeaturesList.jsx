import { FEATURES } from '../../data/content';

export default function FeaturesList() {
  return (
    <ul className="features-list">
      {FEATURES.map((f) => (
        <li key={f.title} className="feature-item">
          <span className="feature-check">✓</span>
          <div>
            <div className="feature-title">{f.title}</div>
            <div className="feature-desc">{f.desc}</div>
          </div>
        </li>
      ))}
    </ul>
  );
}
