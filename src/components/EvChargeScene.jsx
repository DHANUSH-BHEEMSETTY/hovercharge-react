import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Navigation, RotateCcw, Zap } from 'lucide-react';

// Story stages for Mobile Van Dispatch:
// 0: SOS Pulse (14% low battery)
// 1: Van En Route (HoverCharge Mobile Van drives up)
// 2: Cable Connected & Charging (14% -> 80% with live kW & ₹ readout)
// 3: Charge Complete (80% SoC reached)
const DISPATCH_STAGES = [
  { id: 'sos', label: '01 · SOS PULSE', caption: 'EV stranded at 14% SoC · GPS beacon sent' },
  { id: 'approach', label: '02 · VAN DISPATCHED', caption: 'HC-VAN-04 driving up to roadside pin' },
  { id: 'charging', label: '03 · 50 KW DC CHARGE', caption: 'Cable locked · High-voltage energy transfer' },
  { id: 'complete', label: '04 · READY TO DRIVE', caption: '80% SoC reached · Session settled' },
];

export default function EvChargeScene() {
  const [sceneMode, setSceneMode] = useState('dispatch'); // 'dispatch' | 'reroute'
  const [stageIdx, setStageIdx] = useState(0);
  const [soc, setSoc] = useState(14);
  const [rerouteActive, setRerouteActive] = useState(true);

  // Story-synced loop for Mobile Van Dispatch
  useEffect(() => {
    if (sceneMode !== 'dispatch') return;

    if (stageIdx === 0) {
      setSoc(14);
      const t = setTimeout(() => setStageIdx(1), 2200);
      return () => clearTimeout(t);
    }
    if (stageIdx === 1) {
      const t = setTimeout(() => setStageIdx(2), 2400);
      return () => clearTimeout(t);
    }
    if (stageIdx === 2) {
      const interval = setInterval(() => {
        setSoc((prev) => {
          if (prev >= 80) {
            clearInterval(interval);
            setStageIdx(3);
            return 80;
          }
          return prev + 2;
        });
      }, 110);
      return () => clearInterval(interval);
    }
    if (stageIdx === 3) {
      const t = setTimeout(() => setStageIdx(0), 2800);
      return () => clearTimeout(t);
    }
  }, [sceneMode, stageIdx]);

  // Derived live telemetry for dispatch mode
  const kwhDelivered = Math.max(0, ((soc - 14) / 100) * 40.5);
  const liveCost = Math.round(kwhDelivered * 22 + (stageIdx >= 1 ? 149 : 0));
  const liveKw = stageIdx === 2 ? '50.0' : stageIdx === 3 ? '0.0' : '0.0';
  const vanX = stageIdx === 0 ? -120 : stageIdx >= 1 ? 0 : -120;
  const cableConnected = stageIdx >= 2;
  const isCharging = stageIdx === 2;

  return (
    <div className="hc-scene-shell" aria-label="Interactive HoverCharge EV Charging & Route Simulation">
      {/* Top Bar: Mode Switcher + Live Status */}
      <div className="hc-scene-header">
        <div className="hc-scene-tabs" role="tablist" aria-label="Simulation Mode">
          <button
            type="button"
            role="tab"
            aria-selected={sceneMode === 'dispatch'}
            className={`hc-scene-tab${sceneMode === 'dispatch' ? ' active' : ''}`}
            onClick={() => {
              setSceneMode('dispatch');
              setStageIdx(0);
              setSoc(14);
            }}
          >
            <Zap size={13} /> Mobile Van Dispatch
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={sceneMode === 'reroute'}
            className={`hc-scene-tab${sceneMode === 'reroute' ? ' active' : ''}`}
            onClick={() => setSceneMode('reroute')}
          >
            <Navigation size={13} /> Route Reroute
          </button>
        </div>

        {sceneMode === 'dispatch' ? (
          <button
            type="button"
            className="hc-scene-replay"
            onClick={() => {
              setStageIdx(0);
              setSoc(14);
            }}
            title="Replay simulation"
          >
            <RotateCcw size={13} /> Replay
          </button>
        ) : (
          <button
            type="button"
            className="hc-scene-replay"
            onClick={() => setRerouteActive((v) => !v)}
          >
            {rerouteActive ? 'Simulate Station Online' : 'Simulate Station Offline'}
          </button>
        )}
      </div>

      {/* Main Visual Canvas */}
      {sceneMode === 'dispatch' ? (
        <div className="hc-scene-stage">
          {/* Telemetry HUD */}
          <div className="hc-scene-hud">
            <div className="hc-hud-cell">
              <span>BATTERY SoC</span>
              <strong className={soc <= 20 ? 'warn' : 'ok'}>{soc}%</strong>
            </div>
            <div className="hc-hud-cell">
              <span>OUTPUT</span>
              <strong>{liveKw} kW</strong>
            </div>
            <div className="hc-hud-cell">
              <span>DELIVERED</span>
              <strong>{kwhDelivered.toFixed(1)} kWh</strong>
            </div>
            <div className="hc-hud-cell">
              <span>EST. BILL</span>
              <strong>₹{liveCost}</strong>
            </div>
          </div>

          {/* Highway & Roadside SVG Scene */}
          <svg
            viewBox="0 0 560 220"
            className="hc-scene-svg"
            role="img"
            aria-label="Animated highway roadside scene with stranded EV and HoverCharge mobile van"
          >
            {/* Sky / Horizon Grid */}
            <rect x="0" y="0" width="560" height="220" fill="#141619" rx="10" />
            <line x1="0" y1="138" x2="560" y2="138" stroke="#2A2E35" strokeWidth="1" />

            {/* Highway Kilometer Marker */}
            <g transform="translate(36, 98)">
              <rect x="0" y="0" width="26" height="34" rx="3" fill="#22262C" stroke="#3A404A" />
              <text x="13" y="14" textAnchor="middle" fill="#C8F34B" fontSize="7" fontFamily="monospace">
                NH
              </text>
              <text x="13" y="26" textAnchor="middle" fill="#F5F4EF" fontSize="8" fontFamily="monospace">
                44
              </text>
            </g>

            {/* Road Surface & Lane Markings */}
            <rect x="0" y="138" width="560" height="82" fill="#1C1F24" />
            <line
              x1="0"
              y1="176"
              x2="560"
              y2="176"
              stroke="#4B525E"
              strokeWidth="2"
              strokeDasharray="18 14"
            />
            <line x1="0" y1="138" x2="560" y2="138" stroke="#D97706" strokeWidth="2" opacity="0.7" />

            {/* SOS Pulse Rings on Stranded EV (Stage 0 & 1) */}
            {stageIdx <= 1 && (
              <g transform="translate(415, 118)">
                <motion.circle
                  r="18"
                  fill="none"
                  stroke="#D97706"
                  strokeWidth="2"
                  initial={{ scale: 0.6, opacity: 0.9 }}
                  animate={{ scale: 2.8, opacity: 0 }}
                  transition={{ repeat: Infinity, duration: 1.6, ease: 'easeOut' }}
                />
                <motion.circle
                  r="14"
                  fill="none"
                  stroke="#D97706"
                  strokeWidth="1.5"
                  initial={{ scale: 0.6, opacity: 0.8 }}
                  animate={{ scale: 2.1, opacity: 0 }}
                  transition={{ repeat: Infinity, duration: 1.6, delay: 0.5, ease: 'easeOut' }}
                />
                <rect x="-28" y="-38" width="56" height="18" rx="4" fill="#D97706" />
                <text
                  x="0"
                  y="-26"
                  textAnchor="middle"
                  fill="#141619"
                  fontSize="8.5"
                  fontWeight="700"
                  fontFamily="monospace"
                >
                  SOS 14%
                </text>
              </g>
            )}

            {/* HoverCharge Mobile Van (drives in from left) */}
            <motion.g
              initial={{ x: -150 }}
              animate={{ x: vanX }}
              transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* Van Shadow */}
              <ellipse cx="185" cy="158" rx="70" ry="7" fill="#0B0C0E" opacity="0.75" />
              {/* Van Body */}
              <rect x="115" y="96" width="132" height="54" rx="8" fill="#F5F4EF" stroke="#141619" strokeWidth="2" />
              {/* Van Cab Window */}
              <path d="M214 102 L238 102 L244 122 L214 122 Z" fill="#141619" />
              {/* Volt-Lime Accent Stripe */}
              <rect x="117" y="128" width="128" height="8" fill="#C8F34B" />
              {/* Brand Text on Van */}
              <text
                x="162"
                y="118"
                textAnchor="middle"
                fill="#141619"
                fontSize="10"
                fontWeight="800"
                fontFamily="sans-serif"
              >
                HOVERCHARGE
              </text>
              <text
                x="162"
                y="145"
                textAnchor="middle"
                fill="#141619"
                fontSize="7"
                fontWeight="700"
                fontFamily="monospace"
              >
                50 kW DC · HC-04
              </text>
              {/* Van Wheels */}
              <circle cx="144" cy="152" r="11" fill="#141619" stroke="#6B7280" strokeWidth="2" />
              <circle cx="144" cy="152" r="4" fill="#C8F34B" />
              <circle cx="222" cy="152" r="11" fill="#141619" stroke="#6B7280" strokeWidth="2" />
              <circle cx="222" cy="152" r="4" fill="#C8F34B" />
            </motion.g>

            {/* Charging Cable & Energy Pulse (Stages 2 & 3) */}
            {cableConnected && (
              <g>
                <path
                  d="M 247 132 C 285 154, 315 154, 355 130"
                  fill="none"
                  stroke="#C8F34B"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                {isCharging && (
                  <motion.path
                    d="M 247 132 C 285 154, 315 154, 355 130"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="2.5"
                    strokeDasharray="8 12"
                    animate={{ strokeDashoffset: [40, 0] }}
                    transition={{ repeat: Infinity, duration: 0.7, ease: 'linear' }}
                  />
                )}
              </g>
            )}

            {/* Stranded / Charging EV */}
            <g transform="translate(350, 102)">
              {/* EV Shadow */}
              <ellipse cx="66" cy="56" rx="64" ry="7" fill="#0B0C0E" opacity="0.75" />
              {/* EV Body */}
              <path
                d="M12 28 L34 10 L94 10 L118 26 L128 30 L128 48 L6 48 L6 32 Z"
                fill="#2B303A"
                stroke={stageIdx >= 2 ? '#C8F34B' : '#D97706'}
                strokeWidth="2"
              />
              {/* EV Windows */}
              <path d="M38 14 L88 14 L106 26 L26 26 Z" fill="#141619" />
              {/* EV Battery Progress Bar on Side */}
              <rect x="34" y="33" width="60" height="8" rx="2" fill="#141619" stroke="#3E4450" />
              <rect
                x="35.5"
                y="34.5"
                width={Math.max(4, (soc / 100) * 57)}
                height="5"
                rx="1.5"
                fill={soc <= 20 ? '#D97706' : '#C8F34B'}
              />
              {/* EV Wheels */}
              <circle cx="32" cy="49" r="10.5" fill="#141619" stroke="#6B7280" strokeWidth="2" />
              <circle cx="32" cy="49" r="3.5" fill="#F5F4EF" />
              <circle cx="102" cy="49" r="10.5" fill="#141619" stroke="#6B7280" strokeWidth="2" />
              <circle cx="102" cy="49" r="3.5" fill="#F5F4EF" />

              {/* Status Badge above EV */}
              {stageIdx >= 2 && (
                <g transform="translate(66, -12)">
                  <rect x="-36" y="-12" width="72" height="18" rx="4" fill="#C8F34B" />
                  <text
                    x="0"
                    y="0"
                    textAnchor="middle"
                    fill="#141619"
                    fontSize="8.5"
                    fontWeight="800"
                    fontFamily="monospace"
                  >
                    {stageIdx === 3 ? 'CHARGED 80%' : `CHARGING ${soc}%`}
                  </text>
                </g>
              )}
            </g>
          </svg>

          {/* Story Stage Strip */}
          <div className="hc-scene-stages">
            {DISPATCH_STAGES.map((st, i) => (
              <button
                key={st.id}
                type="button"
                className={`hc-stage-pill${stageIdx === i ? ' active' : stageIdx > i ? ' done' : ''}`}
                onClick={() => {
                  setStageIdx(i);
                  if (i === 0) setSoc(14);
                  if (i === 3) setSoc(80);
                }}
              >
                <span>{st.label}</span>
              </button>
            ))}
          </div>
          <div className="hc-scene-caption">{DISPATCH_STAGES[stageIdx].caption}</div>
        </div>
      ) : (
        /* ─── ROUTE REROUTE MODE ───────────────────────────── */
        <div className="hc-scene-stage">
          <div className="hc-scene-hud">
            <div className="hc-hud-cell">
              <span>CORRIDOR</span>
              <strong>148 KM</strong>
            </div>
            <div className="hc-hud-cell">
              <span>PRIMARY HUB</span>
              <strong className={rerouteActive ? 'warn' : 'ok'}>
                {rerouteActive ? 'OFFLINE' : 'ONLINE'}
              </strong>
            </div>
            <div className="hc-hud-cell">
              <span>REROUTE</span>
              <strong className="ok">{rerouteActive ? 'ACTIVE HUB' : 'DIRECT'}</strong>
            </div>
            <div className="hc-hud-cell">
              <span>ARRIVAL BUFFER</span>
              <strong>+18% SoC</strong>
            </div>
          </div>

          <svg
            viewBox="0 0 560 220"
            className="hc-scene-svg"
            role="img"
            aria-label="Dynamic EV route rerouting around an offline charger to an active charger"
          >
            <rect x="0" y="0" width="560" height="220" fill="#141619" rx="10" />
            {/* Subtle Map Grid */}
            <path
              d="M0 55 H560 M0 110 H560 M0 165 H560 M140 0 V220 M280 0 V220 M420 0 V220"
              stroke="#20242B"
              strokeWidth="1"
            />

            {/* Direct / Bypassed Path (dashed when rerouteActive) */}
            <path
              d="M 64 115 L 280 68 L 492 115"
              fill="none"
              stroke={rerouteActive ? '#4B525E' : '#C8F34B'}
              strokeWidth={rerouteActive ? '2.5' : '4'}
              strokeDasharray={rerouteActive ? '6 6' : 'none'}
            />

            {/* Rerouted Active Path bending around offline charger */}
            {rerouteActive && (
              <motion.path
                d="M 64 115 Q 200 175 290 164 T 492 115"
                fill="none"
                stroke="#C8F34B"
                strokeWidth="4"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.9, ease: 'easeInOut' }}
              />
            )}

            {/* Origin Node */}
            <g transform="translate(64, 115)">
              <circle r="10" fill="#F5F4EF" stroke="#141619" strokeWidth="2.5" />
              <text y="24" textAnchor="middle" fill="#F5F4EF" fontSize="9" fontFamily="monospace">
                ORIGIN (32%)
              </text>
            </g>

            {/* Primary Charger (Toggles Offline/Online) */}
            <g transform="translate(280, 68)">
              <circle
                r="13"
                fill={rerouteActive ? '#2A1818' : '#C8F34B'}
                stroke={rerouteActive ? '#D97706' : '#141619'}
                strokeWidth="2.5"
              />
              <text
                y="3.5"
                textAnchor="middle"
                fill={rerouteActive ? '#D97706' : '#141619'}
                fontSize="10"
                fontWeight="800"
                fontFamily="monospace"
              >
                {rerouteActive ? '✕' : '⚡'}
              </text>
              <text
                y="-20"
                textAnchor="middle"
                fill={rerouteActive ? '#F59E0B' : '#C8F34B'}
                fontSize="8.5"
                fontWeight="700"
                fontFamily="monospace"
              >
                {rerouteActive ? 'HUB A · OFFLINE (BYPASSED)' : 'HUB A · 50kW ONLINE'}
              </text>
            </g>

            {/* Alternate Active Charger */}
            <g transform="translate(290, 164)">
              <circle
                r="13"
                fill={rerouteActive ? '#C8F34B' : '#22262C'}
                stroke="#141619"
                strokeWidth="2.5"
              />
              <text
                y="3.5"
                textAnchor="middle"
                fill={rerouteActive ? '#141619' : '#9CA3AF'}
                fontSize="10"
                fontWeight="800"
              >
                ⚡
              </text>
              <text
                y="26"
                textAnchor="middle"
                fill={rerouteActive ? '#C8F34B' : '#9CA3AF'}
                fontSize="8.5"
                fontWeight="700"
                fontFamily="monospace"
              >
                HUB B · 50kW ACTIVE (0m WAIT)
              </text>
            </g>

            {/* Destination Node */}
            <g transform="translate(492, 115)">
              <circle r="10" fill="#F5F4EF" stroke="#141619" strokeWidth="2.5" />
              <text y="24" textAnchor="middle" fill="#F5F4EF" fontSize="9" fontFamily="monospace">
                DEST (+18%)
              </text>
            </g>
          </svg>

          <div className="hc-scene-caption">
            {rerouteActive
              ? 'Primary charger offline → AI dynamically bends route to Hub B (0 min wait) with Mobile Van Rendezvous backup.'
              : 'All corridor hubs online → Direct optimal highway route active.'}
          </div>
        </div>
      )}
    </div>
  );
}
