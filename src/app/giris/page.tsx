import AccessPanel from '@/components/access-panel';
import Link from 'next/link';
import { SignInForm } from '@/components/auth-form';
import { isDemoEnv } from '@/lib/data';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Giriş Yap' };

export default async function LoginPage({
  searchParams
}: {
  searchParams: Promise<{ next?: string; baglanti?: string }>;
}) {
  const { next, baglanti } = await searchParams;
  return (
    <AccessPanel>
      {baglanti === 'gecersiz' && (
        <p role="alert" className="error-box">Bağlantı doğrulanamadı. İşlemi başlattığın tarayıcıda tekrar dene.</p>
      )}
      <SignInForm next={next} demo={isDemoEnv()} />
      <p style={{ textAlign: 'right', marginTop: 14 }}>
        <Link href="/sifre" style={{ fontSize: 13.5, color: 'var(--muted)' }}>
          Şifremi unuttum
        </Link>
      </p>
    </AccessPanel>
  );
}
