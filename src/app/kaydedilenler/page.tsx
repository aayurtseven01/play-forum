import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/data';
import { SavedTopics } from '@/components/bookmarks';

export const metadata = { title: 'Kaydettiklerim' };

export default async function SavedPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/giris?next=/kaydedilenler');
  return <>
    <h1>Kaydettiklerim</h1>
    <p>Bu tarayıcıda hesabına kaydettiğin konular.</p>
    <SavedTopics userId={user.id} />
  </>;
}
