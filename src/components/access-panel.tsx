import type { ReactNode } from 'react';

export default function AccessPanel({ children }: { children: ReactNode }) {
  return (
    <section className="access-panel">
      <div className="access-art">
        <div className="chat-art" aria-hidden="true">
          <div className="speech"><i/><i/><i/></div>
          <div className="answer"><i/></div>
        </div>
        <div>
          <strong>Play Forum</strong>
          <p>Kapalı testte neler keşfettin? Deneyimini paylaş, diğer test kullanıcılarıyla birlikte çözüm bul.</p>
        </div>
      </div>
      <div className="access-fields">{children}</div>
    </section>
  );
}
