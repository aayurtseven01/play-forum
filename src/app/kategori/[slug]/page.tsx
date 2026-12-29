import Link from 'next/link';
import TopicList from '@/components/topic-list';
import { getCategoryBySlug, listTopics, type TopicSort } from '@/lib/data';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = await getCategoryBySlug(slug);
  return { title: cat?.name ?? 'Kategori' };
}

const SORTS: { id: TopicSort; label: string }[] = [
  { id: 'yeni', label: 'Son' },
  { id: 'aktif', label: 'Aktif' },
  { id: 'populer', label: 'En İyi' }
];

export default async function CategoryPage({
  params,
  searchParams
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ sort?: string; sayfa?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const cat = await getCategoryBySlug(slug);
  if (!cat) notFound();

  const active = (SORTS.find((s) => s.id === sp.sort)?.id ?? 'yeni') as TopicSort;
  const page = Math.max(1, Math.min(100000, Math.floor(Number(sp.sayfa)) || 1));
  const topics = await listTopics({ categorySlug: slug, sort: active, publicOnly: true, offset: (page - 1) * 20, limit: 21 });
  const href = (n: number) => `/kategori/${slug}?sort=${active}&sayfa=${n}`;

  return (
    <>
      <div className="card card-pad" style={{ marginBlock: 20, flexWrap: 'wrap', display: 'flex', gap: 14, alignItems: 'center' }}>
        <span className="cat-bar" style={{ background: cat.color ?? '#919191', width: 12, height: 34, borderRadius: 4 }} />
        <div>
          <h1 style={{ fontSize: 22, margin: 0 }}>{cat.name}</h1>
          <div style={{ color: 'var(--muted)', fontSize: 13.5 }}>{cat.description}</div>
        </div>
        <Link className="btn btn-primary btn-sm" style={{marginLeft:'auto'}} href={'/yeni-konu?kategori=' + encodeURIComponent(slug)}>＋ Yeni konu</Link>
      </div>

      <nav className="nav-pills">
        {SORTS.map((s) => (
          <Link
            key={s.id}
            href={s.id === 'yeni' ? `/kategori/${slug}` : `/kategori/${slug}?sort=${s.id}`}
            className={s.id === active ? 'active' : ''}
          >
            {s.label}
          </Link>
        ))}
      </nav>

      <TopicList topics={topics.slice(0,20)} />
      {(page > 1 || topics.length > 20) && <nav className="pager">
        {page > 1 && <Link href={href(page - 1)}>← Önceki</Link>}
        Sayfa {page}
        {topics.length > 20 && <Link href={href(page + 1)}>Sonraki →</Link>}
      </nav>}
    </>
  );
}
