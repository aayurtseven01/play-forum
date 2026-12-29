import TopicList from '@/components/topic-list';
import { listTopics, listCategories } from '@/lib/data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Arama' };

type Search = { q?: string; kategori?: string; sort?: string; sayfa?: string };

export default async function SearchPage({searchParams}: {searchParams: Promise<Search>}) {
  const params = await searchParams;
  const query = typeof params.q === 'string' ? params.q.trim().slice(0,120) : '';
  const sort = params.sort === 'populer' || params.sort === 'aktif' ? params.sort : 'yeni';
  const page = Math.max(1, Math.min(100000, Math.floor(Number(params.sayfa)) || 1));
  const categories = await listCategories();
  const slug = categories.find(c => c.slug === params.kategori)?.slug;
  const topics = query ? await listTopics({q:query, categorySlug:slug, sort, offset:(page-1)*20, limit:21}) : [];
  const href = (n: number) => '/ara?' + new URLSearchParams({q:query, kategori:slug || '', sort, sayfa:String(n)});
  return <>
    <h1>Forumda ara</h1>
    <form className="search-filters card" action="/ara" key={href(page)}>
      <label className="field">Başlık veya içerik<input name="q" defaultValue={query} required maxLength={120}/></label>
      <label className="field">Kategori<select name="kategori" defaultValue={slug || ''}>
        <option value="">Tüm kategoriler</option>
        {categories.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}
      </select></label>
      <label className="field">Sıralama<select name="sort" defaultValue={sort}>
        <option value="yeni">En yeni</option><option value="aktif">Son etkinlik</option><option value="populer">Popüler</option>
      </select></label>
      <button className="btn btn-primary">Ara</button>
    </form>
    {query && (topics.length ? <TopicList topics={topics.slice(0,20)} /> :
      <div className="empty">Bu aramada sonuç bulunamadı. Farklı bir kelime veya kategori dene.</div>)}
    {(page > 1 || topics.length > 20) && <nav className="pager">
      {page > 1 && <a href={href(page-1)}>← Önceki</a>} Sayfa {page}
      {topics.length > 20 && <a href={href(page+1)}>Sonraki →</a>}
    </nav>}
  </>;
}
