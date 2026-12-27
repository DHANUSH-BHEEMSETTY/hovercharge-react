import { motion } from 'framer-motion';
import { ArrowRight, Award, Navigation, Zap } from 'lucide-react';
import EvChargeScene from './EvChargeScene';
import { HERO_METRICS, PROTOTYPE_NOTICE } from '../data/content';

export default function Hero({ onLaunchApp }) {
  return (
    <section className="hc-hero" id="hero">
      <div className="hc-container hc-hero-grid">
        <motion.div
          className="hc-hero-copy"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
        >
          <div className="hc-hero-badges">
            <a href="#awards" className="hc-hero-badge">
              <Award size={14} />
              <span>1st Place · VLaunch Pad 2025 (VIT-AP)</span>
            </a>
            <span className="hc-dev-badge">Interactive Prototype · In Development</span>
          </div>

          <h1 className="hc-hero-title">
            Power Comes To You.
            <br />
            <span className="hc-title-accent">Routes Adapt Live.</span>
          </h1>

          <p className="hc-hero-sub">
            HoverCharge is an on-demand EV charging &amp; smart route ecosystem — combining a{' '}
            <strong>mobile 50 kW DC charging van dispatch</strong> with a{' '}
            <strong>station-aware AI route planner</strong> that reroutes around offline chargers.
          </p>

          <p className="hc-proto-note">{PROTOTYPE_NOTICE}</p>

          <div className="hc-hero-ctas">
            <button
              type="button"
              className="hc-btn-primary"
              onClick={() => onLaunchApp('dispatch')}
            >
              <Zap size={16} /> Try Interactive Prototype <ArrowRight size={16} />
            </button>
            <button
              type="button"
              className="hc-btn-ghost"
              onClick={() => onLaunchApp('planner')}
            >
              <Navigation size={16} /> Open Route Planner
            </button>
          </div>
        </motion.div>

        <motion.div
          className="hc-hero-visual"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.1 }}
        >
          <EvChargeScene />
        </motion.div>
      </div>

      <div className="hc-container hc-metrics-strip">
        {HERO_METRICS.map((m, i) => (
          <motion.div
            className="hc-metric-card"
            key={m.label}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 + i * 0.06 }}
          >
            <div className="hc-metric-val">{m.value}</div>
            <div className="hc-metric-lbl">{m.label}</div>
            <div className="hc-metric-sub">{m.sub}</div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
