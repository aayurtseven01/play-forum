import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

type CookieSet = { name: string; value: string; options?: Record<string, unknown> };

/** Giriş yapmadan görülebilen sayfalar — diğer HER SAYFA üye gerektirir */
const PUBLIC = ['/giris', '/kayit', '/gizlilik', '/sifre', '/kurallar', '/yardim'];

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return response; // demo modu: çerez işi yok

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: CookieSet[]) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      }
    }
  });

  // Supabase'in e-posta bağlantısındaki tek kullanımlık kodu oturuma dönüştür.
  const path = request.nextUrl.pathname;
  const code = request.nextUrl.searchParams.get('code');
  if (code && (path === '/ayarlar' || path === '/')) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    const target = request.nextUrl.clone();
    target.search = '';
    if (error) {
      target.pathname = path === '/ayarlar' ? '/sifre' : '/giris';
      target.searchParams.set('baglanti', 'gecersiz');
    }
    const result = NextResponse.redirect(target);
    response.cookies.getAll().forEach(cookie => result.cookies.set(cookie));
    return result;
  }

  // Oturumu tazele + kullanıcıyı al
  const {
    data: { user }
  } = await supabase.auth.getUser();

  const isPublic = PUBLIC.includes(path);

  // Üye olmayan hiç bir içeriği göremez
  if (!user && !isPublic) {
    const redirect = request.nextUrl.clone();
    redirect.pathname = '/giris';
    redirect.searchParams.set('next', path);
    return NextResponse.redirect(redirect);
  }

  if (user && (path === '/giris' || path === '/kayit')) {
    const redirect = request.nextUrl.clone();
    redirect.pathname = '/';
    redirect.search = '';
    return NextResponse.redirect(redirect);
  }

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|svg|ico)$).*)']
};
