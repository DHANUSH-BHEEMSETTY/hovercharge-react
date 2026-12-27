import { useState, useEffect, useRef } from 'react';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const API_URL = API_KEY
  ? `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`
  : '';

function cleanMarkdown(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/^\*\s+/gm, '• ')
    .trim();
}

function deterministicFallback(type, v) {
  if (type === 'assistant') {
    const q = (v.q || '').toLowerCase();
    if (q.includes('cost') || q.includes('price') || q.includes('much')) {
      return [
        'HoverCharge uses transparent EV pricing:',
        '• Pay-per-Charge: ₹22/kWh delivered + ₹149 van dispatch fee.',
        '• Priority Pass: ₹499/month (waives the ₹149 dispatch fee).',
        '• Example: A 20 kWh top-up costs ₹589 total (or ₹440 with Priority Pass).',
      ].join('\n');
    }
    return [
      'HoverCharge solves EV range anxiety in two ways:',
      '1. Station-Aware Route Planner: Checks live charger availability and automatically reroutes around busy/offline stations.',
      '2. Uber-Style Mobile Vans: If no fixed charger is reachable, a mobile DC charging van is dispatched directly to your GPS pin (<15 min target ETA).',
    ].join('\n');
  }
  if (type === 'guide') {
    const model = v.model || 'Tata Nexon EV';
    const charger = v.charger || 'CCS2';
    return [
      `Compatibility Check: ${model} + ${charger}`,
      '• Connector: CCS2 is the standard DC fast-charging port for 4W EVs in India.',
      '• Speed: HoverCharge mobile vans support up to 50 kW DC (20% → 80% in ~30–38 mins).',
      '• Tip: Keep battery above 15% on highways or pre-book a mobile van rendezvous in the App.',
    ].join('\n');
  }
  const from = v.from || 'Bengaluru';
  const to = v.to || 'Mysuru';
  const bat = Number(v.battery || 65);
  return [
    `Smart Route Preview: ${from} → ${to} (Starting at ${bat}%)`,
    bat < 45
      ? '• Low battery detected: Recommend a 25-min fast charge stop at Bidadi / Channapatna (or HoverCharge Mobile Van backup).'
      : '• Comfortable range: 1 optional 15-min top-up recommended mid-corridor to arrive with >25% buffer.',
    '• Open the Working App → Route Planner to simulate live station outages and dynamic rerouting!',
  ].join('\n');
}

async function askSmartEngine(type, values, prompt) {
  if (API_KEY && API_URL) {
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
      });
      if (res.ok) {
        const data = await res.json();
        const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (raw) return cleanMarkdown(raw);
      }
    } catch {
      // Fall through to deterministic engine so users never see raw 503/.env errors
    }
  }
  return deterministicFallback(type, values);
}

function AiCard({ num, title, desc, fields, submitLabel, type, buildPrompt, onLaunchApp }) {
  const [values, setValues] = useState({});
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    setResponse('');
    const text = await askSmartEngine(type, values, buildPrompt(values));
    setResponse(text);
    setLoading(false);
  };

  return (
    <div className="ai-card">
      <div className="ai-card-num">§ AI / {num}</div>
      <div className="ai-card-title">{title}</div>
      <div className="ai-card-desc">{desc}</div>

      {fields.map((f) => (
        <div key={f.id}>
          <label className="ai-label" htmlFor={f.id}>{f.label}</label>
          {f.type === 'textarea' ? (
            <textarea
              id={f.id}
              className="ai-input"
              rows={2}
              placeholder={f.placeholder}
              value={values[f.id] || ''}
              onChange={(e) => setValues((v) => ({ ...v, [f.id]: e.target.value }))}
            />
          ) : (
            <input
              id={f.id}
              type={f.type || 'text'}
              className="ai-input"
              placeholder={f.placeholder}
              value={values[f.id] || ''}
              onChange={(e) => setValues((v) => ({ ...v, [f.id]: e.target.value }))}
            />
          )}
        </div>
      ))}

      <div className="ai-action-row">
        <button type="button" className="ai-btn" onClick={handleSubmit} disabled={loading}>
          {loading ? 'Thinking…' : submitLabel}
        </button>
        {loading && <span className="spinner" />}
      </div>

      <div className="ai-response">
        {response ? (
          <>
            {response.split('\n').map((l, i) => (
              <p key={i}>{l}</p>
            ))}
            <button
              type="button"
              className="ai-open-app-link"
              onClick={() => onLaunchApp(type === 'planner' ? 'planner' : 'assistant')}
            >
              Open Full Interactive App →
            </button>
          </>
        ) : (
          <p className="placeholder">Instant EV answer will appear here…</p>
        )}
      </div>
    </div>
  );
}

export default function AiToolsSection({ onLaunchApp }) {
  const headRef = useRef(null);

  useEffect(() => {
    const el = headRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('in');
          observer.unobserve(el);
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="s04" id="ai-tools">
      <span className="s04-stamp">§ 04 / AI Smart Tools — Interactive Preview</span>

      <div className="s04-head" id="s04head" ref={headRef}>
        <span className="tl"><span>Intelligence,</span></span>
        <span className="tl"><span>Built In.</span></span>
      </div>

      <div className="ai-tools-scroll">
        <AiCard
          num="01"
          type="assistant"
          title="EV Assistant"
          desc="Ask about on-demand van pricing, dispatch times, or how HoverCharge eliminates range anxiety."
          fields={[{ id: 'q', label: 'Your Question', type: 'textarea', placeholder: 'e.g., How much does mobile charging cost?' }]}
          submitLabel="Ask AI →"
          onLaunchApp={onLaunchApp}
          buildPrompt={(v) => `You are HoverCharge's EV assistant in India. Answer concisely in plain text (no markdown): ${v.q || 'How does HoverCharge work?'}`}
        />

        <AiCard
          num="02"
          type="guide"
          title="Charging Guide"
          desc="Check connector compatibility, DC fast-charging speeds, and mobile van support for your EV."
          fields={[
            { id: 'model', label: 'Your EV Model', placeholder: 'e.g., Tata Nexon EV' },
            { id: 'charger', label: 'Charger Type', placeholder: 'e.g., CCS2, Type 2' },
          ]}
          submitLabel="Get Guide →"
          onLaunchApp={onLaunchApp}
          buildPrompt={(v) => `Explain compatibility between ${v.model || 'Tata Nexon EV'} and ${v.charger || 'CCS2'} in India. Plain text only, concise.`}
        />

        <AiCard
          num="03"
          type="planner"
          title="Quick Trip Check"
          desc="Preview your highway trip stops, then launch the full Route Planner to simulate live station outages."
          fields={[
            { id: 'from', label: 'Start City', placeholder: 'e.g., Bengaluru' },
            { id: 'to', label: 'Destination', placeholder: 'e.g., Mysuru' },
            { id: 'battery', label: 'Battery (%)', placeholder: 'e.g., 65', type: 'number' },
          ]}
          submitLabel="Check Route →"
          onLaunchApp={onLaunchApp}
          buildPrompt={(v) => `Plan an Indian EV trip from ${v.from || 'Bengaluru'} to ${v.to || 'Mysuru'} at ${v.battery || 65}% battery. Plain text only, concise.`}
        />
      </div>
    </section>
  );
}
