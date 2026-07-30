import { useEffect, useRef } from 'react';
import './App.css';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Problem from './components/Problem';
import Solution from './components/Solution/index';
import AiToolsSection from './components/Solution/AiTools';
import Market from './components/Market';
import Financials from './components/Financials';
import Roadmap from './components/Roadmap';
import TeamContact from './components/TeamContact';
import CtaSection from './components/CtaSection';

/* ── Divider marquee with JS-driven parallax ─── */
function Divider({ text }) {
  const bigRef  = useRef(null);
  const thinRef = useRef(null);

  useEffect(() => {
    let bigX = 0, thinX = 0;
    let bigW = 0, thinW = 0;
    let velocity = 0, lastY = window.scrollY;

    const measure = () => {
      bigW  = bigRef.current  ? bigRef.current.scrollWidth / 2  : 0;
      thinW = thinRef.current ? thinRef.current.scrollWidth / 2 : 0;
    };
    measure();
    window.addEventListener('resize', measure);

    let raf;
    const loop = () => {
      const scrollY = window.scrollY;
      velocity += (scrollY - lastY) * 0.18;
      velocity *= 0.9;
      lastY = scrollY;

      if (bigW > 0) {
        bigX -= (0.6 + Math.abs(velocity));
        if (bigX <= -bigW) bigX += bigW;
        if (bigRef.current) bigRef.current.style.transform = `translateX(${bigX}px)`;
      }
      if (thinW > 0) {
        thinX -= (1.1 + Math.abs(velocity) * 0.7);
        if (thinX <= -thinW) thinX += thinW;
        if (thinRef.current) thinRef.current.style.transform = `translateX(${thinX}px)`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', measure); };
  }, []);

  return (
    <div className="divider" aria-hidden="true">
      <div className="div-big" ref={bigRef}>
        {Array(4).fill(null).map((_, i) => (
          <span className="seg" key={i}>{text}&nbsp;<span className="sep">·</span>&nbsp;</span>
        ))}
      </div>
      <div className="div-thin" ref={thinRef}>
        {Array(3).fill(null).map((_, i) => (
          <span className="seg" key={i}>
            <b>AI-POWERED EV CHARGING</b> · ON-DEMAND VANS · REAL-TIME DATA · SMART ROUTING · BENGALURU PILOT · &nbsp;
          </span>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <>
      <div className="grain" aria-hidden="true" />
      <Navbar />
      <Hero />
      <Divider text="ELIMINATING RANGE ANXIETY" />
      <Problem />
      <Market />
      <Divider text="POWER EVERYWHERE" />
      <Solution />
      <AiToolsSection />
      <Divider text="INTELLIGENT CHARGING" />
      <Financials />
      <Roadmap />
      <TeamContact />
      <CtaSection />
    </>
  );
}
