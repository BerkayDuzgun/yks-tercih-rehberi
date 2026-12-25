import type { ReactNode } from "react";

/**
 * Siteden çıkan bağlantı (ÖSYM, YÖK, politika sayfaları): yeni sekmede açılır, yanında görünür bir ok işareti
 * ve ekran okuyucu için "yeni sekmede açılır" notu taşır. Kardeş siteler bunu kullanmaz, aynı sekmede açılır.
 */
export function DisBaglanti({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener" className={className} data-dis>
      {children}
      <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false" className="ml-0.5 inline-block size-[0.7em] align-[0.1em]">
        <path d="M4.5 2H10V7.5M10 2L3 9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
      </svg>
      <span className="sr-only"> (yeni sekmede açılır)</span>
    </a>
  );
}
