'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

type Entry = { id: string; title: string };

function useBookmarks(userId: string) {
  const key = 'play-saved:' + userId;
  const [entries, setEntries] = useState<Entry[]>([]);
  const [error, setError] = useState(false);
  useEffect(() => {
    function read() {
      try {
        const saved = JSON.parse(localStorage.getItem(key) || '[]');
        if (Array.isArray(saved)) setEntries(saved.filter(item => typeof item?.id === 'string' && typeof item.title === 'string'));
      } catch { setError(true); }
    }
    read();
    window.addEventListener('storage', read);
    return () => window.removeEventListener('storage', read);
  }, [key]);
  function toggle(topic: Entry) {
    const updated = entries.some(e => e.id === topic.id)
      ? entries.filter(e => e.id !== topic.id) : [topic, ...entries];
    try {
      localStorage.setItem(key, JSON.stringify(updated));
      setEntries(updated);
      setError(false);
    } catch { setError(true); }
  }
  return { entries, toggle, error };
}

export function SaveTopic({ userId, topic }: { userId: string; topic: Entry }) {
  const {entries, toggle, error} = useBookmarks(userId);
  const saved = entries.some(e => e.id === topic.id);
  return <button className="btn btn-sm" aria-pressed={saved} onClick={() => toggle(topic)}>
    <svg width="16" height="16" viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
      <path d="M6 3h12v18l-6-4-6 4z"/>
    </svg>
    {error ? 'Kaydedilemedi' : saved ? 'Kaydedildi' : 'Kaydet'}
  </button>;
}

export function SavedTopics({userId}: {userId: string}) {
  const {entries, toggle, error} = useBookmarks(userId);
  if (error) return <p role="alert">Tarayıcı depolamasına erişilemiyor.</p>;
  if (!entries.length) return <div className="empty">Henüz konu kaydetmedin. <Link href="/">Konulara göz at</Link></div>;
  return <div className="widget">{entries.map(topic => (
    <div className="cat-row" key={topic.id}>
      <Link href={'/konu/' + encodeURIComponent(topic.id)}>{topic.title}</Link>
      <button className="btn btn-sm" style={{marginLeft:'auto'}} onClick={() => toggle(topic)}>Kaldır</button>
    </div>
  ))}</div>;
}
