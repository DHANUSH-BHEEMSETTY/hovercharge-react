import { useState, useEffect, useRef } from 'react';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const API_URL = API_KEY ? `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${API_KEY}` : '';

async function callGemini(prompt) {
  if (!API_KEY) {
    throw new Error('missing_key');
  }
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
  });
  if (!res.ok) throw new Error(`API error ${res.status}`);
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text ?? 'No response received.';
}

function AiCard({ num, title, desc, fields, submitLabel, buildPrompt }) {
  const [values, setValues] = useState({});
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true); setResponse('');
    try {
      const text = await callGemini(buildPrompt(values));
      setResponse(text);
    } catch (err) {
      console.error("Gemini API Error:", err);
      if (err.message === 'missing_key') {
        setResponse('error:API Key missing. Please add VITE_GEMINI_API_KEY to your .env file and restart Vite.');
      } else {
        setResponse(`error:Failed to connect. Error: ${err.message}. Please ensure your VITE_GEMINI_API_KEY in .env is a valid Google Gemini API key (usually starts with AIza).`);
      }
    } finally { setLoading(false); }
  };

  const isError = response.startsWith('error:');
  const displayText = isError ? response.slice(6) : response;

  return (
    <div className="ai-card">
      <div className="ai-card-num">§ AI / {num}</div>
      <div className="ai-card-title">{title}</div>
      <div className="ai-card-desc">{desc}</div>

      {fields.map(f => (
        <div key={f.id}>
          <label className="ai-label" htmlFor={f.id}>{f.label}</label>
          {f.type === 'textarea'
            ? <textarea id={f.id} className="ai-input" rows={2} placeholder={f.placeholder}
                value={values[f.id] || ''} onChange={e => setValues(v => ({...v, [f.id]: e.target.value}))} />
            : <input id={f.id} type={f.type || 'text'} className="ai-input" placeholder={f.placeholder}
                value={values[f.id] || ''} onChange={e => setValues(v => ({...v, [f.id]: e.target.value}))} />
          }
        </div>
      ))}

      <div className="ai-action-row">
        <button className="ai-btn" onClick={handleSubmit} disabled={loading}>
          {loading ? '' : submitLabel}
        </button>
        {loading && <span className="spinner" />}
      </div>

      <div className="ai-response">
        {response
          ? displayText.split('\n').map((l, i) => (
              <p key={i} className={isError ? 'ai-error' : ''}>{l}</p>
            ))
          : <p className="placeholder">AI-powered answer will appear here…</p>
        }
      </div>
    </div>
  );
}

export default function AiToolsSection() {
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
      <span className="s04-stamp">§ 04 / AI Smart Tools — Powered by Gemini</span>

      <div className="s04-head" id="s04head" ref={headRef}>
        <span className="tl"><span>Intelligence,</span></span>
        <span className="tl"><span>Built In.</span></span>
      </div>

      <div className="ai-tools-scroll">
        <AiCard
          num="01"
          title="EV Assistant"
          desc="Have questions about EV charging, range anxiety, or how HoverCharge works? Ask anything."
          fields={[{ id: 'q', label: 'Your Question', type: 'textarea', placeholder: 'e.g., What causes range anxiety?' }]}
          submitLabel="Ask AI →"
          buildPrompt={v => `You are an expert EV charging assistant for HoverCharge, an Indian AI-powered EV charging startup. Answer this question briefly and helpfully: ${v.q}`}
        />

        <AiCard
          num="02"
          title="Charging Guide"
          desc="Get instant charger compatibility info for your EV — adapters, speed, and tips for optimal charging."
          fields={[
            { id: 'model',   label: 'Your EV Model',      placeholder: 'e.g., Tata Nexon EV' },
            { id: 'charger', label: 'Charger Type',        placeholder: 'e.g., CCS2, CHAdeMO, Type 2' },
          ]}
          submitLabel="Get Guide →"
          buildPrompt={v => `Explain EV charging compatibility between "${v.model}" and a "${v.charger}" charger in India. Include: 1) Compatibility, 2) Adapters needed, 3) Charging speed, 4) Tips. Be concise and practical.`}
        />

        <AiCard
          num="03"
          title="AI Trip Planner"
          desc="Plan your EV road trip with confidence. Get charging stops, route tips, and range advice."
          fields={[
            { id: 'from',    label: 'Start Location',  placeholder: 'e.g., Mumbai' },
            { id: 'to',      label: 'Destination',     placeholder: 'e.g., Pune' },
            { id: 'battery', label: 'Battery (%)',      placeholder: 'e.g., 80', type: 'number' },
          ]}
          submitLabel="Plan Trip →"
          buildPrompt={v => `I'm planning an EV road trip from ${v.from} to ${v.to} in India with ${v.battery}% battery. Suggest: 1) Optimal charging stops, 2) Distance and time estimate, 3) Key tips. Keep it practical.`}
        />
      </div>
    </section>
  );
}
