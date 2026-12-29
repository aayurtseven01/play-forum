'use client';

import { useEffect, useState } from 'react';

export default function ThemeSwitch() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    function sync() {
      const saved = document.documentElement.dataset.theme;
      setDark(saved ? saved === 'dark' : media.matches);
    }
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);
  function toggle() {
    const theme = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    setDark(!dark);
    try { localStorage.setItem('play-theme', theme); } catch {}
  }
  const label = dark ? 'Açık temaya geç' : 'Koyu temaya geç';
  return <button className="icon-btn theme-switch" onClick={toggle} title={label} aria-label={label}>
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <path d={dark ? 'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1' : 'M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z'}/>
    </svg>
  </button>;
}
