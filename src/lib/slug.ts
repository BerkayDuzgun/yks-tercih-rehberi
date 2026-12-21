/** Açılış sayfası adresleri: /universite/[slug]/ ve /bolum/[slug]/ (istemci ve sunucu aynı işlevi kullanır) */
export const slug = (s: string) =>
  s.replace(/[İIı]/g, "i").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
/** "Psikoloji (İngilizce) (%50 İndirimli)" → "Psikoloji" */
export const bolumAdi = (ad: string) => ad.replace(/\s*\(.*$/, "").trim();
