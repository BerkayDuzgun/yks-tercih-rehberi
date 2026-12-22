/**
 * Üniversite Yolu service worker (elle yazıldı, derleme adımı yok).
 * - Sayfalar: önce ağ; bağlantı yoksa önbellekteki sayfa, o da yoksa /cevrimdisi/.
 * - /_next/static, yazı tipleri, simgeler: adı içeriğe bağlı ya da değişmez → önce önbellek.
 * - /data/*.json?v=SÜRÜM: adres içerik sürümünü taşır → önce önbellek. Sürümler ASLA karıştırılmaz:
 *   say.json üniversiteyi ortak.json'daki sıra numarasıyla gösterir, farklı sürümler yanlış ad verir.
 * - Başka kaynaklar (reklam betiği dahil) hiç ele alınmaz ve önbelleğe girmez.
 */
const SURUM = "1", KABUK = `uy-kabuk-${SURUM}`, SAYFA = `uy-sayfa-${SURUM}`, VERI = `uy-veri-${SURUM}`;
const KOK = new URL(self.registration.scope).pathname;
const ONCEDEN = ["", "tercihlerim/", "hesapla/", "karsilastir/", "cevrimdisi/"].map((p) => KOK + p);

self.addEventListener("install", (e) => e.waitUntil((async () => {
  const sayfa = await caches.open(SAYFA), kabuk = await caches.open(KABUK), varlik = new Set();
  await Promise.all(ONCEDEN.map(async (p) => {
    const r = await fetch(p, { cache: "no-cache" });
    if (!r.ok) throw new Error(`${p}: ${r.status}`);
    const html = await r.clone().text();
    for (const m of html.matchAll(/\/_next\/static\/[^"'\\\s?<>)]+\.(?:js|css|woff2)/g)) varlik.add(KOK.slice(0, -1) + m[0]);
    await sayfa.put(p, r);
  }));
  await Promise.all([...varlik].map(async (a) => { const r = await fetch(a); if (r.ok) await kabuk.put(a, r); }));
  await self.skipWaiting();
})()));

self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const ad of await caches.keys()) if (ad.startsWith("uy-") && ![KABUK, SAYFA, VERI].includes(ad)) await caches.delete(ad);
  await self.clients.claim();
})()));

/** En eski kayıtları siler: önbellek sınırsız büyümez (önceden alınan sayfalar korunur) */
async function buda(ad, enCok) {
  const c = await caches.open(ad), k = (await c.keys()).filter((r) => !ONCEDEN.includes(new URL(r.url).pathname));
  for (const r of k.slice(0, Math.max(0, k.length - enCok))) await c.delete(r);
}
async function sayfaGetir(istek, yol) {
  const c = await caches.open(SAYFA);
  try {
    const r = await fetch(istek);
    if (r.ok && !r.redirected) { await c.put(yol, r.clone()); await buda(SAYFA, 40); }
    return r;
  } catch {
    return (await c.match(yol)) ?? (await c.match(`${KOK}cevrimdisi/`)) ?? Response.error();
  }
}
async function onbellektenGetir(istek, ad, enCok) {
  const c = await caches.open(ad), v = await c.match(istek);
  if (v) return v;
  const r = await fetch(istek);
  if (r.ok) {
    await c.put(istek, r.clone());
    // Veri dosyasının yeni sürümü geldiyse aynı dosyanın eski sürümleri silinir (eski veri yer kaplamasın)
    if (ad === VERI) { const y = new URL(istek.url ?? istek); for (const k of await c.keys()) { const x = new URL(k.url); if (x.pathname === y.pathname && x.search !== y.search) await c.delete(k); } }
    await buda(ad, enCok);
  }
  return r;
}
self.addEventListener("fetch", (e) => {
  const { request: q } = e, u = new URL(q.url);
  if (q.method !== "GET" || u.origin !== self.location.origin || !u.pathname.startsWith(KOK)) return;
  const yol = u.pathname.slice(KOK.length);
  if (q.mode === "navigate") e.respondWith(sayfaGetir(q, u.pathname));
  else if (yol.startsWith("_next/static/") || yol.startsWith("simge/")) e.respondWith(onbellektenGetir(q, KABUK, 250));
  else if (yol.startsWith("data/") && u.searchParams.has("v")) e.respondWith(onbellektenGetir(q, VERI, 18));
});
/** İlk ziyarette service worker devreye girmeden inen veri dosyaları: sayfa adreslerini bildirir */
self.addEventListener("message", (e) => {
  if (e.data?.tur !== "sakla" || !Array.isArray(e.data.adresler)) return;
  e.waitUntil(Promise.all(e.data.adresler.map(async (a) => {
    const u = new URL(a, self.location.origin);
    if (u.origin === self.location.origin && u.pathname.startsWith(`${KOK}data/`) && u.searchParams.has("v")) await onbellektenGetir(new Request(u), VERI, 18).catch(() => {});
  })));
});
