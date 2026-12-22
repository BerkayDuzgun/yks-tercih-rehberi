import { SITE } from "./site";
import { slug } from "./slug";

/** HTML metin kaçışı (öznitelik dahil) */
export const kac = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** goreli: adresler bulunulan sayfaya göre ("x/"); uzun dizin sayfalarında HTML ve RSC yükünü küçültür */
export const baglantilar = (o: [ad: string, adres: string][], goreli = false) => o.map(([ad, a]) => `<li><a href=${goreli ? "" : SITE.base}${a}>${kac(ad)}</a>`).join("");

/**
 * Dizin listesinin RSC'de taşınan sıkı biçimi: "Ad^Ad|adres^…". Adres slug(ad)/ ise yazılmaz.
 * HTML dizesi RSC'de her < ve > için \u003c / \u003e (6 bayt) taşıyordu; bu biçimde kaçış gerekmez.
 */
const OGE = "^", ALAN = "|";
export function sikistir(o: [ad: string, adres: string][]): string {
  return o.map(([ad, a]) => {
    if (ad.includes(OGE) || ad.includes(ALAN) || a.includes(OGE)) throw new Error(`Ayraç içeren bağlantı: ${ad} ${a}`);
    return a === `${slug(ad)}/` ? ad : `${ad}${ALAN}${a}`;
  }).join(OGE);
}
export const coz = (v: string): [string, string][] =>
  v ? v.split(OGE).map((x): [string, string] => { const i = x.indexOf(ALAN); return i < 0 ? [x, `${slug(x)}/`] : [x.slice(0, i), x.slice(i + 1)]; }) : [];
