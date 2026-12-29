import Link from 'next/link';
import UserAvatar from '@/components/avatar';
import TopicList from '@/components/topic-list';
import { displayName, listCategories, listLatestPosts, listTopics,
  siteStats, latestMember, timeAgo } from '@/lib/data';

export const dynamic = 'force-dynamic';

const tabs = [
  ['yeni', 'En yeni'], ['aktif', 'Son etkinlik'], ['populer', 'Popüler'], ['yanitsiz', 'Yanıtsız']
] as const;

type Params = { sort?: string; kategori?: string; sayfa?: string };

export default async function HomePage({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams;
  const active = tabs.find(([key]) => key === params.sort)?.[0] ?? 'yeni';
  const page = Math.max(1, Math.min(100000, Math.floor(Number(params.sayfa)) || 1));
  const size = 15;
  const [categories, latest, stats, newest] = await Promise.all([
    listCategories(), listLatestPosts(5), siteStats(), latestMember()
  ]);
  const category = categories.find(c => c.slug === params.kategori);
  const topics = await listTopics({
    publicOnly: true, unanswered: active === 'yanitsiz', categorySlug: category?.slug,
    sort: active === 'yanitsiz' ? 'yeni' : active, offset: (page - 1) * size, limit: size + 1
  });
  function url(sort: string, slug?: string, number = 1) {
    const query = new URLSearchParams();
    if (sort !== 'yeni') query.set('sort', sort);
    if (slug) query.set('kategori', slug);
    if (number > 1) query.set('sayfa', String(number));
    return query.size ? '/?' + query : '/';
  }
  return (
    <>
      <section className="community-cover">
        <div>
          <span className="live-dot">{stats.online} üye çevrim içi</span>
          <h1>Test topluluğu</h1>
          <p>{stats.members} üye · {stats.topics} konu · {stats.replies} yanıt · {stats.views} görüntülenme</p>
        </div>
        <Link className="btn" href={category ? '/yeni-konu?kategori=' + encodeURIComponent(category.slug) : '/yeni-konu'}>＋ Yeni konu</Link>
      </section>
      <div className="forum-grid">
        <aside className="topics-nav">
          <h2><Link href="/kategoriler">Kategoriler</Link></h2>
          <nav aria-label="Konu kategorileri">
            <Link href={url(active)} aria-current={!category ? 'page' : undefined}>Tüm konular</Link>
            {categories.map(c => (
              <Link key={c.id} href={url(active, c.slug)} aria-current={category?.id === c.id ? 'page' : undefined}>
                <i style={{ background: c.color || 'var(--accent)' }}/>{c.name}
                <small>{c.topic_count}</small>
              </Link>
            ))}
          </nav>
          <div className="shortcuts">
            <Link href="/kaydedilenler">Kaydettiklerim</Link>
            <Link href="/uyeler">Üyeler</Link>
            <Link href="/mesaj/yeni">Özel mesaj yaz</Link>
            <Link href="/ayarlar">Hesap ayarları</Link>
          </div>
        </aside>
        <section className="feed">
          {category && <div className="category-intro"><h2><Link href={'/kategori/' + category.slug}>{category.name}</Link></h2>{category.description}</div>}
          <nav className="feed-tabs" aria-label="Konu sıralaması">
            {tabs.map(([key,label]) => <Link key={key} href={url(key,category?.slug)}
              aria-current={active === key ? 'page' : undefined}>{label}</Link>)}
          </nav>
          {topics.length ? <TopicList topics={topics.slice(0,size)} /> :
            <div className="empty">{active === 'yanitsiz' ? 'Yanıt bekleyen konu yok.' : 'Bu sayfada konu yok.'}</div>}
          {(page > 1 || topics.length > size) && <nav className="pager" aria-label="Sayfalar">
            {page > 1 && <Link href={url(active,category?.slug,page-1)}>← Önceki</Link>}
            <span>Sayfa {page}</span>
            {topics.length > size && <Link href={url(active,category?.slug,page+1)}>Sonraki →</Link>}
          </nav>}
        </section>
        <aside className="activity-panel">
          <div className="widget">
            <h2>Son yanıtlar</h2>
            {!latest.length && <p className="widget-pad">Henüz yanıt yok.</p>}
            {latest.map(p => <Link key={p.id} href={'/konu/' + p.topic_id + '#post-' + p.id} className="latest-row">
              <UserAvatar profile={p.author} size={32} />
              <span style={{minWidth:0}}><span className="t">{p.topic_title}</span>
                <span className="m">{displayName(p.author)} · {timeAgo(p.created_at)}</span>
              </span>
            </Link>)}
          </div>
          <div className="widget widget-pad">
            <h2>Topluluk</h2>
            <p>Play uygulamasının kapalı testinde karşılaştığın sorunları paylaş, diğer üyelerin sorularını yanıtla.</p>
            {newest?.username && <p>Yeni üye · <Link href={'/profil/' + newest.username}>{displayName(newest)}</Link></p>}
            <Link href="/kurallar">Forum kuralları →</Link>
          </div>
        </aside>
      </div>
    </>
  );
}
