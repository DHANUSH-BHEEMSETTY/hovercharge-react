import { useState } from 'react';
import './App.css';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import LandingSections from './components/LandingSections';
import HoverChargeApp from './components/AppPrototype/HoverChargeApp';

export default function App() {
  const [mode, setMode] = useState(() => (window.location.hash === '#app' ? 'app' : 'landing'));
  const [appTab, setAppTab] = useState('dispatch');

  const launchApp = (tab = 'dispatch') => {
    setAppTab(tab);
    setMode('app');
    window.location.hash = 'app';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    if (nextMode === 'landing') {
      history.replaceState(null, '', window.location.pathname);
    } else {
      window.location.hash = 'app';
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="hc-root">
      <Navbar mode={mode} onSwitchMode={switchMode} />
      {mode === 'app' ? (
        <HoverChargeApp initialTab={appTab} onBackToSite={() => switchMode('landing')} />
      ) : (
        <>
          <Hero onLaunchApp={launchApp} />
          <LandingSections onLaunchApp={launchApp} />
        </>
      )}
    </div>
  );
}
