'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import { signIn, signUp } from '@/lib/actions';
import type { ActionResult } from '@/lib/actions';

const initial: ActionResult = { ok: true };

export function SignInForm({ next, demo }: { next?: string; demo: boolean }) {
  const [visible, setVisible] = useState(false);
  const [state, action, pending] = useActionState(
    (_: ActionResult, formData: FormData) =>
      signIn(String(formData.get('email')), String(formData.get('password')), next),
    initial
  );

  return (
    <div className="auth-wrap">
      <h1 style={{ fontSize: 24, marginBottom: 4 }}>Tekrar hoş geldin</h1>
      <p className="hint" style={{ marginBottom: 18 }}>
        Hesabın yok mu? <Link href="/kayit">Kayıt ol</Link>
      </p>

      {demo && (
        <div className="ok-box">
          Demo modu açık. Aşağıdaki butona basman yeterli — örnek kullanıcıyla giriş yapılmış olur.
        </div>
      )}

      <form action={action} className="card card-pad">
        {state && !state.ok && <div className="error-box">{state.error}</div>}
        <label className="field">
          E-posta
          <input type="email" autoComplete="email" name="email" required placeholder="sen@ornek.com" />
        </label>
        <label className="field">
          Şifre
          <span className="password-field">
            <input type={visible ? 'text' : 'password'} name="password" autoComplete="current-password" required placeholder="••••••••" />
            <button type="button" aria-pressed={visible} onClick={() => setVisible(!visible)}>
              {visible ? 'Gizle' : 'Göster'}
            </button>
          </span>
        </label>
        <button className="btn btn-primary btn-block" type="submit" disabled={pending}>
          {pending ? 'Giriş yapılıyor…' : 'Giriş Yap'}
        </button>
      </form>
    </div>
  );
}

export function SignUpForm({ demo }: { demo: boolean }) {
  const [state, action, pending] = useActionState(
    async (_: ActionResult | null, formData: FormData): Promise<ActionResult> => {
      const pw = String(formData.get('password'));
      const pw2 = String(formData.get('password2'));
      if (pw !== pw2) return { ok: false, error: 'Şifreler eşleşmiyor.' };
      return signUp(String(formData.get('email')), pw, String(formData.get('username')));
    },
    null
  );

  return (
    <div className="auth-wrap">
      <h1 style={{ fontSize: 24, marginBottom: 4 }}>Hesap oluştur</h1>
      <p className="hint" style={{ marginBottom: 18 }}>
        Zaten hesabın var mı? <Link href="/giris">Giriş yap</Link>
      </p>

      {demo && (
        <div className="error-box">
          Demo modunda gerçek kayıt yapılamaz. Gerçek kayıt için <code>.env.local</code> dosyasına
          Supabase anahtarlarını girmen gerekiyor (KURULUM.md adımları).
        </div>
      )}

      <form action={action} className="card card-pad">
        {state && !state.ok && <div className="error-box">{state.error}</div>}
        {state?.ok && !demo && (
          <div className="ok-box">
            Kayıt tamam. E-postanı doğruladıktan sonra giriş yapabilirsin.
          </div>
        )}
        <label className="field">
          Kullanıcı adı
          <input name="username" autoComplete="username" required minLength={3} maxLength={24} placeholder="kullaniciadi" />
          <div className="hint">Profil adresin /profil/kullaniciadi şeklinde olacak.</div>
        </label>
        <label className="field">
          E-posta
          <input type="email" autoComplete="email" name="email" required placeholder="sen@ornek.com" />
        </label>
        <label className="field">
          Şifre
          <input type="password" name="password" autoComplete="new-password" required minLength={6} placeholder="En az 6 karakter" />
        </label>
        <label className="field">
          Şifre (tekrar)
          <input type="password" name="password2" autoComplete="new-password" required minLength={6} placeholder="Tekrar yaz" />
        </label>
        <button className="btn btn-primary btn-block" type="submit" disabled={pending}>
          {pending ? 'Oluşturuluyor…' : 'Hesap Oluştur'}
        </button>
      </form>
    </div>
  );
}
