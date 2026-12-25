/**
 * Yalnız JavaScript kapalıyken görünen not (<noscript>). Etkileşimli araçların başında durur;
 * JS açıkken tarayıcı içeriği hiç çizmez, düzen ve yerleşim kayması etkilenmez.
 */
export function JsGerekli({ arac, className }: { arac: string; className?: string }) {
  return <noscript><JsNotu arac={arac} className={className} /></noscript>;
}

/** Notun kendisi: zaten <noscript> içinde olan yedeklerde doğrudan kullanılır */
export function JsNotu({ arac, className = "mx-auto max-w-6xl px-4 pt-4" }: { arac: string; className?: string }) {
  return (
      <div className={className}>
        <p className="rounded-kose border border-metin bg-kart p-3 text-sm" data-js-gerekli>
          <b>{arac} JavaScript gerektirir.</b> Tarayıcında JavaScript kapalı görünüyor. Taban puanı ve başarı sırası tablolarına
          JavaScript olmadan da <a className="underline" href="/bolum/">bölüm</a>, <a className="underline" href="/universite/">üniversite</a> ve{" "}
          <a className="underline" href="/il/">şehir</a> sayfalarından ulaşabilirsin.
        </p>
      </div>
  );
}
