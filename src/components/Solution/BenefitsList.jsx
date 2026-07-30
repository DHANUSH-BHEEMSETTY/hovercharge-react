import { BENEFITS } from '../../data/content';

export default function BenefitsList() {
  return (
    <div className="benefits-grid">
      {BENEFITS.map((b) => (
        <div key={b.type} className="benefit-card">
          <div className="benefit-type">{b.type}</div>
          <div className="benefit-desc">{b.desc}</div>
        </div>
      ))}
    </div>
  );
}
