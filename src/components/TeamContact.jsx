import { useEffect, useRef } from 'react';
import { useState } from 'react';
import emailjs from '@emailjs/browser';
import { TEAM_MEMBERS, CONTACT_INFO, EMAILJS_CONFIG } from '../data/content';

function onEnterOnce(el, cb) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { cb(e.target); io.unobserve(e.target); } });
  }, { threshold: 0.2 });
  io.observe(el);
}

function initials(name) {
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
}

export default function TeamContact() {
  const formRef   = useRef(null);
  const teamRef   = useRef(null);
  const [status, setStatus] = useState({ msg: '', type: '' });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (teamRef.current) {
      onEnterOnce(teamRef.current, () => {
        teamRef.current.querySelectorAll('.team-card').forEach((c, i) => {
          setTimeout(() => c.classList.add('in'), i * 150);
        });
      });
    }
  }, []);

  const handleSubmit = async e => {
    e.preventDefault();
    setSending(true); setStatus({ msg: '', type: '' });
    try {
      if (EMAILJS_CONFIG.serviceId === 'YOUR_SERVICE_ID') throw new Error('unconfigured');
      await emailjs.sendForm(EMAILJS_CONFIG.serviceId, EMAILJS_CONFIG.templateId, formRef.current, EMAILJS_CONFIG.publicKey);
      setStatus({ msg: '✓ Message sent — we\'ll be in touch shortly.', type: 'success' });
      formRef.current.reset();
    } catch (err) {
      if (err.message === 'unconfigured') {
        setStatus({ msg: '⚠ EmailJS not configured. Email us directly at ' + CONTACT_INFO.email, type: 'error' });
      } else {
        setStatus({ msg: '✗ Failed to send. Try emailing us directly.', type: 'error' });
      }
    } finally { setSending(false); }
  };

  return (
    <section className="s07" id="team">
      <div className="s07-grid">

        {/* Team panel */}
        <div className="team-panel" ref={teamRef}>
          <div className="team-eyebrow">§ 06 / The Founding Team — <b>VIT-AP University</b></div>

          {TEAM_MEMBERS.map((m, i) => (
            <div className="team-card" key={m.name}>
              <div className="team-num">{initials(m.name)}</div>
              <div className="team-body">
                <div className="team-role">{m.role}</div>
                <div className="team-name">{m.name}</div>
                <div className="team-degree">{m.degree}</div>
                <div className="team-desc">{m.desc}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Contact panel */}
        <div className="contact-panel" id="contact">
          <div style={{ fontFamily: 'var(--mono)', fontSize: '11px', letterSpacing: '.1em', textTransform: 'uppercase', color: 'var(--muted-lime)' }}>
            § 07 / Contact Us
          </div>
          <div className="contact-heading">Get in<br /><span style={{ color: 'var(--lime)' }}>Touch.</span></div>

          <form ref={formRef} className="contact-form" onSubmit={handleSubmit} noValidate>
            <label className="cform-label" htmlFor="user_name">Your Name</label>
            <input id="user_name" name="user_name" type="text" className="cform-input" placeholder="Full name" required />

            <label className="cform-label" htmlFor="user_email">Email Address</label>
            <input id="user_email" name="user_email" type="email" className="cform-input" placeholder="you@example.com" required />

            <label className="cform-label" htmlFor="subject">Subject</label>
            <input id="subject" name="subject" type="text" className="cform-input" placeholder="Partnership, investment, feedback…" required />

            <label className="cform-label" htmlFor="message">Message</label>
            <textarea id="message" name="message" className="cform-input" placeholder="Tell us what's on your mind…" required />

            <button type="submit" className="cform-submit" disabled={sending}>
              {sending ? 'Sending…' : 'Send Message →'}
            </button>
            {status.msg && <p className={`cform-status ${status.type}`}>{status.msg}</p>}
          </form>

          <div className="contact-details">
            <div className="cd-label">Location</div>
            <div className="cd-val">{CONTACT_INFO.location}</div>
            <div className="cd-label">Email</div>
            <div className="cd-val"><a href={`mailto:${CONTACT_INFO.email}`}>{CONTACT_INFO.email}</a></div>
          </div>
        </div>

      </div>
    </section>
  );
}
