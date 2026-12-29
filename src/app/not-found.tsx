import Link from 'next/link';

export default function NotFound() {
  return <section className="card card-pad">
    <h1>Sayfa bulunamadı</h1>
    <p>Bağlantı değişmiş olabilir veya bu içeriğe erişimin olmayabilir.</p>
    <Link href="/" className="btn btn-primary">Konulara dön</Link>{' '}
    <Link href="/ara" className="btn">Forumda ara</Link>
  </section>;
}
