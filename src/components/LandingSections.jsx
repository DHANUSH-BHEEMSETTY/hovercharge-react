import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import emailjs from '@emailjs/browser';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Filler,
  Tooltip,
  Legend,
  BarController,
  LineController,
} from 'chart.js';
import { Chart } from 'react-chartjs-2';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ExternalLink,
  Globe,
  Layers,
  Mail,
  MapPin,
  Navigation,
  Phone,
  Smartphone,
  Zap,
} from 'lucide-react';
import {
  PROBLEM_POINTS,
  ECOSYSTEM_PILLARS,
  RECOGNITION,
  ECONOMICS_KPIS,
  FINANCIAL_CHART_DATA,
  FOUNDER,
  EMAILJS_CONFIG,
  PROTOTYPE_NOTICE,
} from '../data/content';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Filler,
  Tooltip,
  Legend,
  BarController,
  LineController
);

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: { mode: 'index', intersect: false },
  plugins: {
    legend: {
      position: 'bottom',
      labels: {
        padding: 14,
        font: { size: 11, family: 'JetBrains Mono, monospace' },
        color: '#4B5563',
      },
    },
    tooltip: {
      backgroundColor: '#141619',
      titleColor: '#F5F4EF',
      bodyColor: '#F5F4EF',
      borderColor: '#C8F34B',
      borderWidth: 1,
      callbacks: { label: (ctx) => ` ${ctx.dataset.label}: ₹${ctx.raw.toLocaleString('en-IN')}` },
    },
  },
  scales: {
    y: {
      grid: { color: 'rgba(20, 22, 25, 0.08)' },
      ticks: { callback: (v) => `₹${(v / 1000).toFixed(0)}K`, color: '#4B5563' },
    },
    x: {
      grid: { display: false },
      ticks: { color: '#4B5563' },
    },
  },
};

export default function LandingSections({ onLaunchApp }) {
  const [demoTab, setDemoTab] = useState('van');
  const [waitlistEmail, setWaitlistEmail] = useState('');
  const [waitlistDone, setWaitlistDone] = useState(false);

  const formRef = useRef(null);
  const [contactStatus, setContactStatus] = useState({ msg: '', type: '' });
  const [sending, setSending] = useState(false);

  const handleWaitlist = (e) => {
    e.preventDefault();
    if (!waitlistEmail.trim()) return;
    try {
      const list = JSON.parse(localStorage.getItem('hc_waitlist') || '[]');
      if (!list.includes(waitlistEmail.trim().toLowerCase())) {
        list.push(waitlistEmail.trim().toLowerCase());
        localStorage.setItem('hc_waitlist', JSON.stringify(list));
      }
    } catch {
      // ignore
    }
    setWaitlistDone(true);
    setWaitlistEmail('');
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    const form = formRef.current;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    setSending(true);
    setContactStatus({ msg: '', type: '' });
    const data = new FormData(form);

    try {
      if (EMAILJS_CONFIG.serviceId && EMAILJS_CONFIG.templateId && EMAILJS_CONFIG.publicKey) {
        await emailjs.sendForm(EMAILJS_CONFIG.serviceId, EMAILJS_CONFIG.templateId, form, EMAILJS_CONFIG.publicKey);
        setContactStatus({ msg: '✓ Message sent! Dhanush will reply shortly.', type: 'success' });
        form.reset();
      } else {
        const subject = `[HoverCharge] ${data.get('subject')}`;
        const body = `From: ${data.get('user_name')} (${data.get('user_email')})\n\n${data.get('message')}`;
        window.location.href = `mailto:${FOUNDER.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        setContactStatus({ msg: `✓ Opening email client to send to ${FOUNDER.email}.`, type: 'success' });
        form.reset();
      }
    } catch {
      setContactStatus({ msg: `Please email directly at ${FOUNDER.email}.`, type: 'error' });
    } finally {
      setSending(false);
    }
  };

  const pillarIcons = {
    landing: <Layers size={20} />,
    mobile: <Smartphone size={20} />,
    web: <Globe size={20} />,
  };

  return (
    <>
      {/* ─── 1. THE PROBLEM ────────────────────────────────── */}
      <section className="hc-section" id="problem">
        <div className="hc-container">
          <motion.div
            className="hc-sec-head"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
          >
            <span className="hc-kicker">THE BOTTLENECK</span>
            <h2>Why EV Drivers Still Hesitate on Long Trips in India</h2>
            <p>
              Charging stations are sparse, slow, and frequently offline. Fixed infrastructure cannot
              reach a stranded EV — creating a massive reliability gap.
            </p>
          </motion.div>

          <div className="hc-3col">
            {PROBLEM_POINTS.map((p, idx) => (
              <motion.div
                key={p.num}
                className="hc-card"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: idx * 0.08 }}
              >
                <div className="hc-card-top">
                  <span className="hc-mono-tag">{p.num}</span>
                  <span className="hc-bad-pill">{p.bad}</span>
                </div>
                <h3>{p.title}</h3>
                <p>{p.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 2. WHAT WE'RE BUILDING (3 PILLARS) ────────────── */}
      <section className="hc-section hc-section-alt" id="ecosystem">
        <div className="hc-container">
          <motion.div
            className="hc-sec-head"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
          >
            <span className="hc-kicker">WHAT WE ARE BUILDING</span>
            <h2>Three Integrated Products. One EV Ecosystem.</h2>
            <p>{PROTOTYPE_NOTICE}</p>
          </motion.div>

          <div className="hc-3col">
            {ECOSYSTEM_PILLARS.map((item, idx) => (
              <motion.div
                key={item.id}
                className="hc-card hc-pillar-card"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: idx * 0.08 }}
              >
                <div className="hc-pillar-icon">{pillarIcons[item.id]}</div>
                <div className="hc-mono-tag">{item.tag}</div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
                <ul className="hc-check-list">
                  {item.highlights.map((h) => (
                    <li key={h}>
                      <CheckCircle2 size={14} /> <span>{h}</span>
                    </li>
                  ))}
                </ul>
                {item.id !== 'landing' && (
                  <button
                    type="button"
                    className="hc-inline-cta"
                    onClick={() => onLaunchApp(item.id === 'mobile' ? 'dispatch' : 'planner')}
                  >
                    Try {item.id === 'mobile' ? 'Van Dispatch Prototype' : 'Route Planner Prototype'}{' '}
                    <ArrowRight size={14} />
                  </button>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 3. INTERACTIVE PRODUCT PREVIEW ────────────────── */}
      <section className="hc-section" id="interactive-demo">
        <div className="hc-container">
          <div className="hc-demo-box">
            <div className="hc-demo-left">
              <span className="hc-kicker">INTERACTIVE PROTOTYPE</span>
              <h2>Test the Live Dispatch &amp; Route Engine</h2>
              <p>
                Mobile App &amp; Fleet Operations are currently in active development. Switch between
                our two core workflows below, or launch the interactive prototype with live
                geolocation, station status toggles, and AI Copilot.
              </p>

              <div className="hc-demo-tabs">
                <button
                  type="button"
                  className={demoTab === 'van' ? 'active' : ''}
                  onClick={() => setDemoTab('van')}
                >
                  <Zap size={15} /> On-Demand Van Dispatch
                </button>
                <button
                  type="button"
                  className={demoTab === 'route' ? 'active' : ''}
                  onClick={() => setDemoTab('route')}
                >
                  <Navigation size={15} /> Station-Aware Route Planner
                </button>
              </div>

              <button
                type="button"
                className="hc-btn-primary"
                onClick={() => onLaunchApp(demoTab === 'van' ? 'dispatch' : 'planner')}
              >
                Open Interactive Prototype <ArrowRight size={16} />
              </button>
            </div>

            <div className="hc-demo-right">
              {demoTab === 'van' ? (
                <div className="hc-sim-card">
                  <div className="hc-sim-head">
                    <span>PROTOTYPE DISPATCH FLOW</span>
                    <span className="hc-sim-badge lime">UNIT HC-VAN-04</span>
                  </div>
                  <div className="hc-sim-steps">
                    <div className="hc-sim-step done">1. GPS Pin Detected: Your Current Location / Search</div>
                    <div className="hc-sim-step done">2. Vehicle: Tata Nexon EV (14% → 80% · 26.7 kWh)</div>
                    <div className="hc-sim-step active">3. Van En Route: 50 kW DC Unit · &lt;15 min Target ETA</div>
                    <div className="hc-sim-step">4. Transparent Pricing: ₹22/kWh + ₹149 Dispatch (₹0 w/ Pass)</div>
                  </div>
                </div>
              ) : (
                <div className="hc-sim-card">
                  <div className="hc-sim-head">
                    <span>DYNAMIC ROUTE REROUTING</span>
                    <span className="hc-sim-badge amber">HIGHWAY CORRIDOR</span>
                  </div>
                  <div className="hc-sim-steps">
                    <div className="hc-sim-step done">1. Origin: 32% Battery (~104 km estimated range)</div>
                    <div className="hc-sim-step warn">2. Alert: Primary Charger OFFLINE — automatically bypassed</div>
                    <div className="hc-sim-step active">3. Rerouted: Alternate 50 kW Fast Hub (0 min wait)</div>
                    <div className="hc-sim-step">4. Fallback: Mobile Van Rendezvous if all hubs are busy</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ─── 4. VLAUNCH PAD 2025 RECOGNITION ───────────────── */}
      <section className="hc-section hc-section-alt" id="awards">
        <div className="hc-container">
          <motion.div
            className="hc-award-banner"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
          >
            <div className="hc-award-content">
              <div className="hc-award-pill">
                <Award size={14} /> {RECOGNITION.badge}
              </div>
              <h2>{RECOGNITION.title}</h2>
              <div className="hc-award-org">{RECOGNITION.organizer}</div>
              <p>{RECOGNITION.summary}</p>
              <a
                href={RECOGNITION.certificateUrl}
                target="_blank"
                rel="noreferrer"
                className="hc-btn-amber"
              >
                View Official Award Letter <ExternalLink size={15} />
              </a>
            </div>

            <div className="hc-award-stats">
              {RECOGNITION.stats.map((s) => (
                <div className="hc-award-stat" key={s.label}>
                  <span>{s.label}</span>
                  <strong>{s.value}</strong>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── 5. UNIT ECONOMICS ─────────────────────────────── */}
      <section className="hc-section" id="economics">
        <div className="hc-container">
          <div className="hc-sec-head">
            <span className="hc-kicker">BUSINESS MODEL</span>
            <h2>Transparent Unit Economics</h2>
            <p>
              Realistic per-kWh + dispatch pricing built for commercial sustainability — no
              unprofitable &ldquo;unlimited&rdquo; gimmicks.{' '}
              <strong>
                Note: All financial numbers and projections below are statistical estimates only (for
                prototype modeling, not audited actuals).
              </strong>
            </p>
          </div>

          <div className="hc-econ-grid">
            <div className="hc-card hc-chart-card">
              <h3>Year 1 Projected Revenue vs. Net Profit (₹)</h3>
              <div className="hc-chart-wrap">
                <Chart type="bar" data={FINANCIAL_CHART_DATA} options={chartOptions} />
              </div>
              <small style={{ color: 'var(--muted)', fontFamily: 'var(--mono)', fontSize: '0.72rem' }}>
                * Statistical estimates for prototype modeling only — not audited actuals.
              </small>
            </div>

            <div className="hc-econ-kpis">
              {ECONOMICS_KPIS.map((k) => (
                <div className="hc-card hc-kpi-box" key={k.label}>
                  <span className="hc-mono-tag">{k.label}</span>
                  <strong>{k.value}</strong>
                  <small>{k.sub}</small>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── 6. SOLE FOUNDER & CONTACT ─────────────────────── */}
      <section className="hc-section hc-section-alt" id="founder">
        <div className="hc-container hc-founder-grid">
          <div className="hc-card hc-founder-card">
            <span className="hc-kicker">SOLE FOUNDER</span>
            <h2>{FOUNDER.name}</h2>
            <div className="hc-founder-role">{FOUNDER.role}</div>
            <div className="hc-founder-edu">{FOUNDER.education}</div>
            <p className="hc-founder-bio">{FOUNDER.bio}</p>

            <ul className="hc-check-list">
              {FOUNDER.credentials.map((c) => (
                <li key={c}>
                  <CheckCircle2 size={14} /> <span>{c}</span>
                </li>
              ))}
            </ul>

            <div className="hc-founder-links">
              <a href={FOUNDER.portfolio} target="_blank" rel="noreferrer">Portfolio ↗</a>
              <a href={FOUNDER.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
              <a href={FOUNDER.github} target="_blank" rel="noreferrer">GitHub ↗</a>
              <a href={FOUNDER.awsUrl} target="_blank" rel="noreferrer">AWS Cert ↗</a>
              <a href={FOUNDER.awardUrl} target="_blank" rel="noreferrer">VLaunch Award ↗</a>
            </div>
          </div>

          <div className="hc-card hc-contact-card" id="contact">
            <span className="hc-kicker">GET IN TOUCH</span>
            <h3>Pilot Partnerships, Hiring &amp; Feedback</h3>
            <form ref={formRef} onSubmit={handleContactSubmit} className="hc-form">
              <input name="user_name" type="text" placeholder="Your Name" required />
              <input name="user_email" type="email" placeholder="Email Address" required />
              <input name="subject" type="text" placeholder="Subject (Pilot, Role, Feedback…)" required />
              <textarea name="message" rows={3} placeholder="Your message…" required />
              <button type="submit" className="hc-btn-primary" disabled={sending}>
                {sending ? 'Sending…' : 'Send Message'} <ArrowRight size={15} />
              </button>
              {contactStatus.msg && (
                <p className={`hc-form-msg ${contactStatus.type}`}>{contactStatus.msg}</p>
              )}
            </form>

            <div className="hc-contact-meta">
              <span><Mail size={14} /> {FOUNDER.email}</span>
              <span><Phone size={14} /> {FOUNDER.phone}</span>
              <span><MapPin size={14} /> VIT-AP University, Amaravati</span>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 7. WAITLIST & FOOTER ──────────────────────────── */}
      <footer className="hc-footer">
        <div className="hc-container hc-footer-top">
          <div>
            <h3>Join the Early Access &amp; Pilot Waitlist</h3>
            <p>
              Mobile App &amp; Fleet Operations are in active development. Register for early pilot
              updates in your city.
            </p>
          </div>
          <form onSubmit={handleWaitlist} className="hc-waitlist-form">
            <input
              type="email"
              placeholder="you@example.com"
              value={waitlistEmail}
              onChange={(e) => setWaitlistEmail(e.target.value)}
              disabled={waitlistDone}
              required
            />
            <button type="submit" className="hc-btn-primary" disabled={waitlistDone}>
              {waitlistDone ? 'Joined ✓' : 'Join Waitlist'}
            </button>
          </form>
        </div>

        <div className="hc-container hc-footer-bottom">
          <span>© 2025–2026 HoverCharge · Built by {FOUNDER.name}</span>
          <div className="hc-footer-links">
            <button type="button" onClick={() => onLaunchApp('dispatch')}>Interactive Prototype</button>
            <a href={FOUNDER.portfolio} target="_blank" rel="noreferrer">Portfolio ↗</a>
            <a href={FOUNDER.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
            <a href={FOUNDER.github} target="_blank" rel="noreferrer">GitHub</a>
          </div>
        </div>
      </footer>
    </>
  );
}
