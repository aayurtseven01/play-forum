'use client';

import Link from 'next/link';

export default function ForumError({ reset }: { reset: () => void }) {
  return <section className="card card-pad" role="alert">
    <h1>Sayfa yüklenemedi</h1>
    <p>Bağlantını kontrol edip tekrar dene.</p>
    <button className="btn btn-primary" onClick={reset}>Yeniden dene</button>{' '}
    <Link className="btn" href="/">Foruma dön</Link>
  </section>;
}
