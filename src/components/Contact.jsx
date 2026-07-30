import { useState, useRef } from 'react';
import emailjs from '@emailjs/browser';
import { useIntersectionObserver } from '../hooks/useIntersectionObserver';
import { CONTACT_INFO, EMAILJS_CONFIG } from '../data/content';

export default function Contact() {
  const formRef = useRef(null);
  const [status, setStatus] = useState({ msg: '', type: '' });
  const [sending, setSending] = useState(false);
  const [ref, visible] = useIntersectionObserver();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    setStatus({ msg: '', type: '' });

    try {
      await emailjs.sendForm(
        EMAILJS_CONFIG.serviceId,
        EMAILJS_CONFIG.templateId,
        formRef.current,
        EMAILJS_CONFIG.publicKey
      );
      setStatus({ msg: '✅ Message sent successfully! We\'ll get back to you soon.', type: 'success' });
      formRef.current.reset();
    } catch (err) {
      // If EmailJS is not configured, show a friendly message
      if (EMAILJS_CONFIG.serviceId === 'YOUR_SERVICE_ID') {
        setStatus({ msg: '⚠️ EmailJS is not configured yet. Please set up service/template IDs in content.js.', type: 'error' });
      } else {
        setStatus({ msg: '❌ Failed to send message. Please try again or email us directly.', type: 'error' });
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <section
      id="contact"
      ref={ref}
      className={`section-gap fade-section${visible ? ' visible' : ''}`}
    >
      <div className="container">
        <div className="section-heading">
          <h2>Get in Touch</h2>
          <p>
            We'd love to hear from you! Whether you have questions, feedback, or partnership
            inquiries, please feel free to reach out using the form below.
          </p>
        </div>

        <div className="contact-card card" style={{ padding: '2rem 2.5rem' }}>
          <form ref={formRef} className="contact-form" onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="user_name">Your Name</label>
              <input
                id="user_name"
                name="user_name"
                type="text"
                className="form-input"
                placeholder="Your full name"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="user_email">Email Address</label>
              <input
                id="user_email"
                name="user_email"
                type="email"
                className="form-input"
                placeholder="you@example.com"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="subject">Subject</label>
              <input
                id="subject"
                name="subject"
                type="text"
                className="form-input"
                placeholder="Partnership inquiry, feedback…"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="message">Message</label>
              <textarea
                id="message"
                name="message"
                className="form-input"
                placeholder="Tell us what's on your mind…"
                required
              />
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '.8rem' }} disabled={sending}>
              {sending ? 'Sending…' : 'Send Message'}
            </button>

            {status.msg && (
              <p className={`form-status ${status.type}`}>{status.msg}</p>
            )}
          </form>

          <div className="contact-details">
            <p><strong>Our Location:</strong></p>
            <p>{CONTACT_INFO.location}</p>
            <p style={{ marginTop: '.75rem' }}><strong>Email:</strong></p>
            <p><a href={`mailto:${CONTACT_INFO.email}`}>{CONTACT_INFO.email}</a></p>
          </div>
        </div>
      </div>
    </section>
  );
}
