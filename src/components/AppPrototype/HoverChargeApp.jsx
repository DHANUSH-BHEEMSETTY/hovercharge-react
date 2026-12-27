import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  EV_MODELS,
  DEFAULT_FALLBACK_LOCATION,
  ROUTE_CORRIDORS,
  buildLocalCorridor,
  computeSmartRoute,
  generateNearbyVans,
  reverseGeocode,
  searchLocations,
} from '../../data/appData';
import LeafletMap from './LeafletMap';
import './app.css';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GOOGLE_MAPS_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
const API_URL = API_KEY
  ? `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`
  : '';

function cleanMarkdown(text) {
  return text.replace(/\*\*(.*?)\*\*/g, '$1').replace(/^\*\s+/gm, '• ').trim();
}

function PrototypeBanner() {
  return (
    <div className="hc-proto-banner" role="status">
      <div className="hc-proto-banner-left">
        <span className="hc-proto-badge">In Development</span>
        <span>Interactive Prototype — Mobile App &amp; Live Fleet Dispatch Currently in Development</span>
      </div>
      <span className="hc-proto-banner-sub">
        Simulated EV vans &amp; live OpenStreetMap geolocation
      </span>
    </div>
  );
}

export default function HoverChargeApp({ initialTab = 'dispatch', onBackToSite }) {
  // ─── Auth / User Profile State ───────────────────────────
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('hc_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loginForm, setLoginForm] = useState({
    name: '',
    email: '',
    evId: 'nexon',
  });

  const [activeTab, setActiveTab] = useState(initialTab);
  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // ─── Real Geolocation & Location Search State ────────────
  const [userLocation, setUserLocation] = useState(DEFAULT_FALLBACK_LOCATION);
  const [locLoading, setLocLoading] = useState(false);
  const [locError, setLocError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchingLoc, setSearchingLoc] = useState(false);

  const requestCurrentLocation = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setLocError('Browser geolocation is unavailable. Use the city search bar below.');
      return;
    }
    setLocLoading(true);
    setLocError('');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(5));
        const lng = Number(pos.coords.longitude.toFixed(5));
        const label = await reverseGeocode(lat, lng, GOOGLE_MAPS_KEY);
        setUserLocation({ lat, lng, label, source: 'gps' });
        setLocLoading(false);
      },
      () => {
        setLocError('Location permission denied or unavailable. Search any city below or retry.');
        setLocLoading(false);
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
    );
  }, []);

  // Attempt real geolocation once on load
  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const lat = Number(pos.coords.latitude.toFixed(5));
          const lng = Number(pos.coords.longitude.toFixed(5));
          const label = await reverseGeocode(lat, lng, GOOGLE_MAPS_KEY);
          setUserLocation({ lat, lng, label, source: 'gps' });
        },
        () => {
          // Silent fallback to DEFAULT_FALLBACK_LOCATION if blocked on initial load
        },
        { enableHighAccuracy: false, timeout: 6000, maximumAge: 120000 }
      );
    }
  }, []);

  const handleLocationSearch = async (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q || searchingLoc) return;
    setSearchingLoc(true);
    setLocError('');
    try {
      const results = await searchLocations(q, GOOGLE_MAPS_KEY);
      setSearchResults(results);
      if (results.length === 0) {
        setLocError(`No locations found for "${q}". Try another city or landmark.`);
      }
    } catch {
      setLocError('Could not reach geocoding service. Check your connection and try again.');
    } finally {
      setSearchingLoc(false);
    }
  };

  const applySearchedLocation = (loc) => {
    setUserLocation({
      lat: Number(loc.lat.toFixed(5)),
      lng: Number(loc.lng.toFixed(5)),
      label: loc.label,
      source: 'search',
    });
    setSearchResults([]);
    setSearchQuery('');
    setLocError('');
  };

  // ─── Tab 1: Uber-Style On-Demand Dispatch State ──────────
  const nearbyVans = useMemo(
    () => generateNearbyVans(userLocation.lat, userLocation.lng),
    [userLocation.lat, userLocation.lng]
  );
  const [selectedVanId, setSelectedVanId] = useState('HC-VAN-01');
  const selectedVan = useMemo(
    () => nearbyVans.find((v) => v.id === selectedVanId) || nearbyVans[0],
    [nearbyVans, selectedVanId]
  );

  const [evId, setEvId] = useState(user?.evId || 'nexon');
  const [currentPct, setCurrentPct] = useState(18);
  const [targetPct, setTargetPct] = useState(80);
  const [hasPass, setHasPass] = useState(false);
  const [bookingStage, setBookingStage] = useState('idle'); // idle | searching | enroute | charging | done
  const [livePct, setLivePct] = useState(18);
  const [bookings, setBookings] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('hc_bookings') || '[]');
    } catch {
      return [];
    }
  });

  const ev = useMemo(() => EV_MODELS.find((m) => m.id === evId) || EV_MODELS[0], [evId]);

  const safeTargetPct = Math.max(currentPct + 5, Math.min(100, targetPct));
  const kwhNeeded = Number((((safeTargetPct - currentPct) / 100) * ev.batteryKwh).toFixed(1));
  const energyCost = Math.round(kwhNeeded * 22);
  const dispatchFee = hasPass ? 0 : 149;
  const totalCost = energyCost + dispatchFee;
  const estChargeMin = Math.max(8, Math.round((kwhNeeded / Math.min(ev.maxDcKw, selectedVan.powerKw)) * 60));

  // Animate booking progression
  useEffect(() => {
    if (bookingStage === 'searching') {
      const t = setTimeout(() => setBookingStage('enroute'), 1400);
      return () => clearTimeout(t);
    }
    if (bookingStage === 'enroute') {
      const t = setTimeout(() => {
        setLivePct(currentPct);
        setBookingStage('charging');
      }, 2200);
      return () => clearTimeout(t);
    }
    if (bookingStage === 'charging') {
      const interval = setInterval(() => {
        setLivePct((prev) => {
          const next = prev + Math.max(2, Math.ceil((safeTargetPct - currentPct) / 8));
          if (next >= safeTargetPct) {
            clearInterval(interval);
            setBookingStage('done');
            const newRecord = {
              id: `HC-${Math.floor(1000 + Math.random() * 9000)}`,
              zone: userLocation.label,
              ev: ev.name,
              kwh: kwhNeeded,
              total: totalCost,
              van: selectedVan.id,
              time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            };
            setBookings((b) => {
              const updated = [newRecord, ...b].slice(0, 5);
              try {
                localStorage.setItem('hc_bookings', JSON.stringify(updated));
              } catch {
                // ignore
              }
              return updated;
            });
            return safeTargetPct;
          }
          return next;
        });
      }, 450);
      return () => clearInterval(interval);
    }
  }, [bookingStage, currentPct, safeTargetPct, userLocation.label, ev, kwhNeeded, totalCost, selectedVan.id]);

  // ─── Tab 2: Smart EV Route Planner State ─────────────────
  const localCorridor = useMemo(
    () => buildLocalCorridor(userLocation.lat, userLocation.lng, userLocation.label),
    [userLocation.lat, userLocation.lng, userLocation.label]
  );
  const allCorridors = useMemo(() => [localCorridor, ...ROUTE_CORRIDORS], [localCorridor]);

  const [corridorId, setCorridorId] = useState('local-gps');
  const [routeBattery, setRouteBattery] = useState(32);
  const corridor = useMemo(
    () => allCorridors.find((c) => c.id === corridorId) || allCorridors[0],
    [allCorridors, corridorId]
  );

  const [stationStatuses, setStationStatuses] = useState(() => {
    const map = { l1: 'available', l2: 'busy', l3: 'available', l4: 'available' };
    ROUTE_CORRIDORS.forEach((c) =>
      c.stations.forEach((s) => {
        map[s.id] = s.defaultStatus;
      })
    );
    return map;
  });

  const routeResult = useMemo(
    () =>
      computeSmartRoute({
        corridor,
        ev,
        startBatteryPct: routeBattery,
        stationStatuses,
      }),
    [corridor, ev, routeBattery, stationStatuses]
  );

  const cycleStationStatus = useCallback((id) => {
    const order = ['available', 'busy', 'offline'];
    setStationStatuses((prev) => {
      const current = prev[id] || 'available';
      const next = order[(order.indexOf(current) + 1) % order.length];
      return { ...prev, [id]: next };
    });
  }, []);

  // ─── Tab 3: AI Trip & Charging Assistant State ───────────
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hi! I am the HoverCharge AI Copilot. Tell me where you are driving, your current battery %, or if you need an emergency mobile charging van at your current location.',
      action: null,
    },
  ]);

  const handleLogin = (e) => {
    e.preventDefault();
    const u = {
      name: loginForm.name.trim() || 'EV Driver',
      email: loginForm.email.trim() || 'driver@hovercharge.in',
      evId: loginForm.evId,
    };
    setUser(u);
    setEvId(u.evId);
    try {
      localStorage.setItem('hc_user', JSON.stringify(u));
    } catch {
      // ignore
    }
  };

  const handleDemoLogin = () => {
    const u = { name: 'Aarav (Demo Driver)', email: 'aarav@hovercharge.in', evId: 'nexon' };
    setUser(u);
    setEvId('nexon');
    try {
      localStorage.setItem('hc_user', JSON.stringify(u));
    } catch {
      // ignore
    }
  };

  const handleLogout = () => {
    setUser(null);
    try {
      localStorage.removeItem('hc_user');
    } catch {
      // ignore
    }
  };

  const sendAssistantMessage = async (textOverride) => {
    const query = (textOverride ?? chatInput).trim();
    if (!query || chatLoading) return;
    setChatInput('');
    setMessages((m) => [...m, { role: 'user', text: query }]);
    setChatLoading(true);

    const q = query.toLowerCase();
    let action = null;
    if (q.includes('van') || q.includes('stuck') || q.includes('stranded') || q.includes('charge') || q.includes('low')) {
      action = { label: 'Book Mobile Van Now →', tab: 'dispatch' };
    } else if (q.includes('mysuru') || q.includes('pune') || q.includes('vijayawada') || q.includes('route') || q.includes('trip')) {
      action = { label: 'Open Smart Route Planner →', tab: 'planner' };
    }

    let replyText = '';
    if (API_KEY && API_URL) {
      try {
        const prompt = `You are HoverCharge AI Copilot for EV drivers (${ev.name}, ${ev.rangeKm}km range, currently near ${userLocation.label}). User says: "${query}". Give a short, practical 3-line answer in plain text (no markdown asterisks) recommending either station-aware route stops or a HoverCharge mobile charging van (₹22/kWh + ₹149 dispatch).`;
        const res = await fetch(API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        });
        if (res.ok) {
          const data = await res.json();
          const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (raw) replyText = cleanMarkdown(raw);
        }
      } catch {
        // fallback below
      }
    }

    if (!replyText) {
      if (action?.tab === 'dispatch') {
        replyText = `Got it! Near ${userLocation.label}, unit ${selectedVan.id} (${selectedVan.powerKw} kW DC) is ${selectedVan.distanceKm} km away (${selectedVan.etaMin} min ETA) for your ${ev.name}. Estimated 20 kWh top-up is ₹${20 * 22 + 149} (or ₹${20 * 22} with Priority Pass). Click below to confirm dispatch.`;
      } else if (action?.tab === 'planner') {
        if (q.includes('pune')) setCorridorId('bom-pun');
        else if (q.includes('vijayawada')) setCorridorId('hyd-vja');
        else if (q.includes('mysuru')) setCorridorId('blr-mys');
        else setCorridorId('local-gps');
        replyText = `I loaded the highway corridor for your ${ev.name}. HoverCharge checks live charger availability and automatically schedules a Mobile Van Rendezvous if reachable stations are offline or queued. Open the Route Planner to inspect stops.`;
      } else {
        replyText = `For your ${ev.name} (${ev.batteryKwh} kWh pack, ${ev.rangeKm} km range) near ${userLocation.label}: you can plan a station-aware highway trip or summon an on-demand 50–60 kW DC charging van for ₹22/kWh + ₹149 dispatch.`;
      }
    }

    setMessages((m) => [...m, { role: 'assistant', text: replyText, action }]);
    setChatLoading(false);
  };

  // ─── Render Login Screen if Not Authenticated ────────────
  if (!user) {
    return (
      <main className="hc-app-shell">
        <PrototypeBanner />
        <div className="hc-auth-card">
          <div className="hc-auth-badge">HOVERCHARGE PROTOTYPE · V2.0</div>
          <h1>Sign in to the EV Command Center</h1>
          <p>
            Experience Uber-style on-demand mobile EV charging with real geolocation, station-aware
            highway rerouting, and our AI Trip Copilot.
          </p>

          <button type="button" className="hero-btn-primary hc-demo-btn" onClick={handleDemoLogin}>
            1-Click Demo Login (Tata Nexon EV) →
          </button>

          <div className="hc-auth-divider"><span>OR SIGN IN WITH YOUR EV PROFILE</span></div>

          <form onSubmit={handleLogin} className="hc-auth-form">
            <label className="cform-label" htmlFor="auth-name">Your Name</label>
            <input
              id="auth-name"
              className="cform-input"
              placeholder="e.g., Dhanush"
              value={loginForm.name}
              onChange={(e) => setLoginForm({ ...loginForm, name: e.target.value })}
              required
            />
            <label className="cform-label" htmlFor="auth-email">Email</label>
            <input
              id="auth-email"
              type="email"
              className="cform-input"
              placeholder="you@example.com"
              value={loginForm.email}
              onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
              required
            />
            <label className="cform-label" htmlFor="auth-ev">Your EV Model</label>
            <select
              id="auth-ev"
              className="cform-input"
              value={loginForm.evId}
              onChange={(e) => setLoginForm({ ...loginForm, evId: e.target.value })}
            >
              {EV_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.batteryKwh} kWh · {m.rangeKm} km)
                </option>
              ))}
            </select>
            <button type="submit" className="cform-submit">Enter HoverCharge App →</button>
          </form>

          <button type="button" className="hc-back-link" onClick={onBackToSite}>
            ← Return to Startup Overview
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="hc-app-shell">
      <PrototypeBanner />

      {/* Top App Bar */}
      <div className="hc-app-topbar">
        <div className="hc-user-pill">
          <span className="pulse" />
          <strong>{user.name}</strong> · <span>{ev.name}</span> ({ev.connector})
        </div>

        <div className="hc-tab-bar" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'dispatch'}
            className={`hc-tab${activeTab === 'dispatch' ? ' active' : ''}`}
            onClick={() => setActiveTab('dispatch')}
          >
            ⚡ On-Demand Van
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'planner'}
            className={`hc-tab${activeTab === 'planner' ? ' active' : ''}`}
            onClick={() => setActiveTab('planner')}
          >
            🗺️ Smart Route Planner
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'assistant'}
            className={`hc-tab${activeTab === 'assistant' ? ' active' : ''}`}
            onClick={() => setActiveTab('assistant')}
          >
            🤖 AI Copilot
          </button>
        </div>

        <button type="button" className="hc-logout-btn" onClick={handleLogout}>
          Switch User
        </button>
      </div>

      {/* ─── TAB 1: ON-DEMAND VAN DISPATCH ─────────────────── */}
      {activeTab === 'dispatch' && (
        <div className="hc-grid">
          <section className="hc-panel">
            <div className="hc-panel-head">
              <h2>Request Mobile Charging Van</h2>
              <span className="hc-chip">
                {userLocation.source === 'gps' ? 'LIVE GPS' : userLocation.source === 'search' ? 'CUSTOM LOCATION' : 'SIMULATED ZONE'}
              </span>
            </div>

            {/* Real Geolocation + City Search Bar */}
            <div className="hc-loc-bar">
              <div className="hc-loc-search-row">
                <button
                  type="button"
                  className="hc-loc-btn"
                  onClick={requestCurrentLocation}
                  disabled={locLoading || bookingStage !== 'idle'}
                >
                  {locLoading ? 'Locating…' : '📍 Use My Current Location'}
                </button>

                <form className="hc-loc-search-form" onSubmit={handleLocationSearch}>
                  <input
                    type="text"
                    className="cform-input"
                    placeholder="Search any city or address (e.g., Delhi, London, Austin)…"
                    value={searchQuery}
                    disabled={bookingStage !== 'idle'}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <button
                    type="submit"
                    className="hc-loc-search-btn"
                    disabled={searchingLoc || bookingStage !== 'idle'}
                  >
                    {searchingLoc ? '…' : 'Search'}
                  </button>
                </form>
              </div>

              {searchResults.length > 0 && (
                <div className="hc-loc-results">
                  {searchResults.map((r, idx) => (
                    <button
                      type="button"
                      key={`${r.lat}-${r.lng}-${idx}`}
                      className="hc-loc-result-item"
                      onClick={() => applySearchedLocation(r)}
                    >
                      📍 {r.label}
                    </button>
                  ))}
                </div>
              )}

              {locError && <div className="hc-loc-error">{locError}</div>}

              <div className="hc-loc-coords">
                <span>
                  <strong>Active Location:</strong> {userLocation.label}
                </span>
                <span style={{ fontFamily: 'var(--mono)' }}>
                  {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
                </span>
              </div>
            </div>

            {/* Real Interactive Leaflet Map */}
            <div className="hc-leaflet-wrap">
              <LeafletMap
                mode="dispatch"
                userLocation={userLocation}
                vans={nearbyVans}
                selectedVan={selectedVan}
                bookingStage={bookingStage}
                onSelectVan={(id) => setSelectedVanId(id)}
              />
            </div>

            {/* Nearby Simulated Vans Selector */}
            <div className="hc-van-chips">
              {nearbyVans.map((v) => (
                <button
                  type="button"
                  key={v.id}
                  className={`hc-van-chip${selectedVan.id === v.id ? ' active' : ''}`}
                  disabled={bookingStage !== 'idle'}
                  onClick={() => setSelectedVanId(v.id)}
                >
                  <div><strong>{v.id}</strong> · {v.powerKw} kW</div>
                  <div className="hc-history-sub">{v.distanceKm} km · {v.etaMin} min ETA</div>
                </button>
              ))}
            </div>

            <div className="hc-form-grid">
              <div>
                <label className="cform-label" htmlFor="dispatch-ev">Vehicle</label>
                <select
                  id="dispatch-ev"
                  className="cform-input"
                  value={evId}
                  disabled={bookingStage !== 'idle'}
                  onChange={(e) => setEvId(e.target.value)}
                >
                  {EV_MODELS.map((m) => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="cform-label" htmlFor="dispatch-van">Assigned Unit</label>
                <select
                  id="dispatch-van"
                  className="cform-input"
                  value={selectedVan.id}
                  disabled={bookingStage !== 'idle'}
                  onChange={(e) => setSelectedVanId(e.target.value)}
                >
                  {nearbyVans.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.id} ({v.distanceKm} km · {v.etaMin} min ETA)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="hc-sliders">
              <div>
                <div className="hc-slider-label">
                  <span>Current Battery</span>
                  <strong>{currentPct}%</strong>
                </div>
                <input
                  type="range"
                  min="5"
                  max="70"
                  value={currentPct}
                  disabled={bookingStage !== 'idle'}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setCurrentPct(val);
                    if (targetPct <= val + 5) setTargetPct(Math.min(100, val + 15));
                  }}
                />
              </div>
              <div>
                <div className="hc-slider-label">
                  <span>Target Charge</span>
                  <strong>{safeTargetPct}%</strong>
                </div>
                <input
                  type="range"
                  min={currentPct + 5}
                  max="100"
                  value={safeTargetPct}
                  disabled={bookingStage !== 'idle'}
                  onChange={(e) => setTargetPct(Number(e.target.value))}
                />
              </div>
            </div>

            <label className="hc-pass-toggle">
              <input
                type="checkbox"
                checked={hasPass}
                disabled={bookingStage !== 'idle'}
                onChange={(e) => setHasPass(e.target.checked)}
              />
              <span>Apply Priority Pass (₹499/mo — waives ₹149 dispatch fee)</span>
            </label>
          </section>

          <aside className="hc-panel hc-summary-panel">
            <div className="hc-panel-head">
              <h2>Dispatch Summary &amp; Live Status</h2>
            </div>

            <div className="hc-price-box">
              <div className="hc-price-row">
                <span>Energy Delivered ({kwhNeeded} kWh @ ₹22/kWh)</span>
                <span>₹{energyCost}</span>
              </div>
              <div className="hc-price-row">
                <span>Mobile Van Dispatch Fee</span>
                <span>{hasPass ? <s style={{ opacity: 0.5 }}>₹149</s> : '₹149'} {hasPass && '₹0'}</span>
              </div>
              <div className="hc-price-row">
                <span>Estimated Session Time</span>
                <span>~{estChargeMin} min ({Math.min(ev.maxDcKw, selectedVan.powerKw)} kW DC)</span>
              </div>
              <div className="hc-price-total">
                <span>Total Estimate</span>
                <strong>₹{totalCost}</strong>
              </div>
            </div>

            {bookingStage === 'idle' && (
              <button
                type="button"
                className="hero-btn-primary hc-full-btn"
                onClick={() => setBookingStage('searching')}
              >
                Request {selectedVan.id} ({selectedVan.etaMin} min ETA) →
              </button>
            )}

            {bookingStage !== 'idle' && (
              <div className="hc-tracker">
                <div className="hc-tracker-status">
                  {bookingStage === 'searching' && '📡 Locating nearest HoverCharge mobile unit…'}
                  {bookingStage === 'enroute' && `🚐 ${selectedVan.id} Dispatched — En Route (${selectedVan.etaMin} min ETA)`}
                  {bookingStage === 'charging' && `⚡ Fast Charging Active — ${livePct}% / ${safeTargetPct}%`}
                  {bookingStage === 'done' && `✓ Session Complete! Charged to ${safeTargetPct}% (+${kwhNeeded} kWh)`}
                </div>
                <div className="hc-progress-track">
                  <div
                    className="hc-progress-fill"
                    style={{
                      width: `${
                        bookingStage === 'searching'
                          ? 20
                          : bookingStage === 'enroute'
                          ? 45
                          : bookingStage === 'charging'
                          ? Math.min(95, 45 + ((livePct - currentPct) / (safeTargetPct - currentPct)) * 50)
                          : 100
                      }%`,
                    }}
                  />
                </div>
                {bookingStage === 'done' && (
                  <button
                    type="button"
                    className="hero-btn-secondary hc-full-btn"
                    onClick={() => setBookingStage('idle')}
                  >
                    Book Another Session
                  </button>
                )}
              </div>
            )}

            {bookings.length > 0 && (
              <div className="hc-history">
                <div className="hc-history-title">Recent Prototype Sessions</div>
                {bookings.map((b) => (
                  <div className="hc-history-item" key={b.id}>
                    <div>
                      <strong>{b.id}</strong> · {b.ev}
                      <div className="hc-history-sub">{b.zone} · {b.time}</div>
                    </div>
                    <div className="hc-history-cost">₹{b.total}</div>
                  </div>
                ))}
              </div>
            )}
          </aside>
        </div>
      )}

      {/* ─── TAB 2: SMART EV ROUTE PLANNER ─────────────────── */}
      {activeTab === 'planner' && (
        <div className="hc-grid">
          <section className="hc-panel">
            <div className="hc-panel-head">
              <h2>Station-Aware EV Route Planner</h2>
              <span className="hc-chip">DYNAMIC REROUTING</span>
            </div>

            <div className="hc-form-grid">
              <div>
                <label className="cform-label" htmlFor="route-corridor">Highway Corridor</label>
                <select
                  id="route-corridor"
                  className="cform-input"
                  value={corridorId}
                  onChange={(e) => setCorridorId(e.target.value)}
                >
                  {allCorridors.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.distanceKm} km)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="cform-label" htmlFor="route-ev">EV Model</label>
                <select
                  id="route-ev"
                  className="cform-input"
                  value={evId}
                  onChange={(e) => setEvId(e.target.value)}
                >
                  {EV_MODELS.map((m) => (
                    <option key={m.id} value={m.id}>{m.name} ({m.rangeKm} km)</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="hc-sliders" style={{ marginTop: '1rem' }}>
              <div>
                <div className="hc-slider-label">
                  <span>Starting Battery Level ({Math.round((ev.rangeKm * routeBattery) / 100)} km est. range)</span>
                  <strong>{routeBattery}%</strong>
                </div>
                <input
                  type="range"
                  min="15"
                  max="100"
                  value={routeBattery}
                  onChange={(e) => setRouteBattery(Number(e.target.value))}
                />
              </div>
            </div>

            {/* Interactive Route Map */}
            <div className="hc-leaflet-wrap" style={{ marginTop: '0.85rem' }}>
              <LeafletMap
                mode="route"
                corridor={corridor}
                stationStatuses={stationStatuses}
                routeResult={routeResult}
                onToggleStation={cycleStationStatus}
              />
            </div>

            <div className="hc-station-toggle-head">
              <span>Simulate Live Station Availability (Click a station card or map pin to toggle Available / Busy / Offline):</span>
            </div>

            <div className="hc-station-list">
              {corridor.stations.map((s) => {
                const st = stationStatuses[s.id] || s.defaultStatus;
                const isSelected = routeResult.stops.some((stop) => stop.station?.id === s.id);
                return (
                  <button
                    type="button"
                    key={s.id}
                    className={`hc-station-card ${st}${isSelected ? ' selected' : ''}`}
                    onClick={() => cycleStationStatus(s.id)}
                  >
                    <div>
                      <strong>{s.name}</strong>
                      <div className="hc-history-sub">KM {s.km} · {s.powerKw} kW DC</div>
                    </div>
                    <span className={`hc-status-badge ${st}`}>
                      {st.toUpperCase()} {st === 'busy' ? `(${s.waitMin}m)` : ''}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <aside className="hc-panel hc-summary-panel">
            <div className="hc-panel-head">
              <h2>Computed Route &amp; Stops</h2>
            </div>

            {routeResult.reroutedReason && (
              <div className={`hc-reroute-alert${routeResult.vanRendezvous ? ' van' : ''}`}>
                <strong>⚡ AI Route Adjustment:</strong> {routeResult.reroutedReason}
              </div>
            )}

            <div className="hc-route-kpis">
              <div>
                <span>Total Distance</span>
                <strong>{corridor.distanceKm} km</strong>
              </div>
              <div>
                <span>Est. Trip Time</span>
                <strong>{Math.floor(routeResult.totalDurationMin / 60)}h {routeResult.totalDurationMin % 60}m</strong>
              </div>
              <div>
                <span>Arrival Battery</span>
                <strong style={{ color: 'var(--lime)' }}>{routeResult.arrivalDestPct}%</strong>
              </div>
            </div>

            <div className="hc-route-timeline">
              <div className="hc-tl-step">
                <span className="hc-tl-dot start" />
                <div>
                  <strong>Depart {corridor.from}</strong>
                  <div className="hc-history-sub">Starting at {routeBattery}% battery</div>
                </div>
              </div>

              {routeResult.canFinishDirect && (
                <div className="hc-tl-step">
                  <span className="hc-tl-dot ok" />
                  <div>
                    <strong>Direct Non-Stop Route</strong>
                    <div className="hc-history-sub">Sufficient range — no charging stop required.</div>
                  </div>
                </div>
              )}

              {routeResult.stops.map((stop, idx) =>
                stop.type === 'station' ? (
                  <div className="hc-tl-step" key={idx}>
                    <span className="hc-tl-dot charge" />
                    <div>
                      <strong>Charge at {stop.station.name}</strong>
                      <div className="hc-history-sub">
                        Arrive {stop.arrivalPct}% → Charge {stop.chargeMin}m to {stop.departPct}% · Est. ₹{stop.costInr}
                        {stop.waitMin > 0 ? ` · Queue: ${stop.waitMin}m` : ''}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="hc-tl-step" key={idx}>
                    <span className="hc-tl-dot van" />
                    <div>
                      <strong>HoverCharge Mobile Van Rendezvous (KM {stop.km})</strong>
                      <div className="hc-history-sub">
                        {stop.vanId} meets you at {stop.arrivalPct}% → Fast charge {stop.chargeMin}m to {stop.departPct}% · ₹{stop.costInr}
                      </div>
                      <button
                        type="button"
                        className="s03-try-btn"
                        style={{ marginTop: '0.5rem' }}
                        onClick={() => setActiveTab('dispatch')}
                      >
                        Confirm Van Rendezvous in Dispatch →
                      </button>
                    </div>
                  </div>
                )
              )}

              <div className="hc-tl-step">
                <span className="hc-tl-dot end" />
                <div>
                  <strong>Arrive {corridor.to}</strong>
                  <div className="hc-history-sub">Estimated {routeResult.arrivalDestPct}% remaining</div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* ─── TAB 3: AI COPILOT ────────────────────────────── */}
      {activeTab === 'assistant' && (
        <section className="hc-panel hc-chat-panel">
          <div className="hc-panel-head">
            <h2>HoverCharge AI Trip &amp; Charging Copilot</h2>
            <span className="hc-chip">NATURAL LANGUAGE DISPATCH</span>
          </div>

          <div className="hc-quick-prompts">
            <button type="button" onClick={() => sendAssistantMessage('I am planning a highway trip with 28% battery, what should I do?')}>
              &ldquo;Highway trip at 28% battery&rdquo;
            </button>
            <button type="button" onClick={() => sendAssistantMessage('My battery is at 10% near my current location, send a mobile van!')}>
              &ldquo;Stuck at 10%, send a van&rdquo;
            </button>
            <button type="button" onClick={() => sendAssistantMessage('How much does mobile charging cost?')}>
              &ldquo;Mobile charging pricing?&rdquo;
            </button>
          </div>

          <div className="hc-chat-log">
            {messages.map((m, i) => (
              <div key={i} className={`hc-msg ${m.role}`}>
                <div className="hc-msg-bubble">
                  <p>{m.text}</p>
                  {m.action && (
                    <button
                      type="button"
                      className="s03-try-btn"
                      onClick={() => setActiveTab(m.action.tab)}
                    >
                      {m.action.label}
                    </button>
                  )}
                </div>
              </div>
            ))}
            {chatLoading && (
              <div className="hc-msg assistant">
                <div className="hc-msg-bubble">Analyzing route &amp; nearest vans…</div>
              </div>
            )}
          </div>

          <form
            className="hc-chat-form"
            onSubmit={(e) => {
              e.preventDefault();
              sendAssistantMessage();
            }}
          >
            <input
              type="text"
              className="cform-input"
              placeholder="Tell me your route, battery %, or location…"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
            />
            <button type="submit" className="hero-btn-primary" disabled={chatLoading}>
              Send →
            </button>
          </form>
        </section>
      )}
    </main>
  );
}
