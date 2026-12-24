#!/usr/bin/env node
/**
 * Bağımsız ikinci ayrıştırıcı (REKLAM.md "3. Doğruluk").
 *
 * Yayımlanan public/data/{tyt,say,ea,soz,dil}.json ve hesap.json içindeki her sayısal alanı ham ÖSYM
 * dosyalarından, parse_and_build.py / hesap_build.py'den FARKLI bir yolla yeniden okur ve karşılaştırır:
 *   - .xlsx : openpyxl yok. ZIP merkez dizini elle okunur, zlib.inflateRawSync ile açılır,
 *             xl/sharedStrings.xml + xl/worksheets/sheet1.xml düzenli ifadelerle ayrıştırılır.
 *   - .xls  : xlrd yok. Küçük bir CFB (OLE2) okuyucusu Workbook akışını çıkarır; BIFF8 kayıtları
 *             (SST+CONTINUE, LABELSST, LABEL, NUMBER, RK, MULRK, FORMULA/STRING) elle çözülür.
 *   - .pdf  : pymupdf yok. Nesneler ve nesne akışları (ObjStm) elle bulunur, içerik akışları
 *             zlib.inflateSync ile açılır, metin işleçleri (Tj/TJ/'/") ToUnicode CMap ile çözülür,
 *             parçalar y koordinatına göre satırlara toplanır.
 * Sütunlar sabit indeksle değil başlık metniyle bulunur. Hiçbir dosya değiştirilmez; yalnızca
 * data/DOGRULAMA.md yazılır. İnternete istek atılmaz.
 *
 * Çalıştırma: node scripts/dogrula_bagimsiz.mjs        (fark varsa çıkış kodu 1)
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const RAW = path.join(ROOT, "data/raw"), PUB = path.join(ROOT, "public/data");
const TARIH = "2026-12-21";
const TOHUM = 20261221;

// ====================================================================== XLSX
function zipAc(file) {
  const b = fs.readFileSync(file);
  let e = b.length - 22;
  while (e >= 0 && b.readUInt32LE(e) !== 0x06054b50) e--;
  if (e < 0) throw new Error(`${file}: ZIP sonu bulunamadı`);
  const n = b.readUInt16LE(e + 10);
  let p = b.readUInt32LE(e + 16);
  const girdiler = new Map();
  for (let i = 0; i < n; i++) {
    if (b.readUInt32LE(p) !== 0x02014b50) throw new Error("ZIP merkez dizini bozuk");
    const yontem = b.readUInt16LE(p + 10), boy = b.readUInt32LE(p + 20), nl = b.readUInt16LE(p + 28),
      xl = b.readUInt16LE(p + 30), cl = b.readUInt16LE(p + 32), off = b.readUInt32LE(p + 42);
    const ad = b.toString("utf8", p + 46, p + 46 + nl);
    girdiler.set(ad, () => {
      const ln = b.readUInt16LE(off + 26), lx = b.readUInt16LE(off + 28), bas = off + 30 + ln + lx;
      const d = b.subarray(bas, bas + boy);
      return yontem === 0 ? d : zlib.inflateRawSync(d);
    });
    p += 46 + nl + xl + cl;
  }
  return girdiler;
}
const xmlCoz = (s) => s.replace(/&(lt|gt|amp|quot|apos|#x[0-9a-fA-F]+|#\d+);/g, (_, k) =>
  ({ lt: "<", gt: ">", amp: "&", quot: '"', apos: "'" })[k] ??
  String.fromCodePoint(k[1] === "x" ? parseInt(k.slice(2), 16) : parseInt(k.slice(1), 10)));
const sutunNo = (h) => [...h].reduce((s, c) => s * 26 + c.charCodeAt(0) - 64, 0) - 1;
export const sutunHarf = (i) => { let s = ""; for (i++; i > 0; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + ((i - 1) % 26)) + s; return s; };

/** İlk çalışma sayfası → { satirlar: Map<excelSatırNo, hücre[]> } (hücre: string | number) */
export function xlsxOku(file) {
  const z = zipAc(file);
  const ss = [];
  if (z.has("xl/sharedStrings.xml")) {
    const x = z.get("xl/sharedStrings.xml")().toString("utf8");
    for (const m of x.matchAll(/<si>([\s\S]*?)<\/si>/g)) {
      const govde = m[1].replace(/<rPh[\s\S]*?<\/rPh>/g, "");
      ss.push([...govde.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((t) => xmlCoz(t[1])).join(""));
    }
  }
  const wb = z.get("xl/workbook.xml")().toString("utf8");
  const rels = z.get("xl/_rels/workbook.xml.rels")().toString("utf8");
  const ilk = wb.match(/<sheet\b[^>]*r:id="([^"]+)"/)[1];
  const hedef = rels.match(new RegExp(`<Relationship\\b[^>]*Id="${ilk}"[^>]*Target="([^"]+)"`))?.[1]
    ?? rels.match(new RegExp(`<Relationship\\b[^>]*Target="([^"]+)"[^>]*Id="${ilk}"`))[1];
  const sayfa = z.get("xl/" + hedef.replace(/^\/?xl\//, ""))().toString("utf8");
  const satirlar = new Map();
  for (const r of sayfa.matchAll(/<row\b[^>]*\br="(\d+)"[^>]*?(?:\/>|>([\s\S]*?)<\/row>)/g)) {
    const hucreler = [];
    for (const c of (r[2] ?? "").matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const ref = c[1].match(/\br="([A-Z]+)\d+"/)[1], tip = c[1].match(/\bt="([^"]+)"/)?.[1] ?? "n";
      const ic = c[2] ?? "", v = ic.match(/<v>([\s\S]*?)<\/v>/)?.[1];
      let deger;
      if (tip === "s") deger = ss[+v];
      else if (tip === "inlineStr") deger = [...ic.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((t) => xmlCoz(t[1])).join("");
      else if (tip === "str" || tip === "e") deger = v == null ? undefined : xmlCoz(v);
      else if (tip === "b") deger = v === "1";
      else deger = v == null ? undefined : Number(v);
      if (deger !== undefined) hucreler[sutunNo(ref)] = deger;
    }
    satirlar.set(+r[1], hucreler);
  }
  return satirlar;
}

// ====================================================================== XLS (CFB + BIFF8)
function cfbAkisi(file, adlar = ["Workbook", "Book"]) {
  const b = fs.readFileSync(file);
  if (b.readUInt32LE(0) !== 0xe011cfd0) throw new Error(`${file}: CFB imzası yok`);
  const ss = 1 << b.readUInt16LE(30), mss = 1 << b.readUInt16LE(32), sek = (i) => 512 + i * ss;
  const nFat = b.readUInt32LE(44), dirBas = b.readUInt32LE(48), miniEsik = b.readUInt32LE(56), miniFatBas = b.readUInt32LE(60);
  let difBas = b.readUInt32LE(68);
  const nDif = b.readUInt32LE(72), fatSek = [];
  for (let i = 0; i < 109 && fatSek.length < nFat; i++) fatSek.push(b.readUInt32LE(76 + i * 4));
  for (let k = 0; k < nDif && fatSek.length < nFat; k++) {
    const o = sek(difBas);
    for (let i = 0; i < ss / 4 - 1 && fatSek.length < nFat; i++) fatSek.push(b.readUInt32LE(o + i * 4));
    difBas = b.readUInt32LE(o + ss - 4);
  }
  const fat = [];
  for (const s of fatSek) for (let i = 0; i < ss / 4; i++) fat.push(b.readUInt32LE(sek(s) + i * 4));
  const zincir = (bas) => { const o = []; for (let s = bas; s < 0xfffffffa; s = fat[s]) { o.push(s); if (o.length > fat.length) throw new Error("FAT döngüsü"); } return o; };
  const oku = (bas, boy) => Buffer.concat(zincir(bas).map((s) => b.subarray(sek(s), sek(s) + ss))).subarray(0, boy);
  const dir = Buffer.concat(zincir(dirBas).map((s) => b.subarray(sek(s), sek(s) + ss)));
  const g = [];
  for (let o = 0; o + 128 <= dir.length; o += 128) {
    const nl = dir.readUInt16LE(o + 64);
    if (nl) g.push({ ad: dir.toString("utf16le", o, o + nl - 2), tip: dir[o + 66], bas: dir.readUInt32LE(o + 116), boy: dir.readUInt32LE(o + 120) });
  }
  const e = g.find((x) => adlar.includes(x.ad));
  if (!e) throw new Error(`${file}: Workbook akışı yok`);
  if (e.boy >= miniEsik) return oku(e.bas, e.boy);
  const kok = g.find((x) => x.tip === 5), mini = oku(kok.bas, kok.boy), mfat = [];
  for (const s of zincir(miniFatBas)) for (let i = 0; i < ss / 4; i++) mfat.push(b.readUInt32LE(sek(s) + i * 4));
  const p = [];
  for (let s = e.bas; s < 0xfffffffa; s = mfat[s]) p.push(mini.subarray(s * mss, (s + 1) * mss));
  return Buffer.concat(p).subarray(0, e.boy);
}

/** BIFF8 ilk çalışma sayfası → satır dizisi (0 tabanlı) */
export function xlsOku(file) {
  const w = cfbAkisi(file), kay = [];
  for (let o = 0; o + 4 <= w.length;) { const t = w.readUInt16LE(o), n = w.readUInt16LE(o + 2); kay.push([t, w.subarray(o + 4, o + 4 + n), o]); o += 4 + n; }
  const sst = [], sayfalar = [];
  for (let i = 0; i < kay.length; i++) {
    const [t, d] = kay[i];
    if (t === 0x85 && d[5] === 0) sayfalar.push(d.readUInt32LE(0)); // BOUNDSHEET, çalışma sayfası
    if (t !== 0xfc) continue; // SST
    const par = [d];
    while (kay[i + 1]?.[0] === 0x3c) par.push(kay[++i][1]); // CONTINUE
    let pi = 0, p = 8;
    const toplam = d.readUInt32LE(4);
    for (let k = 0; k < toplam; k++) {
      if (p >= par[pi].length) { pi++; p = 0; }
      let seg = par[pi];
      const cch = seg.readUInt16LE(p);
      let bayrak = seg[p + 2]; p += 3;
      let rt = 0, ext = 0;
      if (bayrak & 8) { rt = seg.readUInt16LE(p); p += 2; }
      if (bayrak & 4) { ext = seg.readInt32LE(p); p += 4; }
      let s = "", kalan = cch;
      while (kalan > 0) {
        if (p >= par[pi].length) { pi++; bayrak = par[pi][0]; p = 1; } // CONTINUE'da dizgi yeni bayrak baytıyla sürer
        seg = par[pi];
        const genis = bayrak & 1, yer = Math.floor((seg.length - p) / (genis ? 2 : 1)), al = Math.min(yer, kalan);
        s += genis ? seg.toString("utf16le", p, p + al * 2) : seg.toString("latin1", p, p + al);
        p += al * (genis ? 2 : 1); kalan -= al;
      }
      let atla = rt * 4 + ext;
      while (atla > 0) { if (p >= par[pi].length) { pi++; p = 0; } const a = Math.min(atla, par[pi].length - p); p += a; atla -= a; }
      sst.push(s);
    }
  }
  const satir = [], koy = (r, c, v) => { (satir[r] ??= [])[c] = v; };
  const rk = (x) => {
    let v;
    if (x & 2) v = x >> 2;
    else { const bb = Buffer.alloc(8); bb.writeInt32LE(x & 0xfffffffc, 4); v = bb.readDoubleLE(0); }
    return x & 1 ? v / 100 : v;
  };
  let i = kay.findIndex((x) => x[2] === sayfalar[0]), formul = null;
  for (i++; i < kay.length; i++) {
    const [t, d] = kay[i];
    if (t === 0x0a) break; // EOF
    if (t === 0xfd) koy(d.readUInt16LE(0), d.readUInt16LE(2), sst[d.readUInt32LE(6)]);
    else if (t === 0x203) koy(d.readUInt16LE(0), d.readUInt16LE(2), d.readDoubleLE(6));
    else if (t === 0x27e) koy(d.readUInt16LE(0), d.readUInt16LE(2), rk(d.readInt32LE(6)));
    else if (t === 0xbd) { const r = d.readUInt16LE(0); let c = d.readUInt16LE(2); for (let o = 4; o + 6 <= d.length - 2; o += 6) koy(r, c++, rk(d.readInt32LE(o + 2))); }
    else if (t === 0x204) { const n = d.readUInt16LE(6), f = d[8]; koy(d.readUInt16LE(0), d.readUInt16LE(2), f & 1 ? d.toString("utf16le", 9, 9 + 2 * n) : d.toString("latin1", 9, 9 + n)); }
    else if (t === 0x06) { const r = d.readUInt16LE(0), c = d.readUInt16LE(2); if (d.readUInt16LE(12) !== 0xffff) koy(r, c, d.readDoubleLE(6)); else if (d[6] === 0) formul = [r, c]; }
    else if (t === 0x207 && formul) { const n = d.readUInt16LE(0), f = d[2]; koy(...formul, f & 1 ? d.toString("utf16le", 3, 3 + 2 * n) : d.toString("latin1", 3, 3 + n)); formul = null; }
  }
  return satir;
}

// ====================================================================== PDF
const BOSLUK = new Set([0, 9, 10, 12, 13, 32]), AYRAC = new Set([..."()<>[]{}/%"].map((c) => c.charCodeAt(0)));
class Ref { constructor(n) { this.n = n; } }
class Ad { constructor(s) { this.s = s; } }
function pdfDeger(b, p) {
  const atla = () => { for (;;) { while (p < b.length && BOSLUK.has(b[p])) p++; if (b[p] === 37) { while (p < b.length && b[p] !== 10 && b[p] !== 13) p++; } else break; } };
  const sozcuk = () => { const s = p; while (p < b.length && !BOSLUK.has(b[p]) && !AYRAC.has(b[p])) p++; return b.toString("latin1", s, p); };
  const deger = () => {
    atla();
    const c = b[p];
    if (c === 47) { p++; return new Ad(sozcuk().replace(/#([0-9a-fA-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16)))); }
    if (c === 60 && b[p + 1] === 60) { p += 2; const d = {}; for (;;) { atla(); if (b[p] === 62 && b[p + 1] === 62) { p += 2; return d; } const k = deger(); d[k.s] = deger(); } }
    if (c === 60) { p++; let h = ""; while (b[p] !== 62) { const ch = String.fromCharCode(b[p++]); if (/[0-9a-fA-F]/.test(ch)) h += ch; } p++; return Buffer.from(h.length % 2 ? h + "0" : h, "hex"); }
    if (c === 40) {
      p++; let der = 1; const o = [];
      for (;;) {
        let ch = b[p++];
        if (ch === 92) {
          ch = b[p++];
          const es = { 110: 10, 114: 13, 116: 9, 98: 8, 102: 12 };
          if (es[ch] !== undefined) o.push(es[ch]);
          else if (ch >= 48 && ch <= 55) { let v = ch - 48; for (let k = 0; k < 2 && b[p] >= 48 && b[p] <= 55; k++) v = v * 8 + b[p++] - 48; o.push(v & 255); }
          else if (ch === 13) { if (b[p] === 10) p++; } else if (ch !== 10) o.push(ch);
          continue;
        }
        if (ch === 40) der++;
        if (ch === 41 && --der === 0) return Buffer.from(o);
        o.push(ch);
      }
    }
    if (c === 91) { p++; const a = []; for (;;) { atla(); if (b[p] === 93) { p++; return a; } a.push(deger()); } }
    const t = sozcuk();
    if (t === "") { p++; return null; }
    if (/^[+-]?(\d+\.?\d*|\.\d+)$/.test(t)) {
      const geri = p; atla(); const t2 = sozcuk();
      if (/^\d+$/.test(t) && /^\d+$/.test(t2)) { atla(); if (b[p] === 82 && (p + 1 >= b.length || BOSLUK.has(b[p + 1]) || AYRAC.has(b[p + 1]))) { p++; return new Ref(+t); } }
      p = geri; return +t;
    }
    if (t === "true") return true;
    if (t === "false") return false;
    if (t === "null") return null;
    return { op: t };
  };
  const v = deger();
  return [v, p];
}
class Pdf {
  constructor(file) {
    const b = this.b = fs.readFileSync(file), s = b.toString("latin1");
    this.konum = new Map(); this.onbellek = new Map(); this.akisIci = new Map(); this.trailer = [];
    for (const m of s.matchAll(/(?:^|[\r\n\s])(\d+)\s+(\d+)\s+obj\b/g)) this.konum.set(+m[1], m.index + m[0].length);
    for (const m of s.matchAll(/trailer\s*<</g)) this.trailer.push(pdfDeger(b, m.index + 7)[0]);
    for (const [n] of this.konum) {
      const o = this.ham(n);
      if (o?.dict?.Type?.s === "XRef") this.trailer.push(o.dict);
      if (o?.dict?.Type?.s !== "ObjStm") continue;
      const d = this.akis(o), F = o.dict.First, bas = d.toString("latin1", 0, F).trim().split(/\s+/).map(Number);
      for (let i = 0; i < o.dict.N; i++) if (!this.konum.has(bas[2 * i])) this.akisIci.set(bas[2 * i], [d, F + bas[2 * i + 1]]);
    }
  }
  ham(n) {
    if (this.onbellek.has(n)) return this.onbellek.get(n);
    let r = null;
    if (this.konum.has(n)) {
      const b = this.b, [v, p] = pdfDeger(b, this.konum.get(n));
      let q = p; while (BOSLUK.has(b[q])) q++;
      if (b.toString("latin1", q, q + 6) === "stream") {
        q += 6; if (b[q] === 13) q++; if (b[q] === 10) q++;
        let len = v.Length instanceof Ref ? this.al(v.Length) : v.Length;
        if (typeof len !== "number" || b.toString("latin1", q + len, q + len + 30).indexOf("endstream") < 0) len = b.indexOf("endstream", q) - q;
        r = { dict: v, data: b.subarray(q, q + len) };
      } else r = v;
    } else if (this.akisIci.has(n)) { const [d, at] = this.akisIci.get(n); r = pdfDeger(d, at)[0]; }
    this.onbellek.set(n, r);
    return r;
  }
  al(v) { for (let k = 0; v instanceof Ref && k < 20; k++) v = this.ham(v.n); return v; }
  akis(o) {
    o = this.al(o);
    let d = o.data, f = this.al(o.dict.Filter);
    for (const x of f == null ? [] : Array.isArray(f) ? f : [f]) {
      const ad = this.al(x).s;
      if (ad !== "FlateDecode") throw new Error("desteklenmeyen PDF filtresi " + ad);
      try { d = zlib.inflateSync(d); } catch { d = zlib.inflateSync(d, { finishFlush: zlib.constants.Z_SYNC_FLUSH }); }
    }
    return d;
  }
  sayfalar() {
    const kok = this.al(this.trailer.map((t) => t.Root).find(Boolean)), o = [];
    const gez = (d, kaynak) => { d = this.al(d); const k = d.Resources ?? kaynak; if (d.Type?.s === "Pages") for (const x of this.al(d.Kids)) gez(x, k); else o.push({ d, kaynak: k }); };
    gez(kok.Pages, null);
    return o;
  }
}
const WIN = { 0x80: 0x20ac, 0x82: 0x201a, 0x84: 0x201e, 0x85: 0x2026, 0x91: 0x2018, 0x92: 0x2019, 0x93: 0x201c, 0x94: 0x201d, 0x95: 0x2022, 0x96: 0x2013, 0x97: 0x2014 };
function cmapOku(buf) {
  const s = buf.toString("latin1"), m = new Map(), uni = (h) => Buffer.from(h, "hex").swap16().toString("utf16le");
  for (const blk of s.matchAll(/beginbfchar([\s\S]*?)endbfchar/g))
    for (const x of blk[1].matchAll(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]*)>/g)) m.set(parseInt(x[1], 16), uni(x[2]));
  for (const blk of s.matchAll(/beginbfrange([\s\S]*?)endbfrange/g))
    for (const x of blk[1].matchAll(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>\s*(<[0-9a-fA-F]*>|\[[^\]]*\])/g)) {
      const a = parseInt(x[1], 16), z = parseInt(x[2], 16);
      if (x[3][0] === "[") { const l = [...x[3].matchAll(/<([0-9a-fA-F]*)>/g)].map((y) => y[1]); for (let c = a; c <= z; c++) m.set(c, uni(l[c - a])); }
      else { const t = x[3].slice(1, -1), bn = parseInt(t.slice(-4), 16); for (let c = a; c <= z; c++) m.set(c, uni(t.slice(0, -4) + (bn + c - a).toString(16).padStart(4, "0"))); }
    }
  return m;
}
/** Sayfadaki metin parçaları {x, y, s} */
function sayfaParcalari(pdf, sayfa) {
  const fontlar = new Map(), parca = [];
  const font = (kaynak, ad) => {
    const fd = pdf.al(pdf.al(pdf.al(kaynak)?.Font)?.[ad]);
    if (!fd) return (b) => b.toString("latin1");
    if (fontlar.has(fd)) return fontlar.get(fd);
    let f;
    if (fd.ToUnicode) {
      const m = cmapOku(pdf.akis(fd.ToUnicode)), w = fd.Subtype?.s === "Type0" ? 2 : 1;
      f = (b) => { let s = ""; for (let i = 0; i + w <= b.length; i += w) { const c = w === 2 ? b.readUInt16BE(i) : b[i]; s += m.get(c) ?? (w === 1 ? String.fromCharCode(c) : ""); } return s; };
    } else f = (b) => [...b].map((c) => String.fromCharCode(WIN[c] ?? c)).join("");
    fontlar.set(fd, f);
    return f;
  };
  const carp = (a, b) => [a[0] * b[0] + a[1] * b[2], a[0] * b[1] + a[1] * b[3], a[2] * b[0] + a[3] * b[2], a[2] * b[1] + a[3] * b[3], a[4] * b[0] + a[5] * b[2] + b[4], a[4] * b[1] + a[5] * b[3] + b[5]];
  const calistir = (veri, kaynak, ctm0, derinlik) => {
    let p = 0, yigin = [], ctm = ctm0, gs = [], tm = [1, 0, 0, 1, 0, 0], tlm = tm, f = null, TL = 0;
    while (p < veri.length) {
      let v;
      try { [v, p] = pdfDeger(veri, p); } catch { break; }
      if (!(v && v.op)) { yigin.push(v); continue; }
      const op = v.op, a = yigin; yigin = [];
      if (op === "BI") { const e = veri.indexOf("EI", p); p = e < 0 ? veri.length : e + 2; }
      else if (op === "q") gs.push(ctm);
      else if (op === "Q") ctm = gs.pop() ?? ctm0;
      else if (op === "cm") ctm = carp(a.slice(-6), ctm);
      else if (op === "BT") tm = tlm = [1, 0, 0, 1, 0, 0];
      else if (op === "Tm") tm = tlm = a.slice(-6);
      else if (op === "Td" || op === "TD") { if (op === "TD") TL = -a[1]; tm = tlm = carp([1, 0, 0, 1, a[0], a[1]], tlm); }
      else if (op === "TL") TL = a[0];
      else if (op === "T*") tm = tlm = carp([1, 0, 0, 1, 0, -TL], tlm);
      else if (op === "Tf") f = font(kaynak, a[0].s);
      else if (op === "Tj" || op === "TJ" || op === "'" || op === '"') {
        if (op === "'" || op === '"') tm = tlm = carp([1, 0, 0, 1, 0, -TL], tlm);
        let s = "";
        for (const x of op === "TJ" ? a[0] : [a[a.length - 1]]) if (Buffer.isBuffer(x)) s += f ? f(x) : x.toString("latin1"); else if (typeof x === "number" && x < -200) s += " ";
        const m = carp(tm, ctm);
        parca.push({ x: m[4], y: m[5], s });
      } else if (op === "Do" && derinlik < 3) {
        const xo = pdf.al(pdf.al(pdf.al(kaynak)?.XObject)?.[a[0].s]);
        if (xo?.dict?.Subtype?.s === "Form") calistir(pdf.akis(xo), xo.dict.Resources ?? kaynak, carp(xo.dict.Matrix ?? [1, 0, 0, 1, 0, 0], ctm), derinlik + 1);
      }
    }
  };
  let ic = pdf.al(sayfa.d.Contents);
  ic = Array.isArray(ic) ? ic : [sayfa.d.Contents];
  calistir(Buffer.concat(ic.flatMap((c) => [pdf.akis(c), Buffer.from("\n")])), sayfa.kaynak, [1, 0, 0, 1, 0, 0], 0);
  return parca;
}
/** Parçaları satırlara topla: y farkı ≤ 2 birim aynı satır; satır içi x sırası */
function satirlar(parca) {
  const o = [];
  for (const f of parca.filter((x) => x.s.trim()).sort((a, b) => b.y - a.y || a.x - b.x)) {
    const l = o.find((L) => Math.abs(L.y - f.y) <= 2);
    if (l) l.f.push(f); else o.push({ y: f.y, f: [f] });
  }
  return o.sort((a, b) => b.y - a.y).map((L) => L.f.sort((a, b) => a.x - b.x).map((f) => f.s.trim()));
}

// ====================================================================== ham kaynak → beklenen değerler
/** "Sayı mı?" kuralı: hücre sayıysa kendisi; metinse yalnızca 123 / 123,45 / 123.45 biçimi; aksi null */
function sayi(v, tam = false) {
  let x = null;
  if (typeof v === "number" && Number.isFinite(v)) x = v;
  else if (typeof v === "string" && /^\d+([.,]\d+)?$/.test(v.trim())) x = Number(v.trim().replace(",", "."));
  return x == null ? null : tam ? Math.trunc(x) : x;
}
const normal = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const kodMu = (s) => /^\d{9}$/.test(s);
function hucreKod(v) { const s = typeof v === "number" ? String(Math.trunc(v)) : normal(v).replace(/\.0+$/, ""); return kodMu(s) ? s : null; }

/** yks{yil}_puan_tablo{3,4}.xlsx → kod → { dosya, satir, sutun{...}, degerler } */
function puanTablolari(yil) {
  const out = new Map();
  for (const t of [3, 4]) {
    const dosya = `yks${yil}_puan_tablo${t}.xlsx`, rows = xlsxOku(path.join(RAW, dosya));
    // Başlıkları metinle bul: üst satırda "Genel Kontenjan" grubu, alt satırda o grubun içindeki alt başlıklar
    const bas = {}, buyuk = (v) => normal(v).toLocaleUpperCase("tr");
    const ust = [...rows].find(([rn, r]) => rn <= 5 && r.some((v) => buyuk(v) === "GENEL KONTENJAN"));
    if (!ust) throw new Error(`${dosya}: "Genel Kontenjan" başlığı yok`);
    const g = ust[1].findIndex((v) => buyuk(v) === "GENEL KONTENJAN");
    let son = ust[1].findIndex((v, c) => c > g && normal(v));
    if (son < 0) son = Infinity;
    rows.get(ust[0] + 1).forEach((v, c) => {
      const s = buyuk(v);
      if (s.startsWith("PROGRAM KOD")) bas.kod = c;
      else if (s.startsWith("PUAN TÜR")) bas.pt = c;
      else if (s.startsWith("PROGRAM ADI")) bas.ad = c;
      else if (s.startsWith("ÜNİVERSİTE TÜR")) bas.tur = c;
      else if (s.startsWith("ÜNİVERSİTE ADI")) bas.uni = c;
      else if (s.startsWith("FAKÜLTE")) bas.fak = c;
      else if (c >= g && c < son) {
        if (s === "KONTENJAN") bas.kont = c;
        else if (s === "YERLEŞEN") bas.yer = c;
        else if (s === "EN KÜÇÜK PUAN") bas.min = c;
        else if (s === "EN BÜYÜK PUAN") bas.max = c;
      }
    });
    for (const k of ["kont", "yer", "min", "max", "pt", "kod"]) if (bas[k] == null) throw new Error(`${dosya}: '${k}' başlığı bulunamadı ${JSON.stringify(bas)}`);
    for (const [rn, r] of rows) {
      const kod = hucreKod(r[bas.kod]);
      if (!kod) continue;
      if (out.has(kod)) throw new Error(`${dosya}: tekrarlayan kod ${kod}`);
      out.set(kod, {
        dosya, satir: rn, sutun: bas, pt: normal(r[bas.pt]), ad: normal(r[bas.ad]),
        uni: normal(r[bas.uni]), tur: normal(r[bas.tur]), fak: normal(r[bas.fak]),
        kont: sayi(r[bas.kont], true), yer: sayi(r[bas.yer], true), min: sayi(r[bas.min]), max: sayi(r[bas.max]),
      });
    }
  }
  return out;
}

/** yks2026_kilavuz_tablo{3,4}.xls → kod → { sure, kosul[], sira, yeni } */
function kilavuzTablolari(yil) {
  const out = new Map();
  for (const t of [3, 4]) {
    const dosya = `yks${yil}_kilavuz_tablo${t}.xls`, f = path.join(RAW, dosya);
    if (!fs.existsSync(f)) continue;
    const rows = xlsOku(f), bas = {};
    const sutunlar = Math.max(...rows.slice(0, 3).map((r) => r?.length ?? 0));
    for (let c = 0; c < sutunlar; c++) {
      const s = [0, 1, 2].map((i) => normal(rows[i]?.[c])).join(" ").toLocaleUpperCase("tr");
      if (/SÜRE/.test(s)) bas.sure = c;
      if (/ÖZEL KOŞUL/.test(s)) bas.kosul = c;
      if (new RegExp(`${yil - 1}-YKS BAŞARI SIRASI`).test(s)) bas.sira = c;
      if (new RegExp(`${yil - 1}-YKS EN KÜÇÜK PUAN`).test(s)) bas.puan = c;
    }
    for (const k of ["sure", "kosul", "sira", "puan"]) if (bas[k] == null) throw new Error(`${dosya}: '${k}' başlığı bulunamadı`);
    rows.forEach((r, i) => {
      const kod = r && hucreKod(r[0]);
      if (!kod) return;
      if (out.has(kod)) throw new Error(`${dosya}: tekrarlayan kod ${kod}`);
      const kv = r[bas.kosul];
      out.set(kod, {
        dosya, satir: i + 1, sutun: bas,
        sure: sayi(r[bas.sure], true),
        kosul: (typeof kv === "number" ? String(Math.trunc(kv)) : String(kv ?? "")).match(/\d+/g)?.map(Number) ?? [],
        sira: sayi(r[bas.sira], true), puan: sayi(r[bas.puan]),
        yeni: String(r[bas.puan] ?? "").replace(/\s/g, "") === "----",
      });
    });
  }
  return out;
}

/** Kılavuz PDF'i: "Bk. N" başlıklı koşul metinlerinden başarı sırası barajı. → N → { sinir, sayfa } */
export function kosulBarajlari(yil) {
  const pdf = new Pdf(path.join(RAW, `yks${yil}_kilavuz.pdf`)), sayfalar = pdf.sayfalar(), out = new Map();
  let icinde = false, cur = null;
  for (let i = 0; i < sayfalar.length; i++) {
    const L = satirlar(sayfaParcalari(pdf, sayfalar[i]));
    const bas = L.slice(0, 8).map((l) => l.join(" ")).join(" ").replace(/’/g, "'");
    if (/TABLO 3 VE TABLO 4'TE YER ALAN/.test(bas) && /KOŞUL/.test(bas)) icinde = true;
    else if (icinde && /TABLO[- ]5/.test(bas)) break;
    if (!icinde) continue;
    for (const l of L) {
      const duz = l.join(" ");
      if (/^\d{1,3}$/.test(duz)) continue; // sayfa numarası (altlık)
      if (/YÜKSEKÖĞRETİM\s*PROGRAMLARININ\s*KOŞUL\s*VE\s*AÇIKLAMALARI|KISIM\s*KOŞULLAR/.test(duz.replace(/\s+/g, " "))) { cur = null; continue; } // 1. kısmın sonu: ara notlar koşula eklenmez
      if (/^TABLO 3 VE TABLO 4.TE YER ALAN/.test(duz.replace(/’/g, "'"))) continue; // her sayfada tekrarlanan üst başlık
      // Satır başı "Bk. N" bazen parçalara bölünür ("Bk" + ". 233", "Bk. 34" + "3"): koşul no en çok 3 hane, başlık kalıbına uyduğu sürece parçaları birleştir
      let k = 0, bas = "";
      while (k < l.length && /^Bk(\s*\.(\s*\d{1,3}\.?)?)?$/.test(bas + l[k])) bas += l[k++];
      const m = bas.match(/^Bk\s*\.\s*(\d+)\.?$/);
      if (m) { cur = { n: +m[1], metin: "", sayfa: i + 1 }; out.set(cur.n, cur); }
      else k = 0;
      if (cur) cur.metin += l.slice(k).join(" ") + " ";
    }
  }
  for (const k of out.values()) {
    // Son koşul, 1. kısmın kapanış duyurusuyla aynı satır kümesine düşebilir: duyurudan sonrası koşula ait değil
    k.metin = k.metin.replace(/\s*YÜKSEKÖĞRETİM\s+PROGRAMLARININ\s+KOŞUL\s+VE\s+AÇIKLAMALARI\s+"2\s*KISIM"[\s\S]*$/, " ");
    const m = k.metin.replace(/\s+/g, "").match(/başarısırası(\d+)bininci/);
    k.sinir = m ? +m[1] * 1000 : null;
  }
  return { kosullar: out, sayfaSayisi: sayfalar.length };
}

/** Sayısal Bilgiler PDF'i → testler, yığınsal dağılımlar, kitapçık soru sayıları */
export function sayisalBilgiler(file) {
  const pdf = new Pdf(file), sp = pdf.sayfalar(), sayfa = sp.map((s) => satirlar(sayfaParcalari(pdf, s)));
  const sayiTR = (s) => Number(s.replace(/\./g, "").replace(",", "."));
  const sayiMi = (s) => /^\d{1,3}(\.\d{3})*(,\d+)?$|^\d+(,\d+)?$/.test(s);
  // Testler: oturum etiketi (TYT/AYT/YDT) atlanır; ad parçaları birleşir; ardından 5 ya da 7 sayı
  const testler = new Map();
  const tSayfa = sayfa.findIndex((L) => L.some((l) => /ORTALAMA VE STANDART SAPMA/.test(l.join(" "))));
  for (const l of sayfa[tSayfa]) {
    const p = l.filter((x) => !["TYT", "AYT", "YDT"].includes(x));
    let k = 0, ad = "";
    while (k < p.length && !(sayiMi(p[k]) && ad && !/-$/.test(ad))) ad += p[k++];
    const v = p.slice(k);
    if (!ad || !(v.length === 5 || v.length === 7) || !v.every(sayiMi)) continue;
    const [soru, o1, s1, o2, s2] = v.length === 5 ? v : [v[0], v[2], v[3], v[5], v[6]];
    testler.set(ad.replace(/\s+/g, ""), { sayfa: tSayfa + 1, soru: sayiTR(soru), o1: sayiTR(o1), s1: sayiTR(s1), o2: sayiTR(o2), s2: sayiTR(s2) });
  }
  // Yığınsal dağılım sayfaları: başlık satırındaki puan türü sırasıyla
  const TUR = { TYT: "TYT", SAYISAL: "SAY", SÖZEL: "SÖZ", "EŞİT AĞIRLIK": "EA", DİL: "DİL" };
  const dagilim = (anahtar) => {
    const i = sayfa.findIndex((L) => L.some((l) => l.join(" ").includes(anahtar)));
    const L = sayfa[i], basSatir = L.find((l) => l.length === 5 && l.every((x) => TUR[x]));
    const sira = basSatir.map((x) => TUR[x]), o = Object.fromEntries(sira.map((t) => [t, []]));
    for (const l of L) {
      const m = l[0].match(/^(\d{3})( ve üstü)?$/);
      if (!m || l.length < 6 || !l.slice(1, 6).every((x) => /^[\d.]+$/.test(x))) continue;
      sira.forEach((t, k) => o[t].push([+m[1], sayiTR(l[k + 1])]));
    }
    return { sayfa: i + 1, d: o };
  };
  const sinav = dagilim("SINAV PUANLARININ"), yer = dagilim("YERLEŞTİRME PUANLARININ");
  // Doğru cevap dağılımı sayfaları: yatay eksen (0,2,4,…) satırının en büyük değeri = kitapçıktaki soru sayısı
  const kitapcik = [];
  sayfa.forEach((L, i) => {
    const bas = L.slice(0, 2).map((l) => l.join(" ")).join(" ");
    if (!/DOĞRU CEVAP SAYISI DAĞILIMI/.test(bas)) return;
    const eksen = L.find((l) => l.length >= 5 && l[0] === "0" && l.every((x) => /^\d+$/.test(x)));
    const baslik = L[0].join("").replace(/^\d{4}[–-]/, "").replace(/TESTİ$/, "");
    kitapcik.push({ sayfa: i + 1, baslik, soru: Math.max(...eksen.map(Number)) });
  });
  return { testler, sinav, yer, kitapcik, sayfaSayisi: sp.length };
}

// ====================================================================== karşılaştırma
const DOSYALAR = { tyt: "TYT", say: "SAY", ea: "EA", soz: "SÖZ", dil: "DİL" };
const ayni = (a, b) => (a === null && b === null) || (typeof a === "string" && a === b) || (typeof a === "number" && typeof b === "number" && a === b) || (typeof a === "boolean" && a === b) ||
  (Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => x === b[i]));
const trBuyuk = (s) => s.toLocaleUpperCase("tr").replace(/[\s\-–]/g, "");

export function siraHataPayi(H, puandanSira) {
  // Bir iç eşik çıkarılır (40 puanlık dilim kalır); o noktadaki gerçek sayı tahmin edilir.
  const vakalar = [];
  for (const [grup, tablo] of [["sinavDagilim", H.sinavDagilim], ["yerlestirmeDagilim", H.yerlestirmeDagilim]])
    for (const [pt, d] of Object.entries(tablo))
      for (let i = 1; i < d.length - 1; i++) {
        const [p, gercek] = d[i], kalan = d.filter((_, k) => k !== i), s = puandanSira(kalan, p);
        const kapsar = s.alt <= gercek && gercek <= s.ust;
        // Gereken göreli pay m: [alt / (1 + m), ust × (1 + m)] gerçeği kapsasın (0 = zaten kapsıyor)
        const pay = Math.max(s.alt / gercek, gercek / s.ust, 1) - 1;
        vakalar.push({ grup, pt, puan: p, gercek, tahmin: s.tahmin, alt: s.alt, ust: s.ust, kapsar, gorHata: Math.abs(s.tahmin - gercek) / gercek, pay,
          taraf: gercek < s.alt ? "altin-altinda" : gercek > s.ust ? "ustun-ustunde" : "icinde" });
      }
  const yuzde = (a, q) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.ceil(q * s.length) - 1)]; };
  const ozet = (v) => ({
    n: v.length, kapsanan: v.filter((x) => x.kapsar).length,
    medyan: yuzde(v.map((x) => x.gorHata), 0.5), p90: yuzde(v.map((x) => x.gorHata), 0.9), enKotu: Math.max(...v.map((x) => x.gorHata)),
    kapsama: Object.fromEntries([0.05, 0.1, 0.2].map((m) => [m, v.filter((x) => x.pay <= m + 1e-12).length])),
    pay90: yuzde(v.map((x) => x.pay), 0.9), pay95: yuzde(v.map((x) => x.pay), 0.95), payMax: Math.max(...v.map((x) => x.pay)),
  });
  return { vakalar, ozet, yuzde };
}

function mulberry32(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

async function main() {
  const t0 = Date.now(), log = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)} sn]`, ...a);
  const ortak = JSON.parse(fs.readFileSync(path.join(PUB, "ortak.json"), "utf8"));
  const YIL = ortak.yil, SIRA_YILI = ortak.siraYili;
  const puan = {};
  for (const y of [YIL, YIL - 1, YIL - 2]) { puan[y] = puanTablolari(y); log(`yks${y}_puan_tablo3/4.xlsx: ${puan[y].size} kod`); }
  const kil = kilavuzTablolari(YIL);
  log(`yks${YIL}_kilavuz_tablo3/4.xls: ${kil.size} kod`);
  const kilOnceki = kilavuzTablolari(YIL - 1); // yoksa boş: 2024 sırası null olmalı
  const { kosullar, sayfaSayisi } = kosulBarajlari(YIL);
  log(`yks${YIL}_kilavuz.pdf: ${sayfaSayisi} sayfa, ${kosullar.size} koşul metni, ${[...kosullar.values()].filter((k) => k.sinir).length} baraj`);

  const farklar = [], kayitlar = [];
  let alanSayisi = 0;
  const alan = { kont: 0, yer: 0, min: 0, max: 0, sira: 0, sure: 0, baraj: 0, kosul: 0, yeni: 0, pt: 0, ad: 0, yilSirasi: 0 };
  const kars = (kod, pt, ad, json, ham, kaynak, liste) => {
    alanSayisi++; alan[ad.split("@")[0]] = (alan[ad.split("@")[0]] ?? 0) + 1;
    const ok = ayni(json, ham);
    const satir = { kod, pt, alan: ad, json, ham, kaynak, ok };
    if (!ok) farklar.push(satir);
    liste?.push(satir);
  };
  const gorulen = new Set(), kullanilanKosul = new Set();
  const kimlik = { uni: 0, tur: 0, fak: 0, sehir: 0 }, sehirElle = new Map();
  const TUR_ESLE = { DEVLET: "Devlet", "VAKIF": "Vakıf", KKTC: "KKTC", "YURTDIŞI KAMU": "Yurt Dışı", "YURTDIŞI VAKIF": "Yurt Dışı", "YURTDISI KAMU": "Yurt Dışı", "YURTDISI VAKIF": "Yurt Dışı" };
  for (const [dosya, PT] of Object.entries(DOSYALAR)) {
    const rows = JSON.parse(fs.readFileSync(path.join(PUB, dosya + ".json"), "utf8"));
    for (const r of rows) {
      const [kod, , , ad, , , sure, kosul, yillar, baraj, sira, yeni] = r, l = [];
      gorulen.add(kod);
      for (const k of kosul) kullanilanKosul.add(k);
      const h = puan[YIL].get(kod), g = kil.get(kod);
      if (!h) { farklar.push({ kod, pt: PT, alan: "kayıt", json: "var", ham: `yks${YIL} puan tablosunda yok`, ok: false }); continue; }
      const yer = (o, s) => `${o.dosya} satır ${o.satir}, sütun ${sutunHarf(o.sutun[s])}`;
      kars(kod, PT, "pt", PT, h.pt === PT ? PT : h.pt, yer(h, "pt"), l);
      alanSayisi--; // pt ve ad metin; sayısal alan sayısına katılmaz (ayrıca sayılır)
      kars(kod, PT, "ad", ad === h.ad ? 0 : 1, 0, yer(h, "ad"), null); alanSayisi--;
      // Üniversite, tür, şehir, fakülte: ortak.json dizinlerinden çözülür, ham sütunla büyük harf (tr) karşılaştırılır
      {
        const [uAd, uTur, uSehir] = ortak.universiteler[r[1]], fAd = ortak.fakulteler[r[2]];
        const UST = (x) => normal(x).toLocaleUpperCase("tr");
        const hamUni = h.uni.replace(/\s*\(([^)]*)\)\s*$/, ""), parantez = h.uni.match(/\(([^)]*)\)\s*$/)?.[1];
        kimlik.uni++; if (UST(uAd) !== UST(hamUni)) farklar.push({ kod, pt: PT, alan: "uni", json: uAd, ham: h.uni, kaynak: yer(h, "uni"), ok: false });
        kimlik.tur++; if (TUR_ESLE[UST(h.tur)] !== uTur) farklar.push({ kod, pt: PT, alan: "tur", json: uTur, ham: h.tur, kaynak: yer(h, "tur"), ok: false });
        kimlik.fak++; if (UST(fAd) !== UST(h.fak)) farklar.push({ kod, pt: PT, alan: "fak", json: fAd, ham: h.fak, kaynak: yer(h, "fak"), ok: false });
        // Şehir ham dosyada ayrı sütun değil: üniversite adındaki parantez ya da adın ilk sözcüğü. İkisi de tutmazsa kaynakta il yok (elle eşleme) diye ayrı sayılır.
        kimlik.sehir++;
        const adaylar = [parantez, hamUni.split(" ")[0]].filter(Boolean).map(trBuyuk); // "KKTC-LEFKOŞA" = "KKTC – Lefkoşa"
        if (!adaylar.includes(trBuyuk(uSehir))) sehirElle.set(h.uni, uSehir);
      }
      if (!g) { farklar.push({ kod, pt: PT, alan: "kılavuz", json: "var", ham: "kılavuz tablosunda yok", ok: false }); continue; }
      kars(kod, PT, "sure", sure, g.sure, `${g.dosya} satır ${g.satir}, sütun ${sutunHarf(g.sutun.sure)}`, l);
      kars(kod, PT, "kosul", kosul, g.kosul, `${g.dosya} satır ${g.satir}, sütun ${sutunHarf(g.sutun.kosul)}`, l);
      kars(kod, PT, "sira", sira, g.sira, `${g.dosya} satır ${g.satir}, sütun ${sutunHarf(g.sutun.sira)} (${SIRA_YILI}-YKS başarı sırası)`, l);
      kars(kod, PT, "yeni", yeni, g.yeni, `${g.dosya} satır ${g.satir}, sütun ${sutunHarf(g.sutun.puan)} ("- - - -")`, l);
      const sinirlar = g.kosul.map((k) => kosullar.get(k)).filter((k) => k?.sinir);
      const bek = sinirlar.length ? Math.min(...sinirlar.map((k) => k.sinir)) : null;
      kars(kod, PT, "baraj", baraj, bek, sinirlar.length ? `yks${YIL}_kilavuz.pdf ` + sinirlar.map((k) => `s.${k.sayfa} Bk. ${k.n}`).join(", ") : `yks${YIL}_kilavuz.pdf: koşullarında (${g.kosul.join(", ") || "yok"}) baraj yok`, l);
      const yJson = new Map(yillar.map((y) => [y[0], y]));
      for (const y of [YIL, YIL - 1, YIL - 2]) {
        const o = puan[y].get(kod), j = yJson.get(y);
        if (!j) {
          // Yayımlanmamış geçmiş yıl: ham dosyada kod yoksa ya da puan türü/ad değişmişse beklenen durum
          if (y === YIL) farklar.push({ kod, pt: PT, alan: `yil@${y}`, json: "yok", ham: "var", ok: false });
          else if (o) kayitlar.push({ baglanmadi: true, kod, y, pt: o.pt, ptJson: PT, adHam: o.ad, ad });
          continue;
        }
        if (!o) { farklar.push({ kod, pt: PT, alan: `yil@${y}`, json: "var", ham: `yks${y} tablosunda kod yok`, ok: false }); continue; }
        for (const [k, idx] of [["kont", 1], ["yer", 2], ["min", 3], ["max", 4]]) kars(kod, PT, `${k}@${y}`, j[idx], o[k], yer(o, k), l);
        const gk = y === YIL ? null : (y === YIL - 1 ? kil : kilOnceki).get(kod);
        kars(kod, PT, `yilSirasi@${y}`, j[5], gk ? gk.sira : null,
          gk ? `${gk.dosya} satır ${gk.satir}, sütun ${sutunHarf(gk.sutun.sira)}` : `yks${y + 1}_kilavuz tablosu yok → null`, l);
      }
      kayitlar.push({ kod, PT, satirlar: l });
    }
  }
  const eksik = [...puan[YIL].keys()].filter((k) => !gorulen.has(k));
  for (const k of eksik) farklar.push({ kod: k, pt: puan[YIL].get(k).pt, alan: "kayıt", json: "yok", ham: `${puan[YIL].get(k).dosya} satır ${puan[YIL].get(k).satir}`, ok: false });
  // Baraj ancak koşul metni okunabildiyse doğrulanmış sayılır
  const metinsiz = [...kullanilanKosul].filter((k) => !kosullar.has(k)).sort((a, b) => a - b);
  // Koşul metinleri: kosullar.json ile PDF'ten okunan metin, boşluk ve tırnak biçimi dışında birebir
  const KOSUL_JSON = JSON.parse(fs.readFileSync(path.join(PUB, "kosullar.json"), "utf8"));
  const kz = (x) => String(x).replace(/([uUoO])\u00a8/g, (_, h) => ({ u: "ü", U: "Ü", o: "ö", O: "Ö" })[h]).replace(/([üÜöÖ])\u00a8/g, "$1").replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, "").toLocaleUpperCase("tr");
  let kosulMetinEsit = 0;
  for (const [n, metin] of Object.entries(KOSUL_JSON)) {
    const p = kosullar.get(+n);
    if (p && kz(metin) === kz(p.metin)) kosulMetinEsit++;
    else farklar.push({ kod: `Bk. ${n}`, pt: "", alan: "koşul metni (harf harf)", json: String(metin).slice(0, 60), ham: p ? `s.${p.sayfa}: ${p.metin.slice(0, 60)}` : "PDF'te yok", ok: false });
  }
  for (const k of metinsiz) farklar.push({ kod: `Bk. ${k}`, pt: "", alan: "koşul metni", json: "kullanılıyor", ham: `yks${YIL}_kilavuz.pdf içinde bulunamadı`, ok: false });
  log(`programlar: ${gorulen.size} kayıt, ${alanSayisi} sayısal alan, ${farklar.length} fark; koşul metni ${kullanilanKosul.size - metinsiz.length}/${kullanilanKosul.size}`);
  log(`koşul metni harf harf (boşluk ve tırnak biçimi hariç): ${kosulMetinEsit}/${Object.keys(KOSUL_JSON).length}`);
  log(`kimlik alanları: üniversite ${kimlik.uni}, tür ${kimlik.tur}, fakülte ${kimlik.fak}, şehir ${kimlik.sehir}; ham addan çıkmayan şehir (elle eşleme): ${[...sehirElle].map(([u, s]) => `${u} → ${s}`).join("; ") || "yok"}`);

  // ---------- hesap.json
  const H = JSON.parse(fs.readFileSync(path.join(PUB, "hesap.json"), "utf8"));
  const sbDosya = "sb/yks2026_sayisal_bilgiler.pdf", sb = sayisalBilgiler(path.join(RAW, sbDosya));
  let hesapAlan = 0;
  const hesapFark = [], hk = (ad, json, ham, kaynak) => { hesapAlan++; if (!ayni(json, ham)) hesapFark.push({ alan: ad, json, ham, kaynak }); };
  for (const [k, t] of Object.entries(H.testler)) {
    const p = sb.testler.get(t.ad.replace(/\s+/g, ""));
    if (!p) { hesapFark.push({ alan: `testler.${k}`, json: t.ad, ham: "PDF'te bulunamadı" }); continue; }
    const kay = `${sbDosya} s.${p.sayfa} "${t.ad}"`;
    hk(`testler.${k}.soru`, t.soru, p.soru, kay); hk(`testler.${k}.sonSinif.ort`, t.sonSinif.ort, p.o1, kay); hk(`testler.${k}.sonSinif.ss`, t.sonSinif.ss, p.s1, kay);
    hk(`testler.${k}.tum.ort`, t.tum.ort, p.o2, kay); hk(`testler.${k}.tum.ss`, t.tum.ss, p.s2, kay);
  }
  if (sb.testler.size !== Object.keys(H.testler).length) hesapFark.push({ alan: "testler (adet)", json: Object.keys(H.testler).length, ham: sb.testler.size });
  for (const [ad, kay] of [["sinavDagilim", sb.sinav], ["yerlestirmeDagilim", sb.yer]])
    for (const [pt, d] of Object.entries(H[ad])) {
      const p = kay.d[pt];
      if (!p || p.length !== d.length) { hesapFark.push({ alan: `${ad}.${pt} (satır sayısı)`, json: d.length, ham: p?.length }); continue; }
      d.forEach(([e, n], i) => { hk(`${ad}.${pt}[${i}].esik`, e, p[i][0], `${sbDosya} s.${kay.sayfa}`); hk(`${ad}.${pt}[${i}].sayi`, n, p[i][1], `${sbDosya} s.${kay.sayfa}`); });
    }
  for (const b of H.bolumler ?? []) {
    const p = sb.kitapcik.find((x) => trBuyuk(x.baslik) === trBuyuk(b.ad));
    if (!p) { hesapFark.push({ alan: `bolumler "${b.ad}"`, json: b.kitapcik, ham: "grafik sayfası bulunamadı" }); continue; }
    const gecerli = b.testler.reduce((s, k) => s + (sb.testler.get(H.testler[k].ad.replace(/\s+/g, ""))?.soru ?? NaN), 0);
    hk(`bolumler["${b.ad}"].kitapcik`, b.kitapcik, p.soru, `${sbDosya} s.${p.sayfa} (yatay eksen)`);
    hk(`bolumler["${b.ad}"].gecerli`, b.gecerli, gecerli, `${sbDosya} s.${sb.testler.values().next().value.sayfa}`);
    hk(`bolumler["${b.ad}"].iptal`, b.iptal, p.soru - gecerli, "kitapçık − geçerli");
  }
  log(`hesap.json: ${hesapAlan} alan, ${hesapFark.length} fark (${sb.sayfaSayisi} sayfalık PDF)`);

  // ---------- rastgele 50 kayıt
  const rnd = mulberry32(TOHUM), havuz = kayitlar.filter((k) => !k.baglanmadi), secilen = [];
  const kullan = new Set();
  while (secilen.length < 50) { const i = Math.floor(rnd() * havuz.length); if (!kullan.has(i)) { kullan.add(i); secilen.push(havuz[i]); } }

  // ---------- sıra hata payı (hesap.ts)
  const { puandanSira } = await import(pathToFileURL(path.join(ROOT, "src/lib/hesap.ts")).href);
  const hp = siraHataPayi(H, puandanSira);
  const ozetler = [["Tümü", hp.vakalar], ...["sinavDagilim", "yerlestirmeDagilim"].map((g) => [g, hp.vakalar.filter((v) => v.grup === g)]),
    ["Tümü, gerçek sıra ≥ 1.000", hp.vakalar.filter((v) => v.gercek >= 1000)], ["Tümü, gerçek sıra < 1.000", hp.vakalar.filter((v) => v.gercek < 1000)],
    ...["TYT", "SAY", "EA", "SÖZ", "DİL"].map((pt) => [`yerlestirmeDagilim ${pt}`, hp.vakalar.filter((v) => v.grup === "yerlestirmeDagilim" && v.pt === pt)])]
    .map(([ad, v]) => ({ ad, ...hp.ozet(v) }));
  let esikHata = 0, esikSayisi = 0;
  for (const tablo of [H.sinavDagilim, H.yerlestirmeDagilim]) for (const d of Object.values(tablo)) for (const [p, n] of d) {
    esikSayisi++; const s = puandanSira(d, p); if (!(s.tahmin === n && s.alt === n && s.ust === n && s.kesin)) esikHata++;
  }
  log(`sıra hata payı: ${hp.vakalar.length} vaka, kapsama ${ozetler[0].kapsanan}/${ozetler[0].n}; eşik birebir ${esikSayisi - esikHata}/${esikSayisi}`);

  // ---------- rapor
  const baglanmayan = kayitlar.filter((k) => k.baglanmadi);
  const sure = ((Date.now() - t0) / 1000).toFixed(1);
  const f = (v) => v === null ? "null" : Array.isArray(v) ? `[${v.join(", ")}]` : typeof v === "number" ? String(v) : String(v);
  const yz = (x) => (x * 100).toFixed(1).replace(".", ",") + " %";
  const md = [];
  md.push(`# Veri doğrulaması (bağımsız ikinci ayrıştırıcı)`, ``,
    `- **Tarih:** ${TARIH}`,
    `- **Komut:** \`node scripts/dogrula_bagimsiz.mjs\` (Node ${process.versions.node}; bu çalıştırma ${sure} sn). Sıra hata payı testi: \`node --test tests/sira_hata.test.mjs\`.`,
    `- **Program verisi:** ${gorulen.size} kayıt, karşılaştırılan sayısal alan **${alanSayisi}**, fark **${farklar.length}**. Ayrıca her kaydın puan türü ve program adı ham satırla eşlendi (${gorulen.size * 2} metin alanı).`,
    `- **Koşul metinleri:** kosullar.json'daki ${Object.keys(KOSUL_JSON).length} metnin ${kosulMetinEsit}'i kılavuz PDF'inden okunan metinle harf harf aynı (yalnızca boşluk, satır sonu ve tırnak biçimi yok sayıldı; sayfa numarası ve tekrarlanan üst başlık ayıklandı).`,
    `- **Kimlik alanları:** üniversite adı ${kimlik.uni}, üniversite türü ${kimlik.tur}, fakülte/yüksekokul ${kimlik.fak} kayıtta ham sütunla (büyük harf, tr) birebir. Şehir ham dosyada ayrı sütun değildir; ${kimlik.sehir - [...sehirElle.keys()].length > 0 ? "üniversite adındaki parantezden ya da adın ilk sözcüğünden okunur" : ""}. Addan çıkmayan ve elle eşlenen: ${[...sehirElle].map(([u, x]) => `${u} → ${x}`).join("; ") || "yok"} (scripts/parse_and_build.py CITY_FIX; üniversitelerin merkez illeri).`,
    `- **hesap.json:** karşılaştırılan alan **${hesapAlan}**, fark **${hesapFark.length}**.`,
    `- **Toplam:** ${alanSayisi + hesapAlan} alan, ${farklar.length + hesapFark.length} fark.`,
    `- Kayıtlarda kullanılan ${kullanilanKosul.size} koşul numarasının ${kullanilanKosul.size - metinsiz.length} tanesinin metni kılavuz PDF'inde bağımsız olarak bulundu; ${[...kosullar.values()].filter((k) => k.sinir).length} koşulda başarı sırası barajı var (${[...kosullar.values()].filter((k) => k.sinir).map((k) => `Bk. ${k.n}: ${k.sinir / 1000} bin`).join(", ")}).`, ``,
    `## Yöntem`, ``,
    `Yayımlanan dosyalar (\`public/data/{tyt,say,ea,soz,dil}.json\`, \`hesap.json\`) ham ÖSYM dosyalarından \`parse_and_build.py\` / \`hesap_build.py\`'den bağımsız bir yolla yeniden okunup **program koduyla** eşlendi. openpyxl, xlrd ve pymupdf kullanılmadı; yalnızca Node'un yerleşik \`fs\` ve \`zlib\` modülleri. İnternete istek atılmadı.`, ``,
    `| Ham dosya | Okuma yolu | Kullanılan alan |`, `|---|---|---|`,
    `| \`yks${YIL}/${YIL - 1}/${YIL - 2}_puan_tablo3/4.xlsx\` | ZIP merkez dizini elle, \`zlib.inflateRawSync\`; \`sharedStrings.xml\` + ilk sayfanın XML'i düzenli ifadeyle | genel kontenjan, yerleşen, en küçük/en büyük puan, puan türü, ad |`,
    `| \`yks${YIL}_kilavuz_tablo3/4.xls\` | Elle yazılmış CFB (OLE2) okuyucusu + BIFF8 kayıtları (SST/CONTINUE, LABELSST, LABEL, NUMBER, RK, MULRK, FORMULA/STRING) | süre, koşul numaraları, ${SIRA_YILI}-YKS başarı sırası, "- - - -" (yeni program) |`,
    `| \`yks${YIL}_kilavuz.pdf\` | Nesneler + nesne akışları (ObjStm) elle; içerik akışı \`zlib.inflateSync\`; Tj/TJ metni ToUnicode CMap ile; satırlar y koordinatıyla | "Bk. N" koşul metinlerindeki "başarı sırası N bininci" → baraj (birden çoksa en küçüğü) |`,
    `| \`${sbDosya}\` | Aynı PDF okuyucusu | test soru sayısı, ortalama, standart sapma; sınav ve yerleştirme puanı yığınsal dağılımı; kitapçık soru sayısı (grafik ekseni) |`, ``,
    `Sütunlar sabit indeksle değil başlık metniyle bulundu ("Genel Kontenjan", "En Küçük Puan", "${SIRA_YILI}-YKS Başarı Sırası" …). Sayı kuralı: hücre sayıysa kendisi; metinse yalnızca \`123\` / \`123,45\` biçimi; başka her şey \`null\`. Karşılaştırma tam eşitliktir (ondalıklı puanlarda tolerans yok).`, ``,
    `Alan dağılımı: ${Object.entries(alan).filter(([k, v]) => v && !["pt", "ad"].includes(k)).map(([k, v]) => `${k} ${v}`).join(", ")}.`, ``,
    `Geçmiş yıl bağlanmayan kayıtlar (yayımlanan dosyada o yıl yok ama ham dosyada aynı kod var; \`parse_and_build.py\` adı/puan türü değiştiği için bilerek bağlamıyor): ${YIL - 1}: ${baglanmayan.filter((k) => k.y === YIL - 1).length}, ${YIL - 2}: ${baglanmayan.filter((k) => k.y === YIL - 2).length}. Bunlardan puan türü değişen: ${baglanmayan.filter((k) => k.pt !== k.ptJson).length}. Fark sayılmadı.`, ``,
    `${YIL}-YKS puan tablolarında olup yayımlanan dosyalarda olmayan kod: ${eksik.length}.`, ``);
  md.push(`## Farklar`, ``);
  if (!farklar.length && !hesapFark.length) md.push(`Fark yok (0).`, ``);
  else {
    md.push(`| kod | puan türü | alan | beklenen (ham) | bulunan (JSON) | kaynak |`, `|---|---|---|---|---|---|`);
    for (const x of [...farklar, ...hesapFark].slice(0, 300)) md.push(`| ${x.kod ?? "hesap.json"} | ${x.pt ?? ""} | ${x.alan} | ${f(x.ham)} | ${f(x.json)} | ${x.kaynak ?? ""} |`);
    md.push(``);
  }
  md.push(`## Rastgele 50 kayıt`, ``,
    `Tohum ${TOHUM} (mulberry32), ${havuz.length} kayıt arasından tekrarsız 50 seçim. Her kaydın bütün sayısal alanları ham satırla tek tek eşlendi. Alan adlarında \`@yıl\` o yılın puan tablosunu, \`yilSirasi\` o yıl satırındaki başarı sırasını, \`sira\` kaydın ${SIRA_YILI} başarı sırasını gösterir.`, ``,
    `| # | kod | puan türü | alan | JSON değeri | ham dosya + satır/sütun | ham değer | eşleşme |`, `|---:|---|---|---|---|---|---|---|`);
  let i50 = 0, a50 = 0, e50 = 0;
  for (const k of secilen) { i50++; for (const s of k.satirlar) { a50++; if (s.ok) e50++; md.push(`| ${i50} | ${s.kod} | ${s.pt} | ${s.alan} | ${f(s.json)} | ${s.kaynak} | ${f(s.ham)} | ${s.ok ? "✓" : "✗"} |`); } }
  md.push(``, `50 kayıtta ${a50} alan, ${e50} eşleşme, ${a50 - e50} fark.`, ``);
  md.push(`## Sıra aralığı hata payı (\`src/lib/hesap.ts\` → \`puandanSira\`)`, ``,
    `Yöntem: \`hesap.json\` içindeki her dağılımda (sınav puanı ve yerleştirme puanı, 5 puan türü) her iç eşik tek tek çıkarıldı; kalan tabloda o eşiğin puanı için \`puandanSira\` çağrıldı ve sonuç tablodaki gerçek sayıyla karşılaştırıldı. Böylece arayüzdeki 20 puanlık dilim yerine 40 puanlık bir dilimde tahmin yapılır; dilim daraldıkça hata küçüleceği için bu ölçüm arayüzdeki hatanın **üst sınırı** gibi okunmalıdır (20 puanlık dilimin hatası tablodan doğrudan ölçülemez: ara noktada gerçek değer yayımlanmıyor). Göreli hata = |tahmin − gerçek| / gerçek. "Pay" = aralığın gerçeği kapsaması için iki ucun göreli genişletilmesi: [alt / (1 + pay), üst × (1 + pay)].`, ``,
    `Eşik noktalarında sıra = tablodaki sayı (tahmin, alt, üst aynı, \`kesin: true\`): **${esikSayisi - esikHata}/${esikSayisi}**.`, ``,
    `| küme | vaka | [alt, üst] kapsadı | %5 payla | %10 payla | %20 payla | tahmin göreli hata medyan | %90 | en kötü | gereken pay %90 | %95 | en kötü |`, `|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|`);
  const kp = (o, m) => `${yz(o.kapsama[m] / o.n)}`;
  for (const o of ozetler) md.push(`| ${o.ad} | ${o.n} | ${o.kapsanan} (${yz(o.kapsanan / o.n)}) | ${kp(o, 0.05)} | ${kp(o, 0.1)} | ${kp(o, 0.2)} | ${yz(o.medyan)} | ${yz(o.p90)} | ${yz(o.enKotu)} | ${yz(o.pay90)} | ${yz(o.pay95)} | ${yz(o.payMax)} |`);
  const kotu = [...hp.vakalar].sort((a, b) => b.gorHata - a.gorHata).slice(0, 8);
  md.push(``, `En büyük göreli hatalı vakalar:`, ``, `| dağılım | tür | puan | gerçek | tahmin | [alt, üst] | göreli hata | kapsadı |`, `|---|---|---:|---:|---:|---|---:|---|`);
  for (const v of kotu) md.push(`| ${v.grup} | ${v.pt} | ${v.puan} | ${v.gercek} | ${v.tahmin} | [${v.alt}, ${v.ust}] | ${yz(v.gorHata)} | ${v.kapsar ? "✓" : "✗"} |`);
  const disari = hp.vakalar.filter((v) => !v.kapsar);
  md.push(``, `Kapsanmayan ${disari.length} vakanın ${disari.filter((v) => v.taraf === "altin-altinda").length} tanesinde gerçek sıra alt ucun altında, ${disari.filter((v) => v.taraf === "ustun-ustunde").length} tanesinde üst ucun üstünde.`, ``);
  // İşaretten sonraki elle yazılmış bölümler (öneri, etiket denetimi) yeniden üretimde korunur
  const hedef = path.join(ROOT, "data/DOGRULAMA.md"), ISARET = "<!-- elle yazılan bölüm: betik bu satırdan sonrasını korur -->";
  const eski = fs.existsSync(hedef) ? fs.readFileSync(hedef, "utf8") : "";
  const ek = eski.includes(ISARET) ? eski.slice(eski.indexOf(ISARET)) : ISARET + "\n";
  fs.writeFileSync(hedef, md.join("\n") + "\n" + ek, "utf8");
  log(`data/DOGRULAMA.md yazıldı; toplam ${alanSayisi + hesapAlan} alan, ${farklar.length + hesapFark.length} fark`);
  for (const x of [...farklar, ...hesapFark].slice(0, 20)) console.log("FARK", JSON.stringify(x));
  process.exitCode = farklar.length + hesapFark.length ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) await main();
