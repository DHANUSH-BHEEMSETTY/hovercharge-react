import { useIntersectionObserver } from '../hooks/useIntersectionObserver';
import { TEAM_MEMBERS } from '../data/content';

function initials(name) {
  return name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);
}

export default function Team() {
  const [ref, visible] = useIntersectionObserver();

  return (
    <section
      id="team"
      ref={ref}
      className={`section-gap fade-section${visible ? ' visible' : ''}`}
      style={{ background: 'var(--slate-100)', borderRadius: 'var(--radius-xl)' }}
    >
      <div className="container">
        <div className="section-heading">
          <h2>The Founding Team</h2>
          <p>
            A passionate team of students from VIT-AP University with a complementary skill
            set in data, AI, and computer science, driven to solve real-world sustainability
            challenges.
          </p>
        </div>

        <div className="team-grid">
          {TEAM_MEMBERS.map((m) => (
            <div key={m.name} className="team-card">
              <div className="team-avatar">{initials(m.name)}</div>
              <div className="team-name">{m.name}</div>
              <div className="team-role">{m.role}</div>
              <div className="team-degree">{m.degree}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
