# Veri doğrulaması (bağımsız ikinci ayrıştırıcı)

- **Tarih:** 2026-12-21
- **Komut:** `node scripts/dogrula_bagimsiz.mjs` (Node 22.20.0; bu çalıştırma 10.1 sn). Sıra hata payı testi: `node --test tests/sira_hata.test.mjs`.
- **Program verisi:** 21493 kayıt, karşılaştırılan sayısal alan **404890**, fark **0**. Ayrıca her kaydın puan türü ve program adı ham satırla eşlendi (42986 metin alanı).
- **Koşul metinleri:** kosullar.json'daki 194 metnin 194'i kılavuz PDF'inden okunan metinle harf harf aynı (yalnızca boşluk, satır sonu ve tırnak biçimi yok sayıldı; sayfa numarası ve tekrarlanan üst başlık ayıklandı).
- **Kimlik alanları:** üniversite adı 21493, üniversite türü 21493, fakülte/yüksekokul 21493 kayıtta ham sütunla (büyük harf, tr) birebir. Şehir ham dosyada ayrı sütun değildir; üniversite adındaki parantezden ya da adın ilk sözcüğünden okunur. Addan çıkmayan ve elle eşlenen: GEBZE TEKNİK ÜNİVERSİTESİ → Kocaeli; TÜRK-JAPON BİLİM VE TEKNOLOJİ ÜNİVERSİTESİ → İstanbul (scripts/parse_and_build.py CITY_FIX; üniversitelerin merkez illeri).
- **hesap.json:** karşılaştırılan alan **564**, fark **0**.
- **Toplam:** 405454 alan, 0 fark.
- Kayıtlarda kullanılan 194 koşul numarasının 194 tanesinin metni kılavuz PDF'inde bağımsız olarak bulundu; 16 koşulda başarı sırası barajı var (Bk. 143: 250 bin, Bk. 144: 300 bin, Bk. 147: 80 bin, Bk. 148: 100 bin, Bk. 150: 300 bin, Bk. 155: 50 bin, Bk. 162: 100 bin, Bk. 191: 100 bin, Bk. 215: 300 bin, Bk. 216: 225 bin, Bk. 217: 150 bin, Bk. 255: 50 bin, Bk. 307: 130 bin, Bk. 309: 50 bin, Bk. 322: 50 bin, Bk. 349: 40 bin).

## Yöntem

Yayımlanan dosyalar (`public/data/{tyt,say,ea,soz,dil}.json`, `hesap.json`) ham ÖSYM dosyalarından `parse_and_build.py` / `hesap_build.py`'den bağımsız bir yolla yeniden okunup **program koduyla** eşlendi. openpyxl, xlrd ve pymupdf kullanılmadı; yalnızca Node'un yerleşik `fs` ve `zlib` modülleri. İnternete istek atılmadı.

| Ham dosya | Okuma yolu | Kullanılan alan |
|---|---|---|
| `yks2026/2025/2024_puan_tablo3/4.xlsx` | ZIP merkez dizini elle, `zlib.inflateRawSync`; `sharedStrings.xml` + ilk sayfanın XML'i düzenli ifadeyle | genel kontenjan, yerleşen, en küçük/en büyük puan, puan türü, ad |
| `yks2026_kilavuz_tablo3/4.xls` | Elle yazılmış CFB (OLE2) okuyucusu + BIFF8 kayıtları (SST/CONTINUE, LABELSST, LABEL, NUMBER, RK, MULRK, FORMULA/STRING) | süre, koşul numaraları, 2025-YKS başarı sırası, "- - - -" (yeni program) |
| `yks2026_kilavuz.pdf` | Nesneler + nesne akışları (ObjStm) elle; içerik akışı `zlib.inflateSync`; Tj/TJ metni ToUnicode CMap ile; satırlar y koordinatıyla | "Bk. N" koşul metinlerindeki "başarı sırası N bininci" → baraj (birden çoksa en küçüğü) |
| `sb/yks2026_sayisal_bilgiler.pdf` | Aynı PDF okuyucusu | test soru sayısı, ortalama, standart sapma; sınav ve yerleştirme puanı yığınsal dağılımı; kitapçık soru sayısı (grafik ekseni) |

Sütunlar sabit indeksle değil başlık metniyle bulundu ("Genel Kontenjan", "En Küçük Puan", "2025-YKS Başarı Sırası" …). Sayı kuralı: hücre sayıysa kendisi; metinse yalnızca `123` / `123,45` biçimi; başka her şey `null`. Karşılaştırma tam eşitliktir (ondalıklı puanlarda tolerans yok).

Alan dağılımı: kont 59485, yer 59485, min 59485, max 59485, sira 21493, sure 21493, baraj 21493, kosul 21493, yeni 21493, yilSirasi 59485.

Geçmiş yıl bağlanmayan kayıtlar (yayımlanan dosyada o yıl yok ama ham dosyada aynı kod var; `parse_and_build.py` adı/puan türü değiştiği için bilerek bağlamıyor): 2025: 6, 2024: 30. Bunlardan puan türü değişen: 17. Fark sayılmadı.

2026-YKS puan tablolarında olup yayımlanan dosyalarda olmayan kod: 0.

## Farklar

Fark yok (0).

## Rastgele 50 kayıt

Tohum 20261221 (mulberry32), 21493 kayıt arasından tekrarsız 50 seçim. Her kaydın bütün sayısal alanları ham satırla tek tek eşlendi. Alan adlarında `@yıl` o yılın puan tablosunu, `yilSirasi` o yıl satırındaki başarı sırasını, `sira` kaydın 2025 başarı sırasını gösterir.

| # | kod | puan türü | alan | JSON değeri | ham dosya + satır/sütun | ham değer | eşleşme |
|---:|---|---|---|---|---|---|---|
| 1 | 107210023 | SAY | pt | SAY | yks2026_puan_tablo4.xlsx satır 9025, sütun F | SAY | ✓ |
| 1 | 107210023 | SAY | sure | 4 | yks2026_kilavuz_tablo4.xls satır 5446, sütun C | 4 | ✓ |
| 1 | 107210023 | SAY | kosul | [1, 150, 151] | yks2026_kilavuz_tablo4.xls satır 5446, sütun J | [1, 150, 151] | ✓ |
| 1 | 107210023 | SAY | sira | 199746 | yks2026_kilavuz_tablo4.xls satır 5446, sütun K (2025-YKS başarı sırası) | 199746 | ✓ |
| 1 | 107210023 | SAY | yeni | false | yks2026_kilavuz_tablo4.xls satır 5446, sütun L ("- - - -") | false | ✓ |
| 1 | 107210023 | SAY | baraj | 300000 | yks2026_kilavuz.pdf s.545 Bk. 150 | 300000 | ✓ |
| 1 | 107210023 | SAY | kont@2026 | 35 | yks2026_puan_tablo4.xlsx satır 9025, sütun G | 35 | ✓ |
| 1 | 107210023 | SAY | yer@2026 | 36 | yks2026_puan_tablo4.xlsx satır 9025, sütun H | 36 | ✓ |
| 1 | 107210023 | SAY | min@2026 | 336.94782 | yks2026_puan_tablo4.xlsx satır 9025, sütun I | 336.94782 | ✓ |
| 1 | 107210023 | SAY | max@2026 | 387.92057 | yks2026_puan_tablo4.xlsx satır 9025, sütun J | 387.92057 | ✓ |
| 1 | 107210023 | SAY | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 1 | 107210023 | SAY | kont@2025 | 45 | yks2025_puan_tablo4.xlsx satır 9026, sütun G | 45 | ✓ |
| 1 | 107210023 | SAY | yer@2025 | 47 | yks2025_puan_tablo4.xlsx satır 9026, sütun H | 47 | ✓ |
| 1 | 107210023 | SAY | min@2025 | 337.75606 | yks2025_puan_tablo4.xlsx satır 9026, sütun I | 337.75606 | ✓ |
| 1 | 107210023 | SAY | max@2025 | 388.59588 | yks2025_puan_tablo4.xlsx satır 9026, sütun J | 388.59588 | ✓ |
| 1 | 107210023 | SAY | yilSirasi@2025 | 199746 | yks2026_kilavuz_tablo4.xls satır 5446, sütun K | 199746 | ✓ |
| 1 | 107210023 | SAY | kont@2024 | 45 | yks2024_puan_tablo4.xlsx satır 8677, sütun G | 45 | ✓ |
| 1 | 107210023 | SAY | yer@2024 | 47 | yks2024_puan_tablo4.xlsx satır 8677, sütun H | 47 | ✓ |
| 1 | 107210023 | SAY | min@2024 | 330.95486 | yks2024_puan_tablo4.xlsx satır 8677, sütun I | 330.95486 | ✓ |
| 1 | 107210023 | SAY | max@2024 | 391.22022 | yks2024_puan_tablo4.xlsx satır 8677, sütun J | 391.22022 | ✓ |
| 1 | 107210023 | SAY | yilSirasi@2024 | 183598 | yks2025_kilavuz_tablo4.xls satır 5413, sütun L | 183598 | ✓ |
| 2 | 110310374 | SAY | pt | SAY | yks2026_puan_tablo4.xlsx satır 12197, sütun F | SAY | ✓ |
| 2 | 110310374 | SAY | sure | 4 | yks2026_kilavuz_tablo4.xls satır 7923, sütun C | 4 | ✓ |
| 2 | 110310374 | SAY | kosul | [1, 150, 151] | yks2026_kilavuz_tablo4.xls satır 7923, sütun J | [1, 150, 151] | ✓ |
| 2 | 110310374 | SAY | sira | null | yks2026_kilavuz_tablo4.xls satır 7923, sütun K (2025-YKS başarı sırası) | null | ✓ |
| 2 | 110310374 | SAY | yeni | false | yks2026_kilavuz_tablo4.xls satır 7923, sütun L ("- - - -") | false | ✓ |
| 2 | 110310374 | SAY | baraj | 300000 | yks2026_kilavuz.pdf s.545 Bk. 150 | 300000 | ✓ |
| 2 | 110310374 | SAY | kont@2026 | 10 | yks2026_puan_tablo4.xlsx satır 12197, sütun G | 10 | ✓ |
| 2 | 110310374 | SAY | yer@2026 | 1 | yks2026_puan_tablo4.xlsx satır 12197, sütun H | 1 | ✓ |
| 2 | 110310374 | SAY | min@2026 | 313.36086 | yks2026_puan_tablo4.xlsx satır 12197, sütun I | 313.36086 | ✓ |
| 2 | 110310374 | SAY | max@2026 | 313.36086 | yks2026_puan_tablo4.xlsx satır 12197, sütun J | 313.36086 | ✓ |
| 2 | 110310374 | SAY | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 2 | 110310374 | SAY | kont@2025 | 10 | yks2025_puan_tablo4.xlsx satır 12222, sütun G | 10 | ✓ |
| 2 | 110310374 | SAY | yer@2025 | 1 | yks2025_puan_tablo4.xlsx satır 12222, sütun H | 1 | ✓ |
| 2 | 110310374 | SAY | min@2025 | 323.82848 | yks2025_puan_tablo4.xlsx satır 12222, sütun I | 323.82848 | ✓ |
| 2 | 110310374 | SAY | max@2025 | 323.82848 | yks2025_puan_tablo4.xlsx satır 12222, sütun J | 323.82848 | ✓ |
| 2 | 110310374 | SAY | yilSirasi@2025 | null | yks2026_kilavuz_tablo4.xls satır 7923, sütun K | null | ✓ |
| 2 | 110310374 | SAY | kont@2024 | 10 | yks2024_puan_tablo4.xlsx satır 11776, sütun G | 10 | ✓ |
| 2 | 110310374 | SAY | yer@2024 | 0 | yks2024_puan_tablo4.xlsx satır 11776, sütun H | 0 | ✓ |
| 2 | 110310374 | SAY | min@2024 | null | yks2024_puan_tablo4.xlsx satır 11776, sütun I | null | ✓ |
| 2 | 110310374 | SAY | max@2024 | null | yks2024_puan_tablo4.xlsx satır 11776, sütun J | null | ✓ |
| 2 | 110310374 | SAY | yilSirasi@2024 | null | yks2025_kilavuz_tablo4.xls satır 7902, sütun L | null | ✓ |
| 3 | 105190159 | TYT | pt | TYT | yks2026_puan_tablo3.xlsx satır 3655, sütun F | TYT | ✓ |
| 3 | 105190159 | TYT | sure | 2 | yks2026_kilavuz_tablo3.xls satır 3061, sütun C | 2 | ✓ |
| 3 | 105190159 | TYT | kosul | [] | yks2026_kilavuz_tablo3.xls satır 3061, sütun I | [] | ✓ |
| 3 | 105190159 | TYT | sira | 1884543 | yks2026_kilavuz_tablo3.xls satır 3061, sütun J (2025-YKS başarı sırası) | 1884543 | ✓ |
| 3 | 105190159 | TYT | yeni | false | yks2026_kilavuz_tablo3.xls satır 3061, sütun K ("- - - -") | false | ✓ |
| 3 | 105190159 | TYT | baraj | null | yks2026_kilavuz.pdf: koşullarında (yok) baraj yok | null | ✓ |
| 3 | 105190159 | TYT | kont@2026 | 35 | yks2026_puan_tablo3.xlsx satır 3655, sütun G | 35 | ✓ |
| 3 | 105190159 | TYT | yer@2026 | 36 | yks2026_puan_tablo3.xlsx satır 3655, sütun H | 36 | ✓ |
| 3 | 105190159 | TYT | min@2026 | 244.73764 | yks2026_puan_tablo3.xlsx satır 3655, sütun I | 244.73764 | ✓ |
| 3 | 105190159 | TYT | max@2026 | 341.27154 | yks2026_puan_tablo3.xlsx satır 3655, sütun J | 341.27154 | ✓ |
| 3 | 105190159 | TYT | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 3 | 105190159 | TYT | kont@2025 | 30 | yks2025_puan_tablo3.xlsx satır 3670, sütun G | 30 | ✓ |
| 3 | 105190159 | TYT | yer@2025 | 31 | yks2025_puan_tablo3.xlsx satır 3670, sütun H | 31 | ✓ |
| 3 | 105190159 | TYT | min@2025 | 226.49512 | yks2025_puan_tablo3.xlsx satır 3670, sütun I | 226.49512 | ✓ |
| 3 | 105190159 | TYT | max@2025 | 299.85982 | yks2025_puan_tablo3.xlsx satır 3670, sütun J | 299.85982 | ✓ |
| 3 | 105190159 | TYT | yilSirasi@2025 | 1884543 | yks2026_kilavuz_tablo3.xls satır 3061, sütun J | 1884543 | ✓ |
| 4 | 202551297 | TYT | pt | TYT | yks2026_puan_tablo3.xlsx satır 4308, sütun F | TYT | ✓ |
| 4 | 202551297 | TYT | sure | 2 | yks2026_kilavuz_tablo3.xls satır 8026, sütun C | 2 | ✓ |
| 4 | 202551297 | TYT | kosul | [21, 64] | yks2026_kilavuz_tablo3.xls satır 8026, sütun I | [21, 64] | ✓ |
| 4 | 202551297 | TYT | sira | 2065259 | yks2026_kilavuz_tablo3.xls satır 8026, sütun J (2025-YKS başarı sırası) | 2065259 | ✓ |
| 4 | 202551297 | TYT | yeni | false | yks2026_kilavuz_tablo3.xls satır 8026, sütun K ("- - - -") | false | ✓ |
| 4 | 202551297 | TYT | baraj | null | yks2026_kilavuz.pdf: koşullarında (21, 64) baraj yok | null | ✓ |
| 4 | 202551297 | TYT | kont@2026 | 55 | yks2026_puan_tablo3.xlsx satır 4308, sütun G | 55 | ✓ |
| 4 | 202551297 | TYT | yer@2026 | 55 | yks2026_puan_tablo3.xlsx satır 4308, sütun H | 55 | ✓ |
| 4 | 202551297 | TYT | min@2026 | 212.90139 | yks2026_puan_tablo3.xlsx satır 4308, sütun I | 212.90139 | ✓ |
| 4 | 202551297 | TYT | max@2026 | 308.53946 | yks2026_puan_tablo3.xlsx satır 4308, sütun J | 308.53946 | ✓ |
| 4 | 202551297 | TYT | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 4 | 202551297 | TYT | kont@2025 | 64 | yks2025_puan_tablo3.xlsx satır 4322, sütun G | 64 | ✓ |
| 4 | 202551297 | TYT | yer@2025 | 64 | yks2025_puan_tablo3.xlsx satır 4322, sütun H | 64 | ✓ |
| 4 | 202551297 | TYT | min@2025 | 212.88478 | yks2025_puan_tablo3.xlsx satır 4322, sütun I | 212.88478 | ✓ |
| 4 | 202551297 | TYT | max@2025 | 317.89382 | yks2025_puan_tablo3.xlsx satır 4322, sütun J | 317.89382 | ✓ |
| 4 | 202551297 | TYT | yilSirasi@2025 | 2065259 | yks2026_kilavuz_tablo3.xls satır 8026, sütun J | 2065259 | ✓ |
| 4 | 202551297 | TYT | kont@2024 | 63 | yks2024_puan_tablo3.xlsx satır 4346, sütun G | 63 | ✓ |
| 4 | 202551297 | TYT | yer@2024 | 63 | yks2024_puan_tablo3.xlsx satır 4346, sütun H | 63 | ✓ |
| 4 | 202551297 | TYT | min@2024 | 223.14607 | yks2024_puan_tablo3.xlsx satır 4346, sütun I | 223.14607 | ✓ |
| 4 | 202551297 | TYT | max@2024 | 306.20279 | yks2024_puan_tablo3.xlsx satır 4346, sütun J | 306.20279 | ✓ |
| 4 | 202551297 | TYT | yilSirasi@2024 | 2138640 | yks2025_kilavuz_tablo3.xls satır 8112, sütun K | 2138640 | ✓ |
| 5 | 206050168 | TYT | pt | TYT | yks2026_puan_tablo3.xlsx satır 9068, sütun F | TYT | ✓ |
| 5 | 206050168 | TYT | sure | 2 | yks2026_kilavuz_tablo3.xls satır 10039, sütun C | 2 | ✓ |
| 5 | 206050168 | TYT | kosul | [18, 64] | yks2026_kilavuz_tablo3.xls satır 10039, sütun I | [18, 64] | ✓ |
| 5 | 206050168 | TYT | sira | 1487884 | yks2026_kilavuz_tablo3.xls satır 10039, sütun J (2025-YKS başarı sırası) | 1487884 | ✓ |
| 5 | 206050168 | TYT | yeni | false | yks2026_kilavuz_tablo3.xls satır 10039, sütun K ("- - - -") | false | ✓ |
| 5 | 206050168 | TYT | baraj | null | yks2026_kilavuz.pdf: koşullarında (18, 64) baraj yok | null | ✓ |
| 5 | 206050168 | TYT | kont@2026 | 10 | yks2026_puan_tablo3.xlsx satır 9068, sütun G | 10 | ✓ |
| 5 | 206050168 | TYT | yer@2026 | 10 | yks2026_puan_tablo3.xlsx satır 9068, sütun H | 10 | ✓ |
| 5 | 206050168 | TYT | min@2026 | 250.27102 | yks2026_puan_tablo3.xlsx satır 9068, sütun I | 250.27102 | ✓ |
| 5 | 206050168 | TYT | max@2026 | 340.71807 | yks2026_puan_tablo3.xlsx satır 9068, sütun J | 340.71807 | ✓ |
| 5 | 206050168 | TYT | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 5 | 206050168 | TYT | kont@2025 | 11 | yks2025_puan_tablo3.xlsx satır 9137, sütun G | 11 | ✓ |
| 5 | 206050168 | TYT | yer@2025 | 11 | yks2025_puan_tablo3.xlsx satır 9137, sütun H | 11 | ✓ |
| 5 | 206050168 | TYT | min@2025 | 253.75314 | yks2025_puan_tablo3.xlsx satır 9137, sütun I | 253.75314 | ✓ |
| 5 | 206050168 | TYT | max@2025 | 283.96861 | yks2025_puan_tablo3.xlsx satır 9137, sütun J | 283.96861 | ✓ |
| 5 | 206050168 | TYT | yilSirasi@2025 | 1487884 | yks2026_kilavuz_tablo3.xls satır 10039, sütun J | 1487884 | ✓ |
| 5 | 206050168 | TYT | kont@2024 | 11 | yks2024_puan_tablo3.xlsx satır 9343, sütun G | 11 | ✓ |
| 5 | 206050168 | TYT | yer@2024 | 11 | yks2024_puan_tablo3.xlsx satır 9343, sütun H | 11 | ✓ |
| 5 | 206050168 | TYT | min@2024 | 264.91859 | yks2024_puan_tablo3.xlsx satır 9343, sütun I | 264.91859 | ✓ |
| 5 | 206050168 | TYT | max@2024 | 278.62469 | yks2024_puan_tablo3.xlsx satır 9343, sütun J | 278.62469 | ✓ |
| 5 | 206050168 | TYT | yilSirasi@2024 | 1400707 | yks2025_kilavuz_tablo3.xls satır 10119, sütun K | 1400707 | ✓ |
| 6 | 102410193 | SAY | pt | SAY | yks2026_puan_tablo4.xlsx satır 2482, sütun F | SAY | ✓ |
| 6 | 102410193 | SAY | sure | 4 | yks2026_kilavuz_tablo4.xls satır 1922, sütun C | 4 | ✓ |
| 6 | 102410193 | SAY | kosul | [] | yks2026_kilavuz_tablo4.xls satır 1922, sütun J | [] | ✓ |
| 6 | 102410193 | SAY | sira | 236588 | yks2026_kilavuz_tablo4.xls satır 1922, sütun K (2025-YKS başarı sırası) | 236588 | ✓ |
| 6 | 102410193 | SAY | yeni | false | yks2026_kilavuz_tablo4.xls satır 1922, sütun L ("- - - -") | false | ✓ |
| 6 | 102410193 | SAY | baraj | null | yks2026_kilavuz.pdf: koşullarında (yok) baraj yok | null | ✓ |
| 6 | 102410193 | SAY | kont@2026 | 50 | yks2026_puan_tablo4.xlsx satır 2482, sütun G | 50 | ✓ |
| 6 | 102410193 | SAY | yer@2026 | 50 | yks2026_puan_tablo4.xlsx satır 2482, sütun H | 50 | ✓ |
| 6 | 102410193 | SAY | min@2026 | 337.265 | yks2026_puan_tablo4.xlsx satır 2482, sütun I | 337.265 | ✓ |
| 6 | 102410193 | SAY | max@2026 | 398.89516 | yks2026_puan_tablo4.xlsx satır 2482, sütun J | 398.89516 | ✓ |
| 6 | 102410193 | SAY | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 6 | 102410193 | SAY | kont@2025 | 50 | yks2025_puan_tablo4.xlsx satır 2480, sütun G | 50 | ✓ |
| 6 | 102410193 | SAY | yer@2025 | 52 | yks2025_puan_tablo4.xlsx satır 2480, sütun H | 52 | ✓ |
| 6 | 102410193 | SAY | min@2025 | 322.81515 | yks2025_puan_tablo4.xlsx satır 2480, sütun I | 322.81515 | ✓ |
| 6 | 102410193 | SAY | max@2025 | 360.44611 | yks2025_puan_tablo4.xlsx satır 2480, sütun J | 360.44611 | ✓ |
| 6 | 102410193 | SAY | yilSirasi@2025 | 236588 | yks2026_kilavuz_tablo4.xls satır 1922, sütun K | 236588 | ✓ |
| 6 | 102410193 | SAY | kont@2024 | 50 | yks2024_puan_tablo4.xlsx satır 2366, sütun G | 50 | ✓ |
| 6 | 102410193 | SAY | yer@2024 | 52 | yks2024_puan_tablo4.xlsx satır 2366, sütun H | 52 | ✓ |
| 6 | 102410193 | SAY | min@2024 | 304.77049 | yks2024_puan_tablo4.xlsx satır 2366, sütun I | 304.77049 | ✓ |
| 6 | 102410193 | SAY | max@2024 | 368.75203 | yks2024_puan_tablo4.xlsx satır 2366, sütun J | 368.75203 | ✓ |
| 6 | 102410193 | SAY | yilSirasi@2024 | 249928 | yks2025_kilavuz_tablo4.xls satır 1901, sütun L | 249928 | ✓ |
| 7 | 208800164 | SAY | pt | SAY | yks2026_puan_tablo4.xlsx satır 8788, sütun F | SAY | ✓ |
| 7 | 208800164 | SAY | sure | 4 | yks2026_kilavuz_tablo4.xls satır 12371, sütun C | 4 | ✓ |
| 7 | 208800164 | SAY | kosul | [18, 21, 64] | yks2026_kilavuz_tablo4.xls satır 12371, sütun J | [18, 21, 64] | ✓ |
| 7 | 208800164 | SAY | sira | 108711 | yks2026_kilavuz_tablo4.xls satır 12371, sütun K (2025-YKS başarı sırası) | 108711 | ✓ |
| 7 | 208800164 | SAY | yeni | false | yks2026_kilavuz_tablo4.xls satır 12371, sütun L ("- - - -") | false | ✓ |
| 7 | 208800164 | SAY | baraj | null | yks2026_kilavuz.pdf: koşullarında (18, 21, 64) baraj yok | null | ✓ |
| 7 | 208800164 | SAY | kont@2026 | 10 | yks2026_puan_tablo4.xlsx satır 8788, sütun G | 10 | ✓ |
| 7 | 208800164 | SAY | yer@2026 | 10 | yks2026_puan_tablo4.xlsx satır 8788, sütun H | 10 | ✓ |
| 7 | 208800164 | SAY | min@2026 | 423.57976 | yks2026_puan_tablo4.xlsx satır 8788, sütun I | 423.57976 | ✓ |
| 7 | 208800164 | SAY | max@2026 | 442.73077 | yks2026_puan_tablo4.xlsx satır 8788, sütun J | 442.73077 | ✓ |
| 7 | 208800164 | SAY | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 8 | 100990027 | TYT | pt | TYT | yks2026_puan_tablo3.xlsx satır 504, sütun F | TYT | ✓ |
| 8 | 100990027 | TYT | sure | 2 | yks2026_kilavuz_tablo3.xls satır 485, sütun C | 2 | ✓ |
| 8 | 100990027 | TYT | kosul | [] | yks2026_kilavuz_tablo3.xls satır 485, sütun I | [] | ✓ |
| 8 | 100990027 | TYT | sira | 1686214 | yks2026_kilavuz_tablo3.xls satır 485, sütun J (2025-YKS başarı sırası) | 1686214 | ✓ |
| 8 | 100990027 | TYT | yeni | false | yks2026_kilavuz_tablo3.xls satır 485, sütun K ("- - - -") | false | ✓ |
| 8 | 100990027 | TYT | baraj | null | yks2026_kilavuz.pdf: koşullarında (yok) baraj yok | null | ✓ |
| 8 | 100990027 | TYT | kont@2026 | 35 | yks2026_puan_tablo3.xlsx satır 504, sütun G | 35 | ✓ |
| 8 | 100990027 | TYT | yer@2026 | 36 | yks2026_puan_tablo3.xlsx satır 504, sütun H | 36 | ✓ |
| 8 | 100990027 | TYT | min@2026 | 249.11034 | yks2026_puan_tablo3.xlsx satır 504, sütun I | 249.11034 | ✓ |
| 8 | 100990027 | TYT | max@2026 | 281.14734 | yks2026_puan_tablo3.xlsx satır 504, sütun J | 281.14734 | ✓ |
| 8 | 100990027 | TYT | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 8 | 100990027 | TYT | kont@2025 | 30 | yks2025_puan_tablo3.xlsx satır 511, sütun G | 30 | ✓ |
| 8 | 100990027 | TYT | yer@2025 | 31 | yks2025_puan_tablo3.xlsx satır 511, sütun H | 31 | ✓ |
| 8 | 100990027 | TYT | min@2025 | 240.23534 | yks2025_puan_tablo3.xlsx satır 511, sütun I | 240.23534 | ✓ |
| 8 | 100990027 | TYT | max@2025 | 276.69337 | yks2025_puan_tablo3.xlsx satır 511, sütun J | 276.69337 | ✓ |
| 8 | 100990027 | TYT | yilSirasi@2025 | 1686214 | yks2026_kilavuz_tablo3.xls satır 485, sütun J | 1686214 | ✓ |
| 8 | 100990027 | TYT | kont@2024 | 30 | yks2024_puan_tablo3.xlsx satır 511, sütun G | 30 | ✓ |
| 8 | 100990027 | TYT | yer@2024 | 31 | yks2024_puan_tablo3.xlsx satır 511, sütun H | 31 | ✓ |
| 8 | 100990027 | TYT | min@2024 | 234.86293 | yks2024_puan_tablo3.xlsx satır 511, sütun I | 234.86293 | ✓ |
| 8 | 100990027 | TYT | max@2024 | 281.78206 | yks2024_puan_tablo3.xlsx satır 511, sütun J | 281.78206 | ✓ |
| 8 | 100990027 | TYT | yilSirasi@2024 | 1922238 | yks2025_kilavuz_tablo3.xls satır 490, sütun K | 1922238 | ✓ |
| 9 | 205053783 | TYT | pt | TYT | yks2026_puan_tablo3.xlsx satır 5336, sütun F | TYT | ✓ |
| 9 | 205053783 | TYT | sure | 2 | yks2026_kilavuz_tablo3.xls satır 9090, sütun C | 2 | ✓ |
| 9 | 205053783 | TYT | kosul | [18, 21, 64] | yks2026_kilavuz_tablo3.xls satır 9090, sütun I | [18, 21, 64] | ✓ |
| 9 | 205053783 | TYT | sira | 1757987 | yks2026_kilavuz_tablo3.xls satır 9090, sütun J (2025-YKS başarı sırası) | 1757987 | ✓ |
| 9 | 205053783 | TYT | yeni | false | yks2026_kilavuz_tablo3.xls satır 9090, sütun K ("- - - -") | false | ✓ |
| 9 | 205053783 | TYT | baraj | null | yks2026_kilavuz.pdf: koşullarında (18, 21, 64) baraj yok | null | ✓ |
| 9 | 205053783 | TYT | kont@2026 | 60 | yks2026_puan_tablo3.xlsx satır 5336, sütun G | 60 | ✓ |
| 9 | 205053783 | TYT | yer@2026 | 60 | yks2026_puan_tablo3.xlsx satır 5336, sütun H | 60 | ✓ |
| 9 | 205053783 | TYT | min@2026 | 214.92236 | yks2026_puan_tablo3.xlsx satır 5336, sütun I | 214.92236 | ✓ |
| 9 | 205053783 | TYT | max@2026 | 274.79498 | yks2026_puan_tablo3.xlsx satır 5336, sütun J | 274.79498 | ✓ |
| 9 | 205053783 | TYT | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 9 | 205053783 | TYT | kont@2025 | 67 | yks2025_puan_tablo3.xlsx satır 5333, sütun G | 67 | ✓ |
| 9 | 205053783 | TYT | yer@2025 | 67 | yks2025_puan_tablo3.xlsx satır 5333, sütun H | 67 | ✓ |
| 9 | 205053783 | TYT | min@2025 | 235.32443 | yks2025_puan_tablo3.xlsx satır 5333, sütun I | 235.32443 | ✓ |
| 9 | 205053783 | TYT | max@2025 | 273.33711 | yks2025_puan_tablo3.xlsx satır 5333, sütun J | 273.33711 | ✓ |
| 9 | 205053783 | TYT | yilSirasi@2025 | 1757987 | yks2026_kilavuz_tablo3.xls satır 9090, sütun J | 1757987 | ✓ |
| 9 | 205053783 | TYT | kont@2024 | 66 | yks2024_puan_tablo3.xlsx satır 5516, sütun G | 66 | ✓ |
| 9 | 205053783 | TYT | yer@2024 | 66 | yks2024_puan_tablo3.xlsx satır 5516, sütun H | 66 | ✓ |
| 9 | 205053783 | TYT | min@2024 | 209.81312 | yks2024_puan_tablo3.xlsx satır 5516, sütun I | 209.81312 | ✓ |
| 9 | 205053783 | TYT | max@2024 | 262.33833 | yks2024_puan_tablo3.xlsx satır 5516, sütun J | 262.33833 | ✓ |
| 9 | 205053783 | TYT | yilSirasi@2024 | 2380511 | yks2025_kilavuz_tablo3.xls satır 9159, sütun K | 2380511 | ✓ |
| 10 | 105050612 | TYT | pt | TYT | yks2026_puan_tablo3.xlsx satır 3428, sütun F | TYT | ✓ |
| 10 | 105050612 | TYT | sure | 2 | yks2026_kilavuz_tablo3.xls satır 2835, sütun C | 2 | ✓ |
| 10 | 105050612 | TYT | kosul | [] | yks2026_kilavuz_tablo3.xls satır 2835, sütun I | [] | ✓ |
| 10 | 105050612 | TYT | sira | 1658803 | yks2026_kilavuz_tablo3.xls satır 2835, sütun J (2025-YKS başarı sırası) | 1658803 | ✓ |
| 10 | 105050612 | TYT | yeni | false | yks2026_kilavuz_tablo3.xls satır 2835, sütun K ("- - - -") | false | ✓ |
| 10 | 105050612 | TYT | baraj | null | yks2026_kilavuz.pdf: koşullarında (yok) baraj yok | null | ✓ |
| 10 | 105050612 | TYT | kont@2026 | 35 | yks2026_puan_tablo3.xlsx satır 3428, sütun G | 35 | ✓ |
| 10 | 105050612 | TYT | yer@2026 | 36 | yks2026_puan_tablo3.xlsx satır 3428, sütun H | 36 | ✓ |
| 10 | 105050612 | TYT | min@2026 | 256.36108 | yks2026_puan_tablo3.xlsx satır 3428, sütun I | 256.36108 | ✓ |
| 10 | 105050612 | TYT | max@2026 | 324.12168 | yks2026_puan_tablo3.xlsx satır 3428, sütun J | 324.12168 | ✓ |
| 10 | 105050612 | TYT | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 10 | 105050612 | TYT | kont@2025 | 40 | yks2025_puan_tablo3.xlsx satır 3441, sütun G | 40 | ✓ |
| 10 | 105050612 | TYT | yer@2025 | 41 | yks2025_puan_tablo3.xlsx satır 3441, sütun H | 41 | ✓ |
| 10 | 105050612 | TYT | min@2025 | 242.09862 | yks2025_puan_tablo3.xlsx satır 3441, sütun I | 242.09862 | ✓ |
| 10 | 105050612 | TYT | max@2025 | 297.09733 | yks2025_puan_tablo3.xlsx satır 3441, sütun J | 297.09733 | ✓ |
| 10 | 105050612 | TYT | yilSirasi@2025 | 1658803 | yks2026_kilavuz_tablo3.xls satır 2835, sütun J | 1658803 | ✓ |
| 10 | 105050612 | TYT | kont@2024 | 40 | yks2024_puan_tablo3.xlsx satır 3308, sütun G | 40 | ✓ |
| 10 | 105050612 | TYT | yer@2024 | 41 | yks2024_puan_tablo3.xlsx satır 3308, sütun H | 41 | ✓ |
| 10 | 105050612 | TYT | min@2024 | 230.70504 | yks2024_puan_tablo3.xlsx satır 3308, sütun I | 230.70504 | ✓ |
| 10 | 105050612 | TYT | max@2024 | 315.20566 | yks2024_puan_tablo3.xlsx satır 3308, sütun J | 315.20566 | ✓ |
| 10 | 105050612 | TYT | yilSirasi@2024 | 1998876 | yks2025_kilavuz_tablo3.xls satır 2864, sütun K | 1998876 | ✓ |
| 11 | 100610376 | SAY | pt | SAY | yks2026_puan_tablo4.xlsx satır 8310, sütun F | SAY | ✓ |
| 11 | 100610376 | SAY | sure | 4 | yks2026_kilavuz_tablo4.xls satır 5006, sütun C | 4 | ✓ |
| 11 | 100610376 | SAY | kosul | [] | yks2026_kilavuz_tablo4.xls satır 5006, sütun J | [] | ✓ |
| 11 | 100610376 | SAY | sira | 447863 | yks2026_kilavuz_tablo4.xls satır 5006, sütun K (2025-YKS başarı sırası) | 447863 | ✓ |
| 11 | 100610376 | SAY | yeni | false | yks2026_kilavuz_tablo4.xls satır 5006, sütun L ("- - - -") | false | ✓ |
| 11 | 100610376 | SAY | baraj | null | yks2026_kilavuz.pdf: koşullarında (yok) baraj yok | null | ✓ |
| 11 | 100610376 | SAY | kont@2026 | 40 | yks2026_puan_tablo4.xlsx satır 8310, sütun G | 40 | ✓ |
| 11 | 100610376 | SAY | yer@2026 | 41 | yks2026_puan_tablo4.xlsx satır 8310, sütun H | 41 | ✓ |
| 11 | 100610376 | SAY | min@2026 | 277.39196 | yks2026_puan_tablo4.xlsx satır 8310, sütun I | 277.39196 | ✓ |
| 11 | 100610376 | SAY | max@2026 | 311.68366 | yks2026_puan_tablo4.xlsx satır 8310, sütun J | 311.68366 | ✓ |
| 11 | 100610376 | SAY | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 11 | 100610376 | SAY | kont@2025 | 50 | yks2025_puan_tablo4.xlsx satır 8291, sütun G | 50 | ✓ |
| 11 | 100610376 | SAY | yer@2025 | 52 | yks2025_puan_tablo4.xlsx satır 8291, sütun H | 52 | ✓ |
| 11 | 100610376 | SAY | min@2025 | 270.33684 | yks2025_puan_tablo4.xlsx satır 8291, sütun I | 270.33684 | ✓ |
| 11 | 100610376 | SAY | max@2025 | 363.29503 | yks2025_puan_tablo4.xlsx satır 8291, sütun J | 363.29503 | ✓ |
| 11 | 100610376 | SAY | yilSirasi@2025 | 447863 | yks2026_kilavuz_tablo4.xls satır 5006, sütun K | 447863 | ✓ |
| 11 | 100610376 | SAY | kont@2024 | 50 | yks2024_puan_tablo4.xlsx satır 7970, sütun G | 50 | ✓ |
| 11 | 100610376 | SAY | yer@2024 | 51 | yks2024_puan_tablo4.xlsx satır 7970, sütun H | 51 | ✓ |
| 11 | 100610376 | SAY | min@2024 | 259.7087 | yks2024_puan_tablo4.xlsx satır 7970, sütun I | 259.7087 | ✓ |
| 11 | 100610376 | SAY | max@2024 | 283.3789 | yks2024_puan_tablo4.xlsx satır 7970, sütun J | 283.3789 | ✓ |
| 11 | 100610376 | SAY | yilSirasi@2024 | 455767 | yks2025_kilavuz_tablo4.xls satır 4972, sütun L | 455767 | ✓ |
| 12 | 300290399 | DİL | pt | DİL | yks2026_puan_tablo4.xlsx satır 4122, sütun F | DİL | ✓ |
| 12 | 300290399 | DİL | sure | 4 | yks2026_kilavuz_tablo4.xls satır 13698, sütun C | 4 | ✓ |
| 12 | 300290399 | DİL | kosul | [18, 19, 21, 22, 23, 24, 64] | yks2026_kilavuz_tablo4.xls satır 13698, sütun J | [18, 19, 21, 22, 23, 24, 64] | ✓ |
| 12 | 300290399 | DİL | sira | null | yks2026_kilavuz_tablo4.xls satır 13698, sütun K (2025-YKS başarı sırası) | null | ✓ |
| 12 | 300290399 | DİL | yeni | false | yks2026_kilavuz_tablo4.xls satır 13698, sütun L ("- - - -") | false | ✓ |
| 12 | 300290399 | DİL | baraj | null | yks2026_kilavuz.pdf: koşullarında (18, 19, 21, 22, 23, 24, 64) baraj yok | null | ✓ |
| 12 | 300290399 | DİL | kont@2026 | 7 | yks2026_puan_tablo4.xlsx satır 4122, sütun G | 7 | ✓ |
| 12 | 300290399 | DİL | yer@2026 | 7 | yks2026_puan_tablo4.xlsx satır 4122, sütun H | 7 | ✓ |
| 12 | 300290399 | DİL | min@2026 | 210.81829 | yks2026_puan_tablo4.xlsx satır 4122, sütun I | 210.81829 | ✓ |
| 12 | 300290399 | DİL | max@2026 | 338.13683 | yks2026_puan_tablo4.xlsx satır 4122, sütun J | 338.13683 | ✓ |
| 12 | 300290399 | DİL | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 12 | 300290399 | DİL | kont@2025 | 15 | yks2025_puan_tablo4.xlsx satır 4103, sütun G | 15 | ✓ |
| 12 | 300290399 | DİL | yer@2025 | 13 | yks2025_puan_tablo4.xlsx satır 4103, sütun H | 13 | ✓ |
| 12 | 300290399 | DİL | min@2025 | 220.8258 | yks2025_puan_tablo4.xlsx satır 4103, sütun I | 220.8258 | ✓ |
| 12 | 300290399 | DİL | max@2025 | 345.99616 | yks2025_puan_tablo4.xlsx satır 4103, sütun J | 345.99616 | ✓ |
| 12 | 300290399 | DİL | yilSirasi@2025 | null | yks2026_kilavuz_tablo4.xls satır 13698, sütun K | null | ✓ |
| 12 | 300290399 | DİL | kont@2024 | 10 | yks2024_puan_tablo4.xlsx satır 3946, sütun G | 10 | ✓ |
| 12 | 300290399 | DİL | yer@2024 | 10 | yks2024_puan_tablo4.xlsx satır 3946, sütun H | 10 | ✓ |
| 12 | 300290399 | DİL | min@2024 | 260.48978 | yks2024_puan_tablo4.xlsx satır 3946, sütun I | 260.48978 | ✓ |
| 12 | 300290399 | DİL | max@2024 | 373.52331 | yks2024_puan_tablo4.xlsx satır 3946, sütun J | 373.52331 | ✓ |
| 12 | 300290399 | DİL | yilSirasi@2024 | 96776 | yks2025_kilavuz_tablo4.xls satır 13809, sütun L | 96776 | ✓ |
| 13 | 109790471 | TYT | pt | TYT | yks2026_puan_tablo3.xlsx satır 1997, sütun F | TYT | ✓ |
| 13 | 109790471 | TYT | sure | 2 | yks2026_kilavuz_tablo3.xls satır 1669, sütun C | 2 | ✓ |
| 13 | 109790471 | TYT | kosul | [] | yks2026_kilavuz_tablo3.xls satır 1669, sütun I | [] | ✓ |
| 13 | 109790471 | TYT | sira | 1290918 | yks2026_kilavuz_tablo3.xls satır 1669, sütun J (2025-YKS başarı sırası) | 1290918 | ✓ |
| 13 | 109790471 | TYT | yeni | false | yks2026_kilavuz_tablo3.xls satır 1669, sütun K ("- - - -") | false | ✓ |
| 13 | 109790471 | TYT | baraj | null | yks2026_kilavuz.pdf: koşullarında (yok) baraj yok | null | ✓ |
| 13 | 109790471 | TYT | kont@2026 | 25 | yks2026_puan_tablo3.xlsx satır 1997, sütun G | 25 | ✓ |
| 13 | 109790471 | TYT | yer@2026 | 26 | yks2026_puan_tablo3.xlsx satır 1997, sütun H | 26 | ✓ |
| 13 | 109790471 | TYT | min@2026 | 278.60037 | yks2026_puan_tablo3.xlsx satır 1997, sütun I | 278.60037 | ✓ |
| 13 | 109790471 | TYT | max@2026 | 376.68341 | yks2026_puan_tablo3.xlsx satır 1997, sütun J | 376.68341 | ✓ |
| 13 | 109790471 | TYT | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 13 | 109790471 | TYT | kont@2025 | 25 | yks2025_puan_tablo3.xlsx satır 2002, sütun G | 25 | ✓ |
| 13 | 109790471 | TYT | yer@2025 | 26 | yks2025_puan_tablo3.xlsx satır 2002, sütun H | 26 | ✓ |
| 13 | 109790471 | TYT | min@2025 | 267.2391 | yks2025_puan_tablo3.xlsx satır 2002, sütun I | 267.2391 | ✓ |
| 13 | 109790471 | TYT | max@2025 | 346.41819 | yks2025_puan_tablo3.xlsx satır 2002, sütun J | 346.41819 | ✓ |
| 13 | 109790471 | TYT | yilSirasi@2025 | 1290918 | yks2026_kilavuz_tablo3.xls satır 1669, sütun J | 1290918 | ✓ |
| 13 | 109790471 | TYT | kont@2024 | 25 | yks2024_puan_tablo3.xlsx satır 1961, sütun G | 25 | ✓ |
| 13 | 109790471 | TYT | yer@2024 | 26 | yks2024_puan_tablo3.xlsx satır 1961, sütun H | 26 | ✓ |
| 13 | 109790471 | TYT | min@2024 | 278.20848 | yks2024_puan_tablo3.xlsx satır 1961, sütun I | 278.20848 | ✓ |
| 13 | 109790471 | TYT | max@2024 | 382.96132 | yks2024_puan_tablo3.xlsx satır 1961, sütun J | 382.96132 | ✓ |
| 13 | 109790471 | TYT | yilSirasi@2024 | 1190182 | yks2025_kilavuz_tablo3.xls satır 1682, sütun K | 1190182 | ✓ |
| 14 | 300710619 | SAY | pt | SAY | yks2026_puan_tablo4.xlsx satır 4284, sütun F | SAY | ✓ |
| 14 | 300710619 | SAY | sure | 4 | yks2026_kilavuz_tablo4.xls satır 13883, sütun C | 4 | ✓ |
| 14 | 300710619 | SAY | kosul | [18, 19, 21, 64] | yks2026_kilavuz_tablo4.xls satır 13883, sütun J | [18, 19, 21, 64] | ✓ |
| 14 | 300710619 | SAY | sira | 1148442 | yks2026_kilavuz_tablo4.xls satır 13883, sütun K (2025-YKS başarı sırası) | 1148442 | ✓ |
| 14 | 300710619 | SAY | yeni | false | yks2026_kilavuz_tablo4.xls satır 13883, sütun L ("- - - -") | false | ✓ |
| 14 | 300710619 | SAY | baraj | null | yks2026_kilavuz.pdf: koşullarında (18, 19, 21, 64) baraj yok | null | ✓ |
| 14 | 300710619 | SAY | kont@2026 | 25 | yks2026_puan_tablo4.xlsx satır 4284, sütun G | 25 | ✓ |
| 14 | 300710619 | SAY | yer@2026 | 25 | yks2026_puan_tablo4.xlsx satır 4284, sütun H | 25 | ✓ |
| 14 | 300710619 | SAY | min@2026 | 189.17686 | yks2026_puan_tablo4.xlsx satır 4284, sütun I | 189.17686 | ✓ |
| 14 | 300710619 | SAY | max@2026 | 265.18574 | yks2026_puan_tablo4.xlsx satır 4284, sütun J | 265.18574 | ✓ |
| 14 | 300710619 | SAY | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 14 | 300710619 | SAY | kont@2025 | 25 | yks2025_puan_tablo4.xlsx satır 4260, sütun G | 25 | ✓ |
| 14 | 300710619 | SAY | yer@2025 | 25 | yks2025_puan_tablo4.xlsx satır 4260, sütun H | 25 | ✓ |
| 14 | 300710619 | SAY | min@2025 | 200.48471 | yks2025_puan_tablo4.xlsx satır 4260, sütun I | 200.48471 | ✓ |
| 14 | 300710619 | SAY | max@2025 | 261.69028 | yks2025_puan_tablo4.xlsx satır 4260, sütun J | 261.69028 | ✓ |
| 14 | 300710619 | SAY | yilSirasi@2025 | 1148442 | yks2026_kilavuz_tablo4.xls satır 13883, sütun K | 1148442 | ✓ |
| 14 | 300710619 | SAY | kont@2024 | 25 | yks2024_puan_tablo4.xlsx satır 4134, sütun G | 25 | ✓ |
| 14 | 300710619 | SAY | yer@2024 | 25 | yks2024_puan_tablo4.xlsx satır 4134, sütun H | 25 | ✓ |
| 14 | 300710619 | SAY | min@2024 | 197.38712 | yks2024_puan_tablo4.xlsx satır 4134, sütun I | 197.38712 | ✓ |
| 14 | 300710619 | SAY | max@2024 | 246.97374 | yks2024_puan_tablo4.xlsx satır 4134, sütun J | 246.97374 | ✓ |
| 14 | 300710619 | SAY | yilSirasi@2024 | 1141023 | yks2025_kilavuz_tablo4.xls satır 13991, sütun L | 1141023 | ✓ |
| 15 | 112151086 | TYT | pt | TYT | yks2026_puan_tablo3.xlsx satır 8596, sütun F | TYT | ✓ |
| 15 | 112151086 | TYT | sure | 2 | yks2026_kilavuz_tablo3.xls satır 6180, sütun C | 2 | ✓ |
| 15 | 112151086 | TYT | kosul | [] | yks2026_kilavuz_tablo3.xls satır 6180, sütun I | [] | ✓ |
| 15 | 112151086 | TYT | sira | 1265354 | yks2026_kilavuz_tablo3.xls satır 6180, sütun J (2025-YKS başarı sırası) | 1265354 | ✓ |
| 15 | 112151086 | TYT | yeni | false | yks2026_kilavuz_tablo3.xls satır 6180, sütun K ("- - - -") | false | ✓ |
| 15 | 112151086 | TYT | baraj | null | yks2026_kilavuz.pdf: koşullarında (yok) baraj yok | null | ✓ |
| 15 | 112151086 | TYT | kont@2026 | 35 | yks2026_puan_tablo3.xlsx satır 8596, sütun G | 35 | ✓ |
| 15 | 112151086 | TYT | yer@2026 | 36 | yks2026_puan_tablo3.xlsx satır 8596, sütun H | 36 | ✓ |
| 15 | 112151086 | TYT | min@2026 | 275.44449 | yks2026_puan_tablo3.xlsx satır 8596, sütun I | 275.44449 | ✓ |
| 15 | 112151086 | TYT | max@2026 | 303.30745 | yks2026_puan_tablo3.xlsx satır 8596, sütun J | 303.30745 | ✓ |
| 15 | 112151086 | TYT | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 15 | 112151086 | TYT | kont@2025 | 30 | yks2025_puan_tablo3.xlsx satır 8639, sütun G | 30 | ✓ |
| 15 | 112151086 | TYT | yer@2025 | 31 | yks2025_puan_tablo3.xlsx satır 8639, sütun H | 31 | ✓ |
| 15 | 112151086 | TYT | min@2025 | 269.01228 | yks2025_puan_tablo3.xlsx satır 8639, sütun I | 269.01228 | ✓ |
| 15 | 112151086 | TYT | max@2025 | 287.95271 | yks2025_puan_tablo3.xlsx satır 8639, sütun J | 287.95271 | ✓ |
| 15 | 112151086 | TYT | yilSirasi@2025 | 1265354 | yks2026_kilavuz_tablo3.xls satır 6180, sütun J | 1265354 | ✓ |
| 15 | 112151086 | TYT | kont@2024 | 70 | yks2024_puan_tablo3.xlsx satır 8805, sütun G | 70 | ✓ |
| 15 | 112151086 | TYT | yer@2024 | 72 | yks2024_puan_tablo3.xlsx satır 8805, sütun H | 72 | ✓ |
| 15 | 112151086 | TYT | min@2024 | 251.70761 | yks2024_puan_tablo3.xlsx satır 8805, sütun I | 251.70761 | ✓ |
| 15 | 112151086 | TYT | max@2024 | 295.98744 | yks2024_puan_tablo3.xlsx satır 8805, sütun J | 295.98744 | ✓ |
| 15 | 112151086 | TYT | yilSirasi@2024 | 1623032 | yks2025_kilavuz_tablo3.xls satır 6260, sütun K | 1623032 | ✓ |
| 16 | 202351103 | TYT | pt | TYT | yks2026_puan_tablo3.xlsx satır 3949, sütun F | TYT | ✓ |
| 16 | 202351103 | TYT | sure | 2 | yks2026_kilavuz_tablo3.xls satır 7655, sütun C | 2 | ✓ |
| 16 | 202351103 | TYT | kosul | [18, 21, 64] | yks2026_kilavuz_tablo3.xls satır 7655, sütun I | [18, 21, 64] | ✓ |
| 16 | 202351103 | TYT | sira | 642985 | yks2026_kilavuz_tablo3.xls satır 7655, sütun J (2025-YKS başarı sırası) | 642985 | ✓ |
| 16 | 202351103 | TYT | yeni | false | yks2026_kilavuz_tablo3.xls satır 7655, sütun K ("- - - -") | false | ✓ |
| 16 | 202351103 | TYT | baraj | null | yks2026_kilavuz.pdf: koşullarında (18, 21, 64) baraj yok | null | ✓ |
| 16 | 202351103 | TYT | kont@2026 | 3 | yks2026_puan_tablo3.xlsx satır 3949, sütun G | 3 | ✓ |
| 16 | 202351103 | TYT | yer@2026 | 3 | yks2026_puan_tablo3.xlsx satır 3949, sütun H | 3 | ✓ |
| 16 | 202351103 | TYT | min@2026 | 325.45103 | yks2026_puan_tablo3.xlsx satır 3949, sütun I | 325.45103 | ✓ |
| 16 | 202351103 | TYT | max@2026 | 326.1964 | yks2026_puan_tablo3.xlsx satır 3949, sütun J | 326.1964 | ✓ |
| 16 | 202351103 | TYT | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 16 | 202351103 | TYT | kont@2025 | 5 | yks2025_puan_tablo3.xlsx satır 3966, sütun G | 5 | ✓ |
| 16 | 202351103 | TYT | yer@2025 | 5 | yks2025_puan_tablo3.xlsx satır 3966, sütun H | 5 | ✓ |
| 16 | 202351103 | TYT | min@2025 | 319.18648 | yks2025_puan_tablo3.xlsx satır 3966, sütun I | 319.18648 | ✓ |
| 16 | 202351103 | TYT | max@2025 | 340.88808 | yks2025_puan_tablo3.xlsx satır 3966, sütun J | 340.88808 | ✓ |
| 16 | 202351103 | TYT | yilSirasi@2025 | 642985 | yks2026_kilavuz_tablo3.xls satır 7655, sütun J | 642985 | ✓ |
| 16 | 202351103 | TYT | kont@2024 | 5 | yks2024_puan_tablo3.xlsx satır 3846, sütun G | 5 | ✓ |
| 16 | 202351103 | TYT | yer@2024 | 5 | yks2024_puan_tablo3.xlsx satır 3846, sütun H | 5 | ✓ |
| 16 | 202351103 | TYT | min@2024 | 310.15527 | yks2024_puan_tablo3.xlsx satır 3846, sütun I | 310.15527 | ✓ |
| 16 | 202351103 | TYT | max@2024 | 314.52242 | yks2024_puan_tablo3.xlsx satır 3846, sütun J | 314.52242 | ✓ |
| 16 | 202351103 | TYT | yilSirasi@2024 | 759879 | yks2025_kilavuz_tablo3.xls satır 7744, sütun K | 759879 | ✓ |
| 17 | 206550806 | TYT | pt | TYT | yks2026_puan_tablo3.xlsx satır 8869, sütun F | TYT | ✓ |
| 17 | 206550806 | TYT | sure | 2 | yks2026_kilavuz_tablo3.xls satır 10005, sütun C | 2 | ✓ |
| 17 | 206550806 | TYT | kosul | [18, 21, 64] | yks2026_kilavuz_tablo3.xls satır 10005, sütun I | [18, 21, 64] | ✓ |
| 17 | 206550806 | TYT | sira | null | yks2026_kilavuz_tablo3.xls satır 10005, sütun J (2025-YKS başarı sırası) | null | ✓ |
| 17 | 206550806 | TYT | yeni | false | yks2026_kilavuz_tablo3.xls satır 10005, sütun K ("- - - -") | false | ✓ |
| 17 | 206550806 | TYT | baraj | null | yks2026_kilavuz.pdf: koşullarında (18, 21, 64) baraj yok | null | ✓ |
| 17 | 206550806 | TYT | kont@2026 | 38 | yks2026_puan_tablo3.xlsx satır 8869, sütun G | 38 | ✓ |
| 17 | 206550806 | TYT | yer@2026 | 18 | yks2026_puan_tablo3.xlsx satır 8869, sütun H | 18 | ✓ |
| 17 | 206550806 | TYT | min@2026 | 183.46135 | yks2026_puan_tablo3.xlsx satır 8869, sütun I | 183.46135 | ✓ |
| 17 | 206550806 | TYT | max@2026 | 278.01609 | yks2026_puan_tablo3.xlsx satır 8869, sütun J | 278.01609 | ✓ |
| 17 | 206550806 | TYT | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 17 | 206550806 | TYT | kont@2025 | 38 | yks2025_puan_tablo3.xlsx satır 8924, sütun G | 38 | ✓ |
| 17 | 206550806 | TYT | yer@2025 | 36 | yks2025_puan_tablo3.xlsx satır 8924, sütun H | 36 | ✓ |
| 17 | 206550806 | TYT | min@2025 | 171.28296 | yks2025_puan_tablo3.xlsx satır 8924, sütun I | 171.28296 | ✓ |
| 17 | 206550806 | TYT | max@2025 | 301.63485 | yks2025_puan_tablo3.xlsx satır 8924, sütun J | 301.63485 | ✓ |
| 17 | 206550806 | TYT | yilSirasi@2025 | null | yks2026_kilavuz_tablo3.xls satır 10005, sütun J | null | ✓ |
| 17 | 206550806 | TYT | kont@2024 | 38 | yks2024_puan_tablo3.xlsx satır 9119, sütun G | 38 | ✓ |
| 17 | 206550806 | TYT | yer@2024 | 38 | yks2024_puan_tablo3.xlsx satır 9119, sütun H | 38 | ✓ |
| 17 | 206550806 | TYT | min@2024 | 204.52132 | yks2024_puan_tablo3.xlsx satır 9119, sütun I | 204.52132 | ✓ |
| 17 | 206550806 | TYT | max@2024 | 278.44521 | yks2024_puan_tablo3.xlsx satır 9119, sütun J | 278.44521 | ✓ |
| 17 | 206550806 | TYT | yilSirasi@2024 | 2469110 | yks2025_kilavuz_tablo3.xls satır 10075, sütun K | 2469110 | ✓ |
| 18 | 112370764 | SAY | pt | SAY | yks2026_puan_tablo4.xlsx satır 8098, sütun F | SAY | ✓ |
| 18 | 112370764 | SAY | sure | 4 | yks2026_kilavuz_tablo4.xls satır 4855, sütun C | 4 | ✓ |
| 18 | 112370764 | SAY | kosul | [144] | yks2026_kilavuz_tablo4.xls satır 4855, sütun J | [144] | ✓ |
| 18 | 112370764 | SAY | sira | 131834 | yks2026_kilavuz_tablo4.xls satır 4855, sütun K (2025-YKS başarı sırası) | 131834 | ✓ |
| 18 | 112370764 | SAY | yeni | false | yks2026_kilavuz_tablo4.xls satır 4855, sütun L ("- - - -") | false | ✓ |
| 18 | 112370764 | SAY | baraj | 300000 | yks2026_kilavuz.pdf s.545 Bk. 144 | 300000 | ✓ |
| 18 | 112370764 | SAY | kont@2026 | 75 | yks2026_puan_tablo4.xlsx satır 8098, sütun G | 75 | ✓ |
| 18 | 112370764 | SAY | yer@2026 | 76 | yks2026_puan_tablo4.xlsx satır 8098, sütun H | 76 | ✓ |
| 18 | 112370764 | SAY | min@2026 | 366.6447 | yks2026_puan_tablo4.xlsx satır 8098, sütun I | 366.6447 | ✓ |
| 18 | 112370764 | SAY | max@2026 | 400.8973 | yks2026_puan_tablo4.xlsx satır 8098, sütun J | 400.8973 | ✓ |
| 18 | 112370764 | SAY | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 18 | 112370764 | SAY | kont@2025 | 75 | yks2025_puan_tablo4.xlsx satır 8085, sütun G | 75 | ✓ |
| 18 | 112370764 | SAY | yer@2025 | 76 | yks2025_puan_tablo4.xlsx satır 8085, sütun H | 76 | ✓ |
| 18 | 112370764 | SAY | min@2025 | 375.25292 | yks2025_puan_tablo4.xlsx satır 8085, sütun I | 375.25292 | ✓ |
| 18 | 112370764 | SAY | max@2025 | 410.22653 | yks2025_puan_tablo4.xlsx satır 8085, sütun J | 410.22653 | ✓ |
| 18 | 112370764 | SAY | yilSirasi@2025 | 131834 | yks2026_kilavuz_tablo4.xls satır 4855, sütun K | 131834 | ✓ |
| 18 | 112370764 | SAY | kont@2024 | 75 | yks2024_puan_tablo4.xlsx satır 7758, sütun G | 75 | ✓ |
| 18 | 112370764 | SAY | yer@2024 | 75 | yks2024_puan_tablo4.xlsx satır 7758, sütun H | 75 | ✓ |
| 18 | 112370764 | SAY | min@2024 | 369.24673 | yks2024_puan_tablo4.xlsx satır 7758, sütun I | 369.24673 | ✓ |
| 18 | 112370764 | SAY | max@2024 | 410.12066 | yks2024_puan_tablo4.xlsx satır 7758, sütun J | 410.12066 | ✓ |
| 18 | 112370764 | SAY | yilSirasi@2024 | 119058 | yks2025_kilavuz_tablo4.xls satır 4822, sütun L | 119058 | ✓ |
| 19 | 204090118 | TYT | pt | TYT | yks2026_puan_tablo3.xlsx satır 6623, sütun F | TYT | ✓ |
| 19 | 204090118 | TYT | sure | 2 | yks2026_kilavuz_tablo3.xls satır 9606, sütun C | 2 | ✓ |
| 19 | 204090118 | TYT | kosul | [18, 64] | yks2026_kilavuz_tablo3.xls satır 9606, sütun I | [18, 64] | ✓ |
| 19 | 204090118 | TYT | sira | null | yks2026_kilavuz_tablo3.xls satır 9606, sütun J (2025-YKS başarı sırası) | null | ✓ |
| 19 | 204090118 | TYT | yeni | false | yks2026_kilavuz_tablo3.xls satır 9606, sütun K ("- - - -") | false | ✓ |
| 19 | 204090118 | TYT | baraj | null | yks2026_kilavuz.pdf: koşullarında (18, 64) baraj yok | null | ✓ |
| 19 | 204090118 | TYT | kont@2026 | 18 | yks2026_puan_tablo3.xlsx satır 6623, sütun G | 18 | ✓ |
| 19 | 204090118 | TYT | yer@2026 | 7 | yks2026_puan_tablo3.xlsx satır 6623, sütun H | 7 | ✓ |
| 19 | 204090118 | TYT | min@2026 | 206.11833 | yks2026_puan_tablo3.xlsx satır 6623, sütun I | 206.11833 | ✓ |
| 19 | 204090118 | TYT | max@2026 | 238.93829 | yks2026_puan_tablo3.xlsx satır 6623, sütun J | 238.93829 | ✓ |
| 19 | 204090118 | TYT | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 19 | 204090118 | TYT | kont@2025 | 28 | yks2025_puan_tablo3.xlsx satır 6626, sütun G | 28 | ✓ |
| 19 | 204090118 | TYT | yer@2025 | 19 | yks2025_puan_tablo3.xlsx satır 6626, sütun H | 19 | ✓ |
| 19 | 204090118 | TYT | min@2025 | 172.20836 | yks2025_puan_tablo3.xlsx satır 6626, sütun I | 172.20836 | ✓ |
| 19 | 204090118 | TYT | max@2025 | 306.3374 | yks2025_puan_tablo3.xlsx satır 6626, sütun J | 306.3374 | ✓ |
| 19 | 204090118 | TYT | yilSirasi@2025 | null | yks2026_kilavuz_tablo3.xls satır 9606, sütun J | null | ✓ |
| 19 | 204090118 | TYT | kont@2024 | 34 | yks2024_puan_tablo3.xlsx satır 6848, sütun G | 34 | ✓ |
| 19 | 204090118 | TYT | yer@2024 | 34 | yks2024_puan_tablo3.xlsx satır 6848, sütun H | 34 | ✓ |
| 19 | 204090118 | TYT | min@2024 | 211.24826 | yks2024_puan_tablo3.xlsx satır 6848, sütun I | 211.24826 | ✓ |
| 19 | 204090118 | TYT | max@2024 | 289.83762 | yks2024_puan_tablo3.xlsx satır 6848, sütun J | 289.83762 | ✓ |
| 19 | 204090118 | TYT | yilSirasi@2024 | 2355397 | yks2025_kilavuz_tablo3.xls satır 9678, sütun K | 2355397 | ✓ |
| 20 | 109710693 | SAY | pt | SAY | yks2026_puan_tablo4.xlsx satır 2535, sütun F | SAY | ✓ |
| 20 | 109710693 | SAY | sure | 4 | yks2026_kilavuz_tablo4.xls satır 1986, sütun C | 4 | ✓ |
| 20 | 109710693 | SAY | kosul | [144] | yks2026_kilavuz_tablo4.xls satır 1986, sütun J | [144] | ✓ |
| 20 | 109710693 | SAY | sira | 54422 | yks2026_kilavuz_tablo4.xls satır 1986, sütun K (2025-YKS başarı sırası) | 54422 | ✓ |
| 20 | 109710693 | SAY | yeni | false | yks2026_kilavuz_tablo4.xls satır 1986, sütun L ("- - - -") | false | ✓ |
| 20 | 109710693 | SAY | baraj | 300000 | yks2026_kilavuz.pdf s.545 Bk. 144 | 300000 | ✓ |
| 20 | 109710693 | SAY | kont@2026 | 90 | yks2026_puan_tablo4.xlsx satır 2535, sütun G | 90 | ✓ |
| 20 | 109710693 | SAY | yer@2026 | 90 | yks2026_puan_tablo4.xlsx satır 2535, sütun H | 90 | ✓ |
| 20 | 109710693 | SAY | min@2026 | 442.09382 | yks2026_puan_tablo4.xlsx satır 2535, sütun I | 442.09382 | ✓ |
| 20 | 109710693 | SAY | max@2026 | 473.57928 | yks2026_puan_tablo4.xlsx satır 2535, sütun J | 473.57928 | ✓ |
| 20 | 109710693 | SAY | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 20 | 109710693 | SAY | kont@2025 | 90 | yks2025_puan_tablo4.xlsx satır 2535, sütun G | 90 | ✓ |
| 20 | 109710693 | SAY | yer@2025 | 90 | yks2025_puan_tablo4.xlsx satır 2535, sütun H | 90 | ✓ |
| 20 | 109710693 | SAY | min@2025 | 441.09547 | yks2025_puan_tablo4.xlsx satır 2535, sütun I | 441.09547 | ✓ |
| 20 | 109710693 | SAY | max@2025 | 469.65049 | yks2025_puan_tablo4.xlsx satır 2535, sütun J | 469.65049 | ✓ |
| 20 | 109710693 | SAY | yilSirasi@2025 | 54422 | yks2026_kilavuz_tablo4.xls satır 1986, sütun K | 54422 | ✓ |
| 20 | 109710693 | SAY | kont@2024 | 90 | yks2024_puan_tablo4.xlsx satır 2419, sütun G | 90 | ✓ |
| 20 | 109710693 | SAY | yer@2024 | 90 | yks2024_puan_tablo4.xlsx satır 2419, sütun H | 90 | ✓ |
| 20 | 109710693 | SAY | min@2024 | 439.9917 | yks2024_puan_tablo4.xlsx satır 2419, sütun I | 439.9917 | ✓ |
| 20 | 109710693 | SAY | max@2024 | 470.72486 | yks2024_puan_tablo4.xlsx satır 2419, sütun J | 470.72486 | ✓ |
| 20 | 109710693 | SAY | yilSirasi@2024 | 46116 | yks2025_kilavuz_tablo4.xls satır 1967, sütun L | 46116 | ✓ |
| 21 | 102690208 | TYT | pt | TYT | yks2026_puan_tablo3.xlsx satır 8215, sütun F | TYT | ✓ |
| 21 | 102690208 | TYT | sure | 2 | yks2026_kilavuz_tablo3.xls satır 5771, sütun C | 2 | ✓ |
| 21 | 102690208 | TYT | kosul | [] | yks2026_kilavuz_tablo3.xls satır 5771, sütun I | [] | ✓ |
| 21 | 102690208 | TYT | sira | 1417543 | yks2026_kilavuz_tablo3.xls satır 5771, sütun J (2025-YKS başarı sırası) | 1417543 | ✓ |
| 21 | 102690208 | TYT | yeni | false | yks2026_kilavuz_tablo3.xls satır 5771, sütun K ("- - - -") | false | ✓ |
| 21 | 102690208 | TYT | baraj | null | yks2026_kilavuz.pdf: koşullarında (yok) baraj yok | null | ✓ |
| 21 | 102690208 | TYT | kont@2026 | 55 | yks2026_puan_tablo3.xlsx satır 8215, sütun G | 55 | ✓ |
| 21 | 102690208 | TYT | yer@2026 | 57 | yks2026_puan_tablo3.xlsx satır 8215, sütun H | 57 | ✓ |
| 21 | 102690208 | TYT | min@2026 | 269.29772 | yks2026_puan_tablo3.xlsx satır 8215, sütun I | 269.29772 | ✓ |
| 21 | 102690208 | TYT | max@2026 | 311.8269 | yks2026_puan_tablo3.xlsx satır 8215, sütun J | 311.8269 | ✓ |
| 21 | 102690208 | TYT | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 21 | 102690208 | TYT | kont@2025 | 50 | yks2025_puan_tablo3.xlsx satır 8255, sütun G | 50 | ✓ |
| 21 | 102690208 | TYT | yer@2025 | 52 | yks2025_puan_tablo3.xlsx satır 8255, sütun H | 52 | ✓ |
| 21 | 102690208 | TYT | min@2025 | 258.54817 | yks2025_puan_tablo3.xlsx satır 8255, sütun I | 258.54817 | ✓ |
| 21 | 102690208 | TYT | max@2025 | 317.82115 | yks2025_puan_tablo3.xlsx satır 8255, sütun J | 317.82115 | ✓ |
| 21 | 102690208 | TYT | yilSirasi@2025 | 1417543 | yks2026_kilavuz_tablo3.xls satır 5771, sütun J | 1417543 | ✓ |
| 21 | 102690208 | TYT | kont@2024 | 50 | yks2024_puan_tablo3.xlsx satır 8430, sütun G | 50 | ✓ |
| 21 | 102690208 | TYT | yer@2024 | 51 | yks2024_puan_tablo3.xlsx satır 8430, sütun H | 51 | ✓ |
| 21 | 102690208 | TYT | min@2024 | 248.45552 | yks2024_puan_tablo3.xlsx satır 8430, sütun I | 248.45552 | ✓ |
| 21 | 102690208 | TYT | max@2024 | 327.04916 | yks2024_puan_tablo3.xlsx satır 8430, sütun J | 327.04916 | ✓ |
| 21 | 102690208 | TYT | yilSirasi@2024 | 1679591 | yks2025_kilavuz_tablo3.xls satır 5849, sütun K | 1679591 | ✓ |
| 22 | 101050572 | TYT | pt | TYT | yks2026_puan_tablo3.xlsx satır 525, sütun F | TYT | ✓ |
| 22 | 101050572 | TYT | sure | 2 | yks2026_kilavuz_tablo3.xls satır 508, sütun C | 2 | ✓ |
| 22 | 101050572 | TYT | kosul | [13] | yks2026_kilavuz_tablo3.xls satır 508, sütun I | [13] | ✓ |
| 22 | 101050572 | TYT | sira | 845303 | yks2026_kilavuz_tablo3.xls satır 508, sütun J (2025-YKS başarı sırası) | 845303 | ✓ |
| 22 | 101050572 | TYT | yeni | false | yks2026_kilavuz_tablo3.xls satır 508, sütun K ("- - - -") | false | ✓ |
| 22 | 101050572 | TYT | baraj | null | yks2026_kilavuz.pdf: koşullarında (13) baraj yok | null | ✓ |
| 22 | 101050572 | TYT | kont@2026 | 80 | yks2026_puan_tablo3.xlsx satır 525, sütun G | 80 | ✓ |
| 22 | 101050572 | TYT | yer@2026 | 80 | yks2026_puan_tablo3.xlsx satır 525, sütun H | 80 | ✓ |
| 22 | 101050572 | TYT | min@2026 | 332.98478 | yks2026_puan_tablo3.xlsx satır 525, sütun I | 332.98478 | ✓ |
| 22 | 101050572 | TYT | max@2026 | 390.57222 | yks2026_puan_tablo3.xlsx satır 525, sütun J | 390.57222 | ✓ |
| 22 | 101050572 | TYT | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 22 | 101050572 | TYT | kont@2025 | 500 | yks2025_puan_tablo3.xlsx satır 533, sütun G | 500 | ✓ |
| 22 | 101050572 | TYT | yer@2025 | 510 | yks2025_puan_tablo3.xlsx satır 533, sütun H | 510 | ✓ |
| 22 | 101050572 | TYT | min@2025 | 300.50198 | yks2025_puan_tablo3.xlsx satır 533, sütun I | 300.50198 | ✓ |
| 22 | 101050572 | TYT | max@2025 | 388.26618 | yks2025_puan_tablo3.xlsx satır 533, sütun J | 388.26618 | ✓ |
| 22 | 101050572 | TYT | yilSirasi@2025 | 845303 | yks2026_kilavuz_tablo3.xls satır 508, sütun J | 845303 | ✓ |
| 22 | 101050572 | TYT | kont@2024 | 5000 | yks2024_puan_tablo3.xlsx satır 543, sütun G | 5000 | ✓ |
| 22 | 101050572 | TYT | yer@2024 | 5124 | yks2024_puan_tablo3.xlsx satır 543, sütun H | 5124 | ✓ |
| 22 | 101050572 | TYT | min@2024 | 250.71767 | yks2024_puan_tablo3.xlsx satır 543, sütun I | 250.71767 | ✓ |
| 22 | 101050572 | TYT | max@2024 | 417.7948 | yks2024_puan_tablo3.xlsx satır 543, sütun J | 417.7948 | ✓ |
| 22 | 101050572 | TYT | yilSirasi@2024 | 1640177 | yks2025_kilavuz_tablo3.xls satır 514, sütun K | 1640177 | ✓ |
| 23 | 202790524 | EA | pt | EA | yks2026_puan_tablo4.xlsx satır 5939, sütun F | EA | ✓ |
| 23 | 202790524 | EA | sure | 4 | yks2026_kilavuz_tablo4.xls satır 10669, sütun C | 4 | ✓ |
| 23 | 202790524 | EA | kosul | [18, 21, 64] | yks2026_kilavuz_tablo4.xls satır 10669, sütun J | [18, 21, 64] | ✓ |
| 23 | 202790524 | EA | sira | 257119 | yks2026_kilavuz_tablo4.xls satır 10669, sütun K (2025-YKS başarı sırası) | 257119 | ✓ |
| 23 | 202790524 | EA | yeni | false | yks2026_kilavuz_tablo4.xls satır 10669, sütun L ("- - - -") | false | ✓ |
| 23 | 202790524 | EA | baraj | null | yks2026_kilavuz.pdf: koşullarında (18, 21, 64) baraj yok | null | ✓ |
| 23 | 202790524 | EA | kont@2026 | 7 | yks2026_puan_tablo4.xlsx satır 5939, sütun G | 7 | ✓ |
| 23 | 202790524 | EA | yer@2026 | 7 | yks2026_puan_tablo4.xlsx satır 5939, sütun H | 7 | ✓ |
| 23 | 202790524 | EA | min@2026 | 328.61443 | yks2026_puan_tablo4.xlsx satır 5939, sütun I | 328.61443 | ✓ |
| 23 | 202790524 | EA | max@2026 | 336.2789 | yks2026_puan_tablo4.xlsx satır 5939, sütun J | 336.2789 | ✓ |
| 23 | 202790524 | EA | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 23 | 202790524 | EA | kont@2025 | 8 | yks2025_puan_tablo4.xlsx satır 5936, sütun G | 8 | ✓ |
| 23 | 202790524 | EA | yer@2025 | 8 | yks2025_puan_tablo4.xlsx satır 5936, sütun H | 8 | ✓ |
| 23 | 202790524 | EA | min@2025 | 315.70381 | yks2025_puan_tablo4.xlsx satır 5936, sütun I | 315.70381 | ✓ |
| 23 | 202790524 | EA | max@2025 | 340.38198 | yks2025_puan_tablo4.xlsx satır 5936, sütun J | 340.38198 | ✓ |
| 23 | 202790524 | EA | yilSirasi@2025 | 257119 | yks2026_kilavuz_tablo4.xls satır 10669, sütun K | 257119 | ✓ |
| 23 | 202790524 | EA | kont@2024 | 8 | yks2024_puan_tablo4.xlsx satır 5705, sütun G | 8 | ✓ |
| 23 | 202790524 | EA | yer@2024 | 8 | yks2024_puan_tablo4.xlsx satır 5705, sütun H | 8 | ✓ |
| 23 | 202790524 | EA | min@2024 | 315.73118 | yks2024_puan_tablo4.xlsx satır 5705, sütun I | 315.73118 | ✓ |
| 23 | 202790524 | EA | max@2024 | 320.2302 | yks2024_puan_tablo4.xlsx satır 5705, sütun J | 320.2302 | ✓ |
| 23 | 202790524 | EA | yilSirasi@2024 | 256371 | yks2025_kilavuz_tablo4.xls satır 10702, sütun L | 256371 | ✓ |
| 24 | 300290431 | EA | pt | EA | yks2026_puan_tablo4.xlsx satır 4146, sütun F | EA | ✓ |
| 24 | 300290431 | EA | sure | 4 | yks2026_kilavuz_tablo4.xls satır 13724, sütun C | 4 | ✓ |
| 24 | 300290431 | EA | kosul | [1, 18, 19, 21, 64, 150] | yks2026_kilavuz_tablo4.xls satır 13724, sütun J | [1, 18, 19, 21, 64, 150] | ✓ |
| 24 | 300290431 | EA | sira | null | yks2026_kilavuz_tablo4.xls satır 13724, sütun K (2025-YKS başarı sırası) | null | ✓ |
| 24 | 300290431 | EA | yeni | false | yks2026_kilavuz_tablo4.xls satır 13724, sütun L ("- - - -") | false | ✓ |
| 24 | 300290431 | EA | baraj | 300000 | yks2026_kilavuz.pdf s.545 Bk. 150 | 300000 | ✓ |
| 24 | 300290431 | EA | kont@2026 | 9 | yks2026_puan_tablo4.xlsx satır 4146, sütun G | 9 | ✓ |
| 24 | 300290431 | EA | yer@2026 | 0 | yks2026_puan_tablo4.xlsx satır 4146, sütun H | 0 | ✓ |
| 24 | 300290431 | EA | min@2026 | null | yks2026_puan_tablo4.xlsx satır 4146, sütun I | null | ✓ |
| 24 | 300290431 | EA | max@2026 | null | yks2026_puan_tablo4.xlsx satır 4146, sütun J | null | ✓ |
| 24 | 300290431 | EA | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 24 | 300290431 | EA | kont@2025 | 10 | yks2025_puan_tablo4.xlsx satır 4127, sütun G | 10 | ✓ |
| 24 | 300290431 | EA | yer@2025 | 3 | yks2025_puan_tablo4.xlsx satır 4127, sütun H | 3 | ✓ |
| 24 | 300290431 | EA | min@2025 | 310.44844 | yks2025_puan_tablo4.xlsx satır 4127, sütun I | 310.44844 | ✓ |
| 24 | 300290431 | EA | max@2025 | 330.66752 | yks2025_puan_tablo4.xlsx satır 4127, sütun J | 330.66752 | ✓ |
| 24 | 300290431 | EA | yilSirasi@2025 | null | yks2026_kilavuz_tablo4.xls satır 13724, sütun K | null | ✓ |
| 24 | 300290431 | EA | kont@2024 | 13 | yks2024_puan_tablo4.xlsx satır 3976, sütun G | 13 | ✓ |
| 24 | 300290431 | EA | yer@2024 | 0 | yks2024_puan_tablo4.xlsx satır 3976, sütun H | 0 | ✓ |
| 24 | 300290431 | EA | min@2024 | null | yks2024_puan_tablo4.xlsx satır 3976, sütun I | null | ✓ |
| 24 | 300290431 | EA | max@2024 | null | yks2024_puan_tablo4.xlsx satır 3976, sütun J | null | ✓ |
| 24 | 300290431 | EA | yilSirasi@2024 | null | yks2025_kilavuz_tablo4.xls satır 13835, sütun L | null | ✓ |
| 25 | 202710941 | EA | pt | EA | yks2026_puan_tablo4.xlsx satır 5875, sütun F | EA | ✓ |
| 25 | 202710941 | EA | sure | 4 | yks2026_kilavuz_tablo4.xls satır 10603, sütun C | 4 | ✓ |
| 25 | 202710941 | EA | kosul | [18, 21, 22, 23, 24, 64] | yks2026_kilavuz_tablo4.xls satır 10603, sütun J | [18, 21, 22, 23, 24, 64] | ✓ |
| 25 | 202710941 | EA | sira | 115375 | yks2026_kilavuz_tablo4.xls satır 10603, sütun K (2025-YKS başarı sırası) | 115375 | ✓ |
| 25 | 202710941 | EA | yeni | false | yks2026_kilavuz_tablo4.xls satır 10603, sütun L ("- - - -") | false | ✓ |
| 25 | 202710941 | EA | baraj | null | yks2026_kilavuz.pdf: koşullarında (18, 21, 22, 23, 24, 64) baraj yok | null | ✓ |
| 25 | 202710941 | EA | kont@2026 | 8 | yks2026_puan_tablo4.xlsx satır 5875, sütun G | 8 | ✓ |
| 25 | 202710941 | EA | yer@2026 | 8 | yks2026_puan_tablo4.xlsx satır 5875, sütun H | 8 | ✓ |
| 25 | 202710941 | EA | min@2026 | 364.56867 | yks2026_puan_tablo4.xlsx satır 5875, sütun I | 364.56867 | ✓ |
| 25 | 202710941 | EA | max@2026 | 376.15376 | yks2026_puan_tablo4.xlsx satır 5875, sütun J | 376.15376 | ✓ |
| 25 | 202710941 | EA | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 25 | 202710941 | EA | kont@2025 | 10 | yks2025_puan_tablo4.xlsx satır 5871, sütun G | 10 | ✓ |
| 25 | 202710941 | EA | yer@2025 | 10 | yks2025_puan_tablo4.xlsx satır 5871, sütun H | 10 | ✓ |
| 25 | 202710941 | EA | min@2025 | 353.61207 | yks2025_puan_tablo4.xlsx satır 5871, sütun I | 353.61207 | ✓ |
| 25 | 202710941 | EA | max@2025 | 362.69771 | yks2025_puan_tablo4.xlsx satır 5871, sütun J | 362.69771 | ✓ |
| 25 | 202710941 | EA | yilSirasi@2025 | 115375 | yks2026_kilavuz_tablo4.xls satır 10603, sütun K | 115375 | ✓ |
| 25 | 202710941 | EA | kont@2024 | 10 | yks2024_puan_tablo4.xlsx satır 5641, sütun G | 10 | ✓ |
| 25 | 202710941 | EA | yer@2024 | 10 | yks2024_puan_tablo4.xlsx satır 5641, sütun H | 10 | ✓ |
| 25 | 202710941 | EA | min@2024 | 358.27834 | yks2024_puan_tablo4.xlsx satır 5641, sütun I | 358.27834 | ✓ |
| 25 | 202710941 | EA | max@2024 | 374.59531 | yks2024_puan_tablo4.xlsx satır 5641, sütun J | 374.59531 | ✓ |
| 25 | 202710941 | EA | yilSirasi@2024 | 104985 | yks2025_kilavuz_tablo4.xls satır 10636, sütun L | 104985 | ✓ |
| 26 | 107390252 | SAY | pt | SAY | yks2026_puan_tablo4.xlsx satır 2441, sütun F | SAY | ✓ |
| 26 | 107390252 | SAY | sure | 4 | yks2026_kilavuz_tablo4.xls satır 1871, sütun C | 4 | ✓ |
| 26 | 107390252 | SAY | kosul | [144] | yks2026_kilavuz_tablo4.xls satır 1871, sütun J | [144] | ✓ |
| 26 | 107390252 | SAY | sira | 191706 | yks2026_kilavuz_tablo4.xls satır 1871, sütun K (2025-YKS başarı sırası) | 191706 | ✓ |
| 26 | 107390252 | SAY | yeni | false | yks2026_kilavuz_tablo4.xls satır 1871, sütun L ("- - - -") | false | ✓ |
| 26 | 107390252 | SAY | baraj | 300000 | yks2026_kilavuz.pdf s.545 Bk. 144 | 300000 | ✓ |
| 26 | 107390252 | SAY | kont@2026 | 35 | yks2026_puan_tablo4.xlsx satır 2441, sütun G | 35 | ✓ |
| 26 | 107390252 | SAY | yer@2026 | 36 | yks2026_puan_tablo4.xlsx satır 2441, sütun H | 36 | ✓ |
| 26 | 107390252 | SAY | min@2026 | 362.92957 | yks2026_puan_tablo4.xlsx satır 2441, sütun I | 362.92957 | ✓ |
| 26 | 107390252 | SAY | max@2026 | 383.68702 | yks2026_puan_tablo4.xlsx satır 2441, sütun J | 383.68702 | ✓ |
| 26 | 107390252 | SAY | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 26 | 107390252 | SAY | kont@2025 | 35 | yks2025_puan_tablo4.xlsx satır 2441, sütun G | 35 | ✓ |
| 26 | 107390252 | SAY | yer@2025 | 36 | yks2025_puan_tablo4.xlsx satır 2441, sütun H | 36 | ✓ |
| 26 | 107390252 | SAY | min@2025 | 341.39002 | yks2025_puan_tablo4.xlsx satır 2441, sütun I | 341.39002 | ✓ |
| 26 | 107390252 | SAY | max@2025 | 359.19945 | yks2025_puan_tablo4.xlsx satır 2441, sütun J | 359.19945 | ✓ |
| 26 | 107390252 | SAY | yilSirasi@2025 | 191706 | yks2026_kilavuz_tablo4.xls satır 1871, sütun K | 191706 | ✓ |
| 26 | 107390252 | SAY | kont@2024 | 35 | yks2024_puan_tablo4.xlsx satır 2329, sütun G | 35 | ✓ |
| 26 | 107390252 | SAY | yer@2024 | 36 | yks2024_puan_tablo4.xlsx satır 2329, sütun H | 36 | ✓ |
| 26 | 107390252 | SAY | min@2024 | 316.66582 | yks2024_puan_tablo4.xlsx satır 2329, sütun I | 316.66582 | ✓ |
| 26 | 107390252 | SAY | max@2024 | 337.89087 | yks2024_puan_tablo4.xlsx satır 2329, sütun J | 337.89087 | ✓ |
| 26 | 107390252 | SAY | yilSirasi@2024 | 216896 | yks2025_kilavuz_tablo4.xls satır 1852, sütun L | 216896 | ✓ |
| 27 | 110210039 | SAY | pt | SAY | yks2026_puan_tablo4.xlsx satır 11631, sütun F | SAY | ✓ |
| 27 | 110210039 | SAY | sure | 4 | yks2026_kilavuz_tablo4.xls satır 7671, sütun C | 4 | ✓ |
| 27 | 110210039 | SAY | kosul | [1, 150, 151] | yks2026_kilavuz_tablo4.xls satır 7671, sütun J | [1, 150, 151] | ✓ |
| 27 | 110210039 | SAY | sira | null | yks2026_kilavuz_tablo4.xls satır 7671, sütun K (2025-YKS başarı sırası) | null | ✓ |
| 27 | 110210039 | SAY | yeni | false | yks2026_kilavuz_tablo4.xls satır 7671, sütun L ("- - - -") | false | ✓ |
| 27 | 110210039 | SAY | baraj | 300000 | yks2026_kilavuz.pdf s.545 Bk. 150 | 300000 | ✓ |
| 27 | 110210039 | SAY | kont@2026 | 10 | yks2026_puan_tablo4.xlsx satır 11631, sütun G | 10 | ✓ |
| 27 | 110210039 | SAY | yer@2026 | 1 | yks2026_puan_tablo4.xlsx satır 11631, sütun H | 1 | ✓ |
| 27 | 110210039 | SAY | min@2026 | 314.81189 | yks2026_puan_tablo4.xlsx satır 11631, sütun I | 314.81189 | ✓ |
| 27 | 110210039 | SAY | max@2026 | 314.81189 | yks2026_puan_tablo4.xlsx satır 11631, sütun J | 314.81189 | ✓ |
| 27 | 110210039 | SAY | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 27 | 110210039 | SAY | kont@2025 | 10 | yks2025_puan_tablo4.xlsx satır 11635, sütun G | 10 | ✓ |
| 27 | 110210039 | SAY | yer@2025 | 4 | yks2025_puan_tablo4.xlsx satır 11635, sütun H | 4 | ✓ |
| 27 | 110210039 | SAY | min@2025 | 307.756 | yks2025_puan_tablo4.xlsx satır 11635, sütun I | 307.756 | ✓ |
| 27 | 110210039 | SAY | max@2025 | 322.27015 | yks2025_puan_tablo4.xlsx satır 11635, sütun J | 322.27015 | ✓ |
| 27 | 110210039 | SAY | yilSirasi@2025 | null | yks2026_kilavuz_tablo4.xls satır 7671, sütun K | null | ✓ |
| 27 | 110210039 | SAY | kont@2024 | 25 | yks2024_puan_tablo4.xlsx satır 11203, sütun G | 25 | ✓ |
| 27 | 110210039 | SAY | yer@2024 | 8 | yks2024_puan_tablo4.xlsx satır 11203, sütun H | 8 | ✓ |
| 27 | 110210039 | SAY | min@2024 | 290.57533 | yks2024_puan_tablo4.xlsx satır 11203, sütun I | 290.57533 | ✓ |
| 27 | 110210039 | SAY | max@2024 | 308.8251 | yks2024_puan_tablo4.xlsx satır 11203, sütun J | 308.8251 | ✓ |
| 27 | 110210039 | SAY | yilSirasi@2024 | null | yks2025_kilavuz_tablo4.xls satır 7648, sütun L | null | ✓ |
| 28 | 204610653 | EA | pt | EA | yks2026_puan_tablo4.xlsx satır 9677, sütun F | EA | ✓ |
| 28 | 204610653 | EA | sure | 4 | yks2026_kilavuz_tablo4.xls satır 12595, sütun C | 4 | ✓ |
| 28 | 204610653 | EA | kosul | [18, 21, 64] | yks2026_kilavuz_tablo4.xls satır 12595, sütun J | [18, 21, 64] | ✓ |
| 28 | 204610653 | EA | sira | 1347703 | yks2026_kilavuz_tablo4.xls satır 12595, sütun K (2025-YKS başarı sırası) | 1347703 | ✓ |
| 28 | 204610653 | EA | yeni | false | yks2026_kilavuz_tablo4.xls satır 12595, sütun L ("- - - -") | false | ✓ |
| 28 | 204610653 | EA | baraj | null | yks2026_kilavuz.pdf: koşullarında (18, 21, 64) baraj yok | null | ✓ |
| 28 | 204610653 | EA | kont@2026 | 48 | yks2026_puan_tablo4.xlsx satır 9677, sütun G | 48 | ✓ |
| 28 | 204610653 | EA | yer@2026 | 33 | yks2026_puan_tablo4.xlsx satır 9677, sütun H | 33 | ✓ |
| 28 | 204610653 | EA | min@2026 | 160.56456 | yks2026_puan_tablo4.xlsx satır 9677, sütun I | 160.56456 | ✓ |
| 28 | 204610653 | EA | max@2026 | 298.74554 | yks2026_puan_tablo4.xlsx satır 9677, sütun J | 298.74554 | ✓ |
| 28 | 204610653 | EA | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 28 | 204610653 | EA | kont@2025 | 37 | yks2025_puan_tablo4.xlsx satır 9671, sütun G | 37 | ✓ |
| 28 | 204610653 | EA | yer@2025 | 37 | yks2025_puan_tablo4.xlsx satır 9671, sütun H | 37 | ✓ |
| 28 | 204610653 | EA | min@2025 | 200.7726 | yks2025_puan_tablo4.xlsx satır 9671, sütun I | 200.7726 | ✓ |
| 28 | 204610653 | EA | max@2025 | 269.35199 | yks2025_puan_tablo4.xlsx satır 9671, sütun J | 269.35199 | ✓ |
| 28 | 204610653 | EA | yilSirasi@2025 | 1347703 | yks2026_kilavuz_tablo4.xls satır 12595, sütun K | 1347703 | ✓ |
| 29 | 110251142 | TYT | pt | TYT | yks2026_puan_tablo3.xlsx satır 8934, sütun F | TYT | ✓ |
| 29 | 110251142 | TYT | sure | 2 | yks2026_kilavuz_tablo3.xls satır 6389, sütun C | 2 | ✓ |
| 29 | 110251142 | TYT | kosul | [] | yks2026_kilavuz_tablo3.xls satır 6389, sütun I | [] | ✓ |
| 29 | 110251142 | TYT | sira | 302565 | yks2026_kilavuz_tablo3.xls satır 6389, sütun J (2025-YKS başarı sırası) | 302565 | ✓ |
| 29 | 110251142 | TYT | yeni | false | yks2026_kilavuz_tablo3.xls satır 6389, sütun K ("- - - -") | false | ✓ |
| 29 | 110251142 | TYT | baraj | null | yks2026_kilavuz.pdf: koşullarında (yok) baraj yok | null | ✓ |
| 29 | 110251142 | TYT | kont@2026 | 41 | yks2026_puan_tablo3.xlsx satır 8934, sütun G | 41 | ✓ |
| 29 | 110251142 | TYT | yer@2026 | 41 | yks2026_puan_tablo3.xlsx satır 8934, sütun H | 41 | ✓ |
| 29 | 110251142 | TYT | min@2026 | 384.57909 | yks2026_puan_tablo3.xlsx satır 8934, sütun I | 384.57909 | ✓ |
| 29 | 110251142 | TYT | max@2026 | 410.91006 | yks2026_puan_tablo3.xlsx satır 8934, sütun J | 410.91006 | ✓ |
| 29 | 110251142 | TYT | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 29 | 110251142 | TYT | kont@2025 | 45 | yks2025_puan_tablo3.xlsx satır 8991, sütun G | 45 | ✓ |
| 29 | 110251142 | TYT | yer@2025 | 45 | yks2025_puan_tablo3.xlsx satır 8991, sütun H | 45 | ✓ |
| 29 | 110251142 | TYT | min@2025 | 366.70655 | yks2025_puan_tablo3.xlsx satır 8991, sütun I | 366.70655 | ✓ |
| 29 | 110251142 | TYT | max@2025 | 426.16774 | yks2025_puan_tablo3.xlsx satır 8991, sütun J | 426.16774 | ✓ |
| 29 | 110251142 | TYT | yilSirasi@2025 | 302565 | yks2026_kilavuz_tablo3.xls satır 6389, sütun J | 302565 | ✓ |
| 29 | 110251142 | TYT | kont@2024 | 60 | yks2024_puan_tablo3.xlsx satır 9197, sütun G | 60 | ✓ |
| 29 | 110251142 | TYT | yer@2024 | 60 | yks2024_puan_tablo3.xlsx satır 9197, sütun H | 60 | ✓ |
| 29 | 110251142 | TYT | min@2024 | 360.04465 | yks2024_puan_tablo3.xlsx satır 9197, sütun I | 360.04465 | ✓ |
| 29 | 110251142 | TYT | max@2024 | 460.66354 | yks2024_puan_tablo3.xlsx satır 9197, sütun J | 460.66354 | ✓ |
| 29 | 110251142 | TYT | yilSirasi@2024 | 353637 | yks2025_kilavuz_tablo3.xls satır 6476, sütun K | 353637 | ✓ |
| 30 | 203090127 | DİL | pt | DİL | yks2026_puan_tablo4.xlsx satır 6062, sütun F | DİL | ✓ |
| 30 | 203090127 | DİL | sure | 4 | yks2026_kilavuz_tablo4.xls satır 10805, sütun C | 4 | ✓ |
| 30 | 203090127 | DİL | kosul | [1, 18, 21, 22, 23, 24, 64, 150, 160] | yks2026_kilavuz_tablo4.xls satır 10805, sütun J | [1, 18, 21, 22, 23, 24, 64, 150, 160] | ✓ |
| 30 | 203090127 | DİL | sira | 65231 | yks2026_kilavuz_tablo4.xls satır 10805, sütun K (2025-YKS başarı sırası) | 65231 | ✓ |
| 30 | 203090127 | DİL | yeni | false | yks2026_kilavuz_tablo4.xls satır 10805, sütun L ("- - - -") | false | ✓ |
| 30 | 203090127 | DİL | baraj | 300000 | yks2026_kilavuz.pdf s.545 Bk. 150 | 300000 | ✓ |
| 30 | 203090127 | DİL | kont@2026 | 36 | yks2026_puan_tablo4.xlsx satır 6062, sütun G | 36 | ✓ |
| 30 | 203090127 | DİL | yer@2026 | 36 | yks2026_puan_tablo4.xlsx satır 6062, sütun H | 36 | ✓ |
| 30 | 203090127 | DİL | min@2026 | 253.30942 | yks2026_puan_tablo4.xlsx satır 6062, sütun I | 253.30942 | ✓ |
| 30 | 203090127 | DİL | max@2026 | 411.79788 | yks2026_puan_tablo4.xlsx satır 6062, sütun J | 411.79788 | ✓ |
| 30 | 203090127 | DİL | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 30 | 203090127 | DİL | kont@2025 | 39 | yks2025_puan_tablo4.xlsx satır 6077, sütun G | 39 | ✓ |
| 30 | 203090127 | DİL | yer@2025 | 39 | yks2025_puan_tablo4.xlsx satır 6077, sütun H | 39 | ✓ |
| 30 | 203090127 | DİL | min@2025 | 304.02618 | yks2025_puan_tablo4.xlsx satır 6077, sütun I | 304.02618 | ✓ |
| 30 | 203090127 | DİL | max@2025 | 421.43104 | yks2025_puan_tablo4.xlsx satır 6077, sütun J | 421.43104 | ✓ |
| 30 | 203090127 | DİL | yilSirasi@2025 | 65231 | yks2026_kilavuz_tablo4.xls satır 10805, sütun K | 65231 | ✓ |
| 30 | 203090127 | DİL | kont@2024 | 38 | yks2024_puan_tablo4.xlsx satır 5836, sütun G | 38 | ✓ |
| 30 | 203090127 | DİL | yer@2024 | 38 | yks2024_puan_tablo4.xlsx satır 5836, sütun H | 38 | ✓ |
| 30 | 203090127 | DİL | min@2024 | 305.55313 | yks2024_puan_tablo4.xlsx satır 5836, sütun I | 305.55313 | ✓ |
| 30 | 203090127 | DİL | max@2024 | 419.27816 | yks2024_puan_tablo4.xlsx satır 5836, sütun J | 419.27816 | ✓ |
| 30 | 203090127 | DİL | yilSirasi@2024 | 69956 | yks2025_kilavuz_tablo4.xls satır 10857, sütun L | 69956 | ✓ |
| 31 | 202390815 | TYT | pt | TYT | yks2026_puan_tablo3.xlsx satır 3956, sütun F | TYT | ✓ |
| 31 | 202390815 | TYT | sure | 2 | yks2026_kilavuz_tablo3.xls satır 7664, sütun C | 2 | ✓ |
| 31 | 202390815 | TYT | kosul | [18, 21, 64] | yks2026_kilavuz_tablo3.xls satır 7664, sütun I | [18, 21, 64] | ✓ |
| 31 | 202390815 | TYT | sira | 2202194 | yks2026_kilavuz_tablo3.xls satır 7664, sütun J (2025-YKS başarı sırası) | 2202194 | ✓ |
| 31 | 202390815 | TYT | yeni | false | yks2026_kilavuz_tablo3.xls satır 7664, sütun K ("- - - -") | false | ✓ |
| 31 | 202390815 | TYT | baraj | null | yks2026_kilavuz.pdf: koşullarında (18, 21, 64) baraj yok | null | ✓ |
| 31 | 202390815 | TYT | kont@2026 | 37 | yks2026_puan_tablo3.xlsx satır 3956, sütun G | 37 | ✓ |
| 31 | 202390815 | TYT | yer@2026 | 37 | yks2026_puan_tablo3.xlsx satır 3956, sütun H | 37 | ✓ |
| 31 | 202390815 | TYT | min@2026 | 186.50282 | yks2026_puan_tablo3.xlsx satır 3956, sütun I | 186.50282 | ✓ |
| 31 | 202390815 | TYT | max@2026 | 306.04215 | yks2026_puan_tablo3.xlsx satır 3956, sütun J | 306.04215 | ✓ |
| 31 | 202390815 | TYT | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 31 | 202390815 | TYT | kont@2025 | 29 | yks2025_puan_tablo3.xlsx satır 3973, sütun G | 29 | ✓ |
| 31 | 202390815 | TYT | yer@2025 | 29 | yks2025_puan_tablo3.xlsx satır 3973, sütun H | 29 | ✓ |
| 31 | 202390815 | TYT | min@2025 | 200.12153 | yks2025_puan_tablo3.xlsx satır 3973, sütun I | 200.12153 | ✓ |
| 31 | 202390815 | TYT | max@2025 | 304.82943 | yks2025_puan_tablo3.xlsx satır 3973, sütun J | 304.82943 | ✓ |
| 31 | 202390815 | TYT | yilSirasi@2025 | 2202194 | yks2026_kilavuz_tablo3.xls satır 7664, sütun J | 2202194 | ✓ |
| 31 | 202390815 | TYT | kont@2024 | 19 | yks2024_puan_tablo3.xlsx satır 3849, sütun G | 19 | ✓ |
| 31 | 202390815 | TYT | yer@2024 | 19 | yks2024_puan_tablo3.xlsx satır 3849, sütun H | 19 | ✓ |
| 31 | 202390815 | TYT | min@2024 | 198.15484 | yks2024_puan_tablo3.xlsx satır 3849, sütun I | 198.15484 | ✓ |
| 31 | 202390815 | TYT | max@2024 | 302.34375 | yks2024_puan_tablo3.xlsx satır 3849, sütun J | 302.34375 | ✓ |
| 31 | 202390815 | TYT | yilSirasi@2024 | 2565880 | yks2025_kilavuz_tablo3.xls satır 7754, sütun K | 2565880 | ✓ |
| 32 | 210500388 | TYT | pt | TYT | yks2026_puan_tablo3.xlsx satır 5688, sütun F | TYT | ✓ |
| 32 | 210500388 | TYT | sure | 2 | yks2026_kilavuz_tablo3.xls satır 9374, sütun C | 2 | ✓ |
| 32 | 210500388 | TYT | kosul | [21, 64] | yks2026_kilavuz_tablo3.xls satır 9374, sütun I | [21, 64] | ✓ |
| 32 | 210500388 | TYT | sira | null | yks2026_kilavuz_tablo3.xls satır 9374, sütun J (2025-YKS başarı sırası) | null | ✓ |
| 32 | 210500388 | TYT | yeni | true | yks2026_kilavuz_tablo3.xls satır 9374, sütun K ("- - - -") | true | ✓ |
| 32 | 210500388 | TYT | baraj | null | yks2026_kilavuz.pdf: koşullarında (21, 64) baraj yok | null | ✓ |
| 32 | 210500388 | TYT | kont@2026 | 25 | yks2026_puan_tablo3.xlsx satır 5688, sütun G | 25 | ✓ |
| 32 | 210500388 | TYT | yer@2026 | 4 | yks2026_puan_tablo3.xlsx satır 5688, sütun H | 4 | ✓ |
| 32 | 210500388 | TYT | min@2026 | 198.70121 | yks2026_puan_tablo3.xlsx satır 5688, sütun I | 198.70121 | ✓ |
| 32 | 210500388 | TYT | max@2026 | 229.1724 | yks2026_puan_tablo3.xlsx satır 5688, sütun J | 229.1724 | ✓ |
| 32 | 210500388 | TYT | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 33 | 204790574 | SAY | pt | SAY | yks2026_puan_tablo4.xlsx satır 6657, sütun F | SAY | ✓ |
| 33 | 204790574 | SAY | sure | 4 | yks2026_kilavuz_tablo4.xls satır 11383, sütun C | 4 | ✓ |
| 33 | 204790574 | SAY | kosul | [21, 22, 23, 24, 64, 320] | yks2026_kilavuz_tablo4.xls satır 11383, sütun J | [21, 22, 23, 24, 64, 320] | ✓ |
| 33 | 204790574 | SAY | sira | 130865 | yks2026_kilavuz_tablo4.xls satır 11383, sütun K (2025-YKS başarı sırası) | 130865 | ✓ |
| 33 | 204790574 | SAY | yeni | false | yks2026_kilavuz_tablo4.xls satır 11383, sütun L ("- - - -") | false | ✓ |
| 33 | 204790574 | SAY | baraj | null | yks2026_kilavuz.pdf: koşullarında (21, 22, 23, 24, 64, 320) baraj yok | null | ✓ |
| 33 | 204790574 | SAY | kont@2026 | 10 | yks2026_puan_tablo4.xlsx satır 6657, sütun G | 10 | ✓ |
| 33 | 204790574 | SAY | yer@2026 | 10 | yks2026_puan_tablo4.xlsx satır 6657, sütun H | 10 | ✓ |
| 33 | 204790574 | SAY | min@2026 | 297.70011 | yks2026_puan_tablo4.xlsx satır 6657, sütun I | 297.70011 | ✓ |
| 33 | 204790574 | SAY | max@2026 | 393.71802 | yks2026_puan_tablo4.xlsx satır 6657, sütun J | 393.71802 | ✓ |
| 33 | 204790574 | SAY | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 33 | 204790574 | SAY | kont@2025 | 10 | yks2025_puan_tablo4.xlsx satır 6651, sütun G | 10 | ✓ |
| 33 | 204790574 | SAY | yer@2025 | 10 | yks2025_puan_tablo4.xlsx satır 6651, sütun H | 10 | ✓ |
| 33 | 204790574 | SAY | min@2025 | 375.90464 | yks2025_puan_tablo4.xlsx satır 6651, sütun I | 375.90464 | ✓ |
| 33 | 204790574 | SAY | max@2025 | 389.09258 | yks2025_puan_tablo4.xlsx satır 6651, sütun J | 389.09258 | ✓ |
| 33 | 204790574 | SAY | yilSirasi@2025 | 130865 | yks2026_kilavuz_tablo4.xls satır 11383, sütun K | 130865 | ✓ |
| 33 | 204790574 | SAY | kont@2024 | 10 | yks2024_puan_tablo4.xlsx satır 6375, sütun G | 10 | ✓ |
| 33 | 204790574 | SAY | yer@2024 | 10 | yks2024_puan_tablo4.xlsx satır 6375, sütun H | 10 | ✓ |
| 33 | 204790574 | SAY | min@2024 | 357.07543 | yks2024_puan_tablo4.xlsx satır 6375, sütun I | 357.07543 | ✓ |
| 33 | 204790574 | SAY | max@2024 | 385.15299 | yks2024_puan_tablo4.xlsx satır 6375, sütun J | 385.15299 | ✓ |
| 33 | 204790574 | SAY | yilSirasi@2024 | 136590 | yks2025_kilavuz_tablo4.xls satır 11415, sütun L | 136590 | ✓ |
| 34 | 108570613 | TYT | pt | TYT | yks2026_puan_tablo3.xlsx satır 7659, sütun F | TYT | ✓ |
| 34 | 108570613 | TYT | sure | 2 | yks2026_kilavuz_tablo3.xls satır 5210, sütun C | 2 | ✓ |
| 34 | 108570613 | TYT | kosul | [] | yks2026_kilavuz_tablo3.xls satır 5210, sütun I | [] | ✓ |
| 34 | 108570613 | TYT | sira | 1461029 | yks2026_kilavuz_tablo3.xls satır 5210, sütun J (2025-YKS başarı sırası) | 1461029 | ✓ |
| 34 | 108570613 | TYT | yeni | false | yks2026_kilavuz_tablo3.xls satır 5210, sütun K ("- - - -") | false | ✓ |
| 34 | 108570613 | TYT | baraj | null | yks2026_kilavuz.pdf: koşullarında (yok) baraj yok | null | ✓ |
| 34 | 108570613 | TYT | kont@2026 | 30 | yks2026_puan_tablo3.xlsx satır 7659, sütun G | 30 | ✓ |
| 34 | 108570613 | TYT | yer@2026 | 31 | yks2026_puan_tablo3.xlsx satır 7659, sütun H | 31 | ✓ |
| 34 | 108570613 | TYT | min@2026 | 266.73232 | yks2026_puan_tablo3.xlsx satır 7659, sütun I | 266.73232 | ✓ |
| 34 | 108570613 | TYT | max@2026 | 359.635 | yks2026_puan_tablo3.xlsx satır 7659, sütun J | 359.635 | ✓ |
| 34 | 108570613 | TYT | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 34 | 108570613 | TYT | kont@2025 | 30 | yks2025_puan_tablo3.xlsx satır 7673, sütun G | 30 | ✓ |
| 34 | 108570613 | TYT | yer@2025 | 31 | yks2025_puan_tablo3.xlsx satır 7673, sütun H | 31 | ✓ |
| 34 | 108570613 | TYT | min@2025 | 255.57278 | yks2025_puan_tablo3.xlsx satır 7673, sütun I | 255.57278 | ✓ |
| 34 | 108570613 | TYT | max@2025 | 455.91316 | yks2025_puan_tablo3.xlsx satır 7673, sütun J | 455.91316 | ✓ |
| 34 | 108570613 | TYT | yilSirasi@2025 | 1461029 | yks2026_kilavuz_tablo3.xls satır 5210, sütun J | 1461029 | ✓ |
| 34 | 108570613 | TYT | kont@2024 | 30 | yks2024_puan_tablo3.xlsx satır 7854, sütun G | 30 | ✓ |
| 34 | 108570613 | TYT | yer@2024 | 31 | yks2024_puan_tablo3.xlsx satır 7854, sütun H | 31 | ✓ |
| 34 | 108570613 | TYT | min@2024 | 247.63989 | yks2024_puan_tablo3.xlsx satır 7854, sütun I | 247.63989 | ✓ |
| 34 | 108570613 | TYT | max@2024 | 319.72004 | yks2024_puan_tablo3.xlsx satır 7854, sütun J | 319.72004 | ✓ |
| 34 | 108570613 | TYT | yilSirasi@2024 | 1693893 | yks2025_kilavuz_tablo3.xls satır 5261, sütun K | 1693893 | ✓ |
| 35 | 103050203 | TYT | pt | TYT | yks2026_puan_tablo3.xlsx satır 2325, sütun F | TYT | ✓ |
| 35 | 103050203 | TYT | sure | 2 | yks2026_kilavuz_tablo3.xls satır 2004, sütun C | 2 | ✓ |
| 35 | 103050203 | TYT | kosul | [] | yks2026_kilavuz_tablo3.xls satır 2004, sütun I | [] | ✓ |
| 35 | 103050203 | TYT | sira | 1624847 | yks2026_kilavuz_tablo3.xls satır 2004, sütun J (2025-YKS başarı sırası) | 1624847 | ✓ |
| 35 | 103050203 | TYT | yeni | false | yks2026_kilavuz_tablo3.xls satır 2004, sütun K ("- - - -") | false | ✓ |
| 35 | 103050203 | TYT | baraj | null | yks2026_kilavuz.pdf: koşullarında (yok) baraj yok | null | ✓ |
| 35 | 103050203 | TYT | kont@2026 | 35 | yks2026_puan_tablo3.xlsx satır 2325, sütun G | 35 | ✓ |
| 35 | 103050203 | TYT | yer@2026 | 36 | yks2026_puan_tablo3.xlsx satır 2325, sütun H | 36 | ✓ |
| 35 | 103050203 | TYT | min@2026 | 251.10116 | yks2026_puan_tablo3.xlsx satır 2325, sütun I | 251.10116 | ✓ |
| 35 | 103050203 | TYT | max@2026 | 328.99717 | yks2026_puan_tablo3.xlsx satır 2325, sütun J | 328.99717 | ✓ |
| 35 | 103050203 | TYT | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 35 | 103050203 | TYT | kont@2025 | 30 | yks2025_puan_tablo3.xlsx satır 2337, sütun G | 30 | ✓ |
| 35 | 103050203 | TYT | yer@2025 | 31 | yks2025_puan_tablo3.xlsx satır 2337, sütun H | 31 | ✓ |
| 35 | 103050203 | TYT | min@2025 | 244.41615 | yks2025_puan_tablo3.xlsx satır 2337, sütun I | 244.41615 | ✓ |
| 35 | 103050203 | TYT | max@2025 | 313.44254 | yks2025_puan_tablo3.xlsx satır 2337, sütun J | 313.44254 | ✓ |
| 35 | 103050203 | TYT | yilSirasi@2025 | 1624847 | yks2026_kilavuz_tablo3.xls satır 2004, sütun J | 1624847 | ✓ |
| 35 | 103050203 | TYT | kont@2024 | 30 | yks2024_puan_tablo3.xlsx satır 2286, sütun G | 30 | ✓ |
| 35 | 103050203 | TYT | yer@2024 | 31 | yks2024_puan_tablo3.xlsx satır 2286, sütun H | 31 | ✓ |
| 35 | 103050203 | TYT | min@2024 | 236.43037 | yks2024_puan_tablo3.xlsx satır 2286, sütun I | 236.43037 | ✓ |
| 35 | 103050203 | TYT | max@2024 | 294.74599 | yks2024_puan_tablo3.xlsx satır 2286, sütun J | 294.74599 | ✓ |
| 35 | 103050203 | TYT | yilSirasi@2024 | 1893675 | yks2025_kilavuz_tablo3.xls satır 2021, sütun K | 1893675 | ✓ |
| 36 | 300590396 | TYT | pt | TYT | yks2026_puan_tablo3.xlsx satır 8942, sütun F | TYT | ✓ |
| 36 | 300590396 | TYT | sure | 2 | yks2026_kilavuz_tablo3.xls satır 10373, sütun C | 2 | ✓ |
| 36 | 300590396 | TYT | kosul | [18, 19, 21, 64] | yks2026_kilavuz_tablo3.xls satır 10373, sütun I | [18, 19, 21, 64] | ✓ |
| 36 | 300590396 | TYT | sira | 2243667 | yks2026_kilavuz_tablo3.xls satır 10373, sütun J (2025-YKS başarı sırası) | 2243667 | ✓ |
| 36 | 300590396 | TYT | yeni | false | yks2026_kilavuz_tablo3.xls satır 10373, sütun K ("- - - -") | false | ✓ |
| 36 | 300590396 | TYT | baraj | null | yks2026_kilavuz.pdf: koşullarında (18, 19, 21, 64) baraj yok | null | ✓ |
| 36 | 300590396 | TYT | kont@2026 | 19 | yks2026_puan_tablo3.xlsx satır 8942, sütun G | 19 | ✓ |
| 36 | 300590396 | TYT | yer@2026 | 12 | yks2026_puan_tablo3.xlsx satır 8942, sütun H | 12 | ✓ |
| 36 | 300590396 | TYT | min@2026 | 201.17656 | yks2026_puan_tablo3.xlsx satır 8942, sütun I | 201.17656 | ✓ |
| 36 | 300590396 | TYT | max@2026 | 263.89019 | yks2026_puan_tablo3.xlsx satır 8942, sütun J | 263.89019 | ✓ |
| 36 | 300590396 | TYT | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 36 | 300590396 | TYT | kont@2025 | 15 | yks2025_puan_tablo3.xlsx satır 8999, sütun G | 15 | ✓ |
| 36 | 300590396 | TYT | yer@2025 | 15 | yks2025_puan_tablo3.xlsx satır 8999, sütun H | 15 | ✓ |
| 36 | 300590396 | TYT | min@2025 | 194.71441 | yks2025_puan_tablo3.xlsx satır 8999, sütun I | 194.71441 | ✓ |
| 36 | 300590396 | TYT | max@2025 | 245.08571 | yks2025_puan_tablo3.xlsx satır 8999, sütun J | 245.08571 | ✓ |
| 36 | 300590396 | TYT | yilSirasi@2025 | 2243667 | yks2026_kilavuz_tablo3.xls satır 10373, sütun J | 2243667 | ✓ |
| 36 | 300590396 | TYT | kont@2024 | 14 | yks2024_puan_tablo3.xlsx satır 9205, sütun G | 14 | ✓ |
| 36 | 300590396 | TYT | yer@2024 | 14 | yks2024_puan_tablo3.xlsx satır 9205, sütun H | 14 | ✓ |
| 36 | 300590396 | TYT | min@2024 | 205.61301 | yks2024_puan_tablo3.xlsx satır 9205, sütun I | 205.61301 | ✓ |
| 36 | 300590396 | TYT | max@2024 | 238.59083 | yks2024_puan_tablo3.xlsx satır 9205, sütun J | 238.59083 | ✓ |
| 36 | 300590396 | TYT | yilSirasi@2024 | 2451557 | yks2025_kilavuz_tablo3.xls satır 10447, sütun K | 2451557 | ✓ |
| 37 | 104810353 | SAY | pt | SAY | yks2026_puan_tablo4.xlsx satır 4371, sütun F | SAY | ✓ |
| 37 | 104810353 | SAY | sure | 4 | yks2026_kilavuz_tablo4.xls satır 3438, sütun C | 4 | ✓ |
| 37 | 104810353 | SAY | kosul | [] | yks2026_kilavuz_tablo4.xls satır 3438, sütun J | [] | ✓ |
| 37 | 104810353 | SAY | sira | 54996 | yks2026_kilavuz_tablo4.xls satır 3438, sütun K (2025-YKS başarı sırası) | 54996 | ✓ |
| 37 | 104810353 | SAY | yeni | false | yks2026_kilavuz_tablo4.xls satır 3438, sütun L ("- - - -") | false | ✓ |
| 37 | 104810353 | SAY | baraj | null | yks2026_kilavuz.pdf: koşullarında (yok) baraj yok | null | ✓ |
| 37 | 104810353 | SAY | kont@2026 | 50 | yks2026_puan_tablo4.xlsx satır 4371, sütun G | 50 | ✓ |
| 37 | 104810353 | SAY | yer@2026 | 50 | yks2026_puan_tablo4.xlsx satır 4371, sütun H | 50 | ✓ |
| 37 | 104810353 | SAY | min@2026 | 453.00234 | yks2026_puan_tablo4.xlsx satır 4371, sütun I | 453.00234 | ✓ |
| 37 | 104810353 | SAY | max@2026 | 485.39601 | yks2026_puan_tablo4.xlsx satır 4371, sütun J | 485.39601 | ✓ |
| 37 | 104810353 | SAY | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 37 | 104810353 | SAY | kont@2025 | 60 | yks2025_puan_tablo4.xlsx satır 4348, sütun G | 60 | ✓ |
| 37 | 104810353 | SAY | yer@2025 | 60 | yks2025_puan_tablo4.xlsx satır 4348, sütun H | 60 | ✓ |
| 37 | 104810353 | SAY | min@2025 | 440.44013 | yks2025_puan_tablo4.xlsx satır 4348, sütun I | 440.44013 | ✓ |
| 37 | 104810353 | SAY | max@2025 | 478.68005 | yks2025_puan_tablo4.xlsx satır 4348, sütun J | 478.68005 | ✓ |
| 37 | 104810353 | SAY | yilSirasi@2025 | 54996 | yks2026_kilavuz_tablo4.xls satır 3438, sütun K | 54996 | ✓ |
| 37 | 104810353 | SAY | kont@2024 | 75 | yks2024_puan_tablo4.xlsx satır 4219, sütun G | 75 | ✓ |
| 37 | 104810353 | SAY | yer@2024 | 75 | yks2024_puan_tablo4.xlsx satır 4219, sütun H | 75 | ✓ |
| 37 | 104810353 | SAY | min@2024 | 417.55179 | yks2024_puan_tablo4.xlsx satır 4219, sütun I | 417.55179 | ✓ |
| 37 | 104810353 | SAY | max@2024 | 471.77116 | yks2024_puan_tablo4.xlsx satır 4219, sütun J | 471.77116 | ✓ |
| 37 | 104810353 | SAY | yilSirasi@2024 | 65220 | yks2025_kilavuz_tablo4.xls satır 3412, sütun L | 65220 | ✓ |
| 38 | 102890084 | EA | pt | EA | yks2026_puan_tablo4.xlsx satır 2763, sütun F | EA | ✓ |
| 38 | 102890084 | EA | sure | 4 | yks2026_kilavuz_tablo4.xls satır 2185, sütun C | 4 | ✓ |
| 38 | 102890084 | EA | kosul | [] | yks2026_kilavuz_tablo4.xls satır 2185, sütun J | [] | ✓ |
| 38 | 102890084 | EA | sira | 1056084 | yks2026_kilavuz_tablo4.xls satır 2185, sütun K (2025-YKS başarı sırası) | 1056084 | ✓ |
| 38 | 102890084 | EA | yeni | false | yks2026_kilavuz_tablo4.xls satır 2185, sütun L ("- - - -") | false | ✓ |
| 38 | 102890084 | EA | baraj | null | yks2026_kilavuz.pdf: koşullarında (yok) baraj yok | null | ✓ |
| 38 | 102890084 | EA | kont@2026 | 15 | yks2026_puan_tablo4.xlsx satır 2763, sütun G | 15 | ✓ |
| 38 | 102890084 | EA | yer@2026 | 16 | yks2026_puan_tablo4.xlsx satır 2763, sütun H | 16 | ✓ |
| 38 | 102890084 | EA | min@2026 | 252.01351 | yks2026_puan_tablo4.xlsx satır 2763, sütun I | 252.01351 | ✓ |
| 38 | 102890084 | EA | max@2026 | 311.72691 | yks2026_puan_tablo4.xlsx satır 2763, sütun J | 311.72691 | ✓ |
| 38 | 102890084 | EA | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 38 | 102890084 | EA | kont@2025 | 35 | yks2025_puan_tablo4.xlsx satır 2755, sütun G | 35 | ✓ |
| 38 | 102890084 | EA | yer@2025 | 36 | yks2025_puan_tablo4.xlsx satır 2755, sütun H | 36 | ✓ |
| 38 | 102890084 | EA | min@2025 | 228.8182 | yks2025_puan_tablo4.xlsx satır 2755, sütun I | 228.8182 | ✓ |
| 38 | 102890084 | EA | max@2025 | 280.00408 | yks2025_puan_tablo4.xlsx satır 2755, sütun J | 280.00408 | ✓ |
| 38 | 102890084 | EA | yilSirasi@2025 | 1056084 | yks2026_kilavuz_tablo4.xls satır 2185, sütun K | 1056084 | ✓ |
| 38 | 102890084 | EA | kont@2024 | 35 | yks2024_puan_tablo4.xlsx satır 2642, sütun G | 35 | ✓ |
| 38 | 102890084 | EA | yer@2024 | 36 | yks2024_puan_tablo4.xlsx satır 2642, sütun H | 36 | ✓ |
| 38 | 102890084 | EA | min@2024 | 231.62559 | yks2024_puan_tablo4.xlsx satır 2642, sütun I | 231.62559 | ✓ |
| 38 | 102890084 | EA | max@2024 | 281.40935 | yks2024_puan_tablo4.xlsx satır 2642, sütun J | 281.40935 | ✓ |
| 38 | 102890084 | EA | yilSirasi@2024 | 1081021 | yks2025_kilavuz_tablo4.xls satır 2158, sütun L | 1081021 | ✓ |
| 39 | 105150286 | TYT | pt | TYT | yks2026_puan_tablo3.xlsx satır 3636, sütun F | TYT | ✓ |
| 39 | 105150286 | TYT | sure | 2 | yks2026_kilavuz_tablo3.xls satır 3042, sütun C | 2 | ✓ |
| 39 | 105150286 | TYT | kosul | [] | yks2026_kilavuz_tablo3.xls satır 3042, sütun I | [] | ✓ |
| 39 | 105150286 | TYT | sira | 994761 | yks2026_kilavuz_tablo3.xls satır 3042, sütun J (2025-YKS başarı sırası) | 994761 | ✓ |
| 39 | 105150286 | TYT | yeni | false | yks2026_kilavuz_tablo3.xls satır 3042, sütun K ("- - - -") | false | ✓ |
| 39 | 105150286 | TYT | baraj | null | yks2026_kilavuz.pdf: koşullarında (yok) baraj yok | null | ✓ |
| 39 | 105150286 | TYT | kont@2026 | 60 | yks2026_puan_tablo3.xlsx satır 3636, sütun G | 60 | ✓ |
| 39 | 105150286 | TYT | yer@2026 | 62 | yks2026_puan_tablo3.xlsx satır 3636, sütun H | 62 | ✓ |
| 39 | 105150286 | TYT | min@2026 | 293.11371 | yks2026_puan_tablo3.xlsx satır 3636, sütun I | 293.11371 | ✓ |
| 39 | 105150286 | TYT | max@2026 | 346.93789 | yks2026_puan_tablo3.xlsx satır 3636, sütun J | 346.93789 | ✓ |
| 39 | 105150286 | TYT | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 39 | 105150286 | TYT | kont@2025 | 60 | yks2025_puan_tablo3.xlsx satır 3652, sütun G | 60 | ✓ |
| 39 | 105150286 | TYT | yer@2025 | 62 | yks2025_puan_tablo3.xlsx satır 3652, sütun H | 62 | ✓ |
| 39 | 105150286 | TYT | min@2025 | 288.5674 | yks2025_puan_tablo3.xlsx satır 3652, sütun I | 288.5674 | ✓ |
| 39 | 105150286 | TYT | max@2025 | 383.19424 | yks2025_puan_tablo3.xlsx satır 3652, sütun J | 383.19424 | ✓ |
| 39 | 105150286 | TYT | yilSirasi@2025 | 994761 | yks2026_kilavuz_tablo3.xls satır 3042, sütun J | 994761 | ✓ |
| 39 | 105150286 | TYT | kont@2024 | 60 | yks2024_puan_tablo3.xlsx satır 3506, sütun G | 60 | ✓ |
| 39 | 105150286 | TYT | yer@2024 | 61 | yks2024_puan_tablo3.xlsx satır 3506, sütun H | 61 | ✓ |
| 39 | 105150286 | TYT | min@2024 | 288.8745 | yks2024_puan_tablo3.xlsx satır 3506, sütun I | 288.8745 | ✓ |
| 39 | 105150286 | TYT | max@2024 | 361.54006 | yks2024_puan_tablo3.xlsx satır 3506, sütun J | 361.54006 | ✓ |
| 39 | 105150286 | TYT | yilSirasi@2024 | 1032945 | yks2025_kilavuz_tablo3.xls satır 3074, sütun K | 1032945 | ✓ |
| 40 | 202791159 | DİL | pt | DİL | yks2026_puan_tablo4.xlsx satır 5862, sütun F | DİL | ✓ |
| 40 | 202791159 | DİL | sure | 4 | yks2026_kilavuz_tablo4.xls satır 10592, sütun C | 4 | ✓ |
| 40 | 202791159 | DİL | kosul | [18, 21, 22, 23, 24, 64] | yks2026_kilavuz_tablo4.xls satır 10592, sütun J | [18, 21, 22, 23, 24, 64] | ✓ |
| 40 | 202791159 | DİL | sira | null | yks2026_kilavuz_tablo4.xls satır 10592, sütun K (2025-YKS başarı sırası) | null | ✓ |
| 40 | 202791159 | DİL | yeni | false | yks2026_kilavuz_tablo4.xls satır 10592, sütun L ("- - - -") | false | ✓ |
| 40 | 202791159 | DİL | baraj | null | yks2026_kilavuz.pdf: koşullarında (18, 21, 22, 23, 24, 64) baraj yok | null | ✓ |
| 40 | 202791159 | DİL | kont@2026 | 34 | yks2026_puan_tablo4.xlsx satır 5862, sütun G | 34 | ✓ |
| 40 | 202791159 | DİL | yer@2026 | 17 | yks2026_puan_tablo4.xlsx satır 5862, sütun H | 17 | ✓ |
| 40 | 202791159 | DİL | min@2026 | 159.65159 | yks2026_puan_tablo4.xlsx satır 5862, sütun I | 159.65159 | ✓ |
| 40 | 202791159 | DİL | max@2026 | 406.23454 | yks2026_puan_tablo4.xlsx satır 5862, sütun J | 406.23454 | ✓ |
| 40 | 202791159 | DİL | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 40 | 202791159 | DİL | kont@2025 | 34 | yks2025_puan_tablo4.xlsx satır 5858, sütun G | 34 | ✓ |
| 40 | 202791159 | DİL | yer@2025 | 8 | yks2025_puan_tablo4.xlsx satır 5858, sütun H | 8 | ✓ |
| 40 | 202791159 | DİL | min@2025 | 189.01994 | yks2025_puan_tablo4.xlsx satır 5858, sütun I | 189.01994 | ✓ |
| 40 | 202791159 | DİL | max@2025 | 388.67477 | yks2025_puan_tablo4.xlsx satır 5858, sütun J | 388.67477 | ✓ |
| 40 | 202791159 | DİL | yilSirasi@2025 | null | yks2026_kilavuz_tablo4.xls satır 10592, sütun K | null | ✓ |
| 41 | 300750036 | TYT | pt | TYT | yks2026_puan_tablo3.xlsx satır 3181, sütun F | TYT | ✓ |
| 41 | 300750036 | TYT | sure | 2 | yks2026_kilavuz_tablo3.xls satır 10216, sütun C | 2 | ✓ |
| 41 | 300750036 | TYT | kosul | [11, 18, 19, 21, 22, 23, 24, 64] | yks2026_kilavuz_tablo3.xls satır 10216, sütun I | [11, 18, 19, 21, 22, 23, 24, 64] | ✓ |
| 41 | 300750036 | TYT | sira | 454379 | yks2026_kilavuz_tablo3.xls satır 10216, sütun J (2025-YKS başarı sırası) | 454379 | ✓ |
| 41 | 300750036 | TYT | yeni | false | yks2026_kilavuz_tablo3.xls satır 10216, sütun K ("- - - -") | false | ✓ |
| 41 | 300750036 | TYT | baraj | null | yks2026_kilavuz.pdf: koşullarında (11, 18, 19, 21, 22, 23, 24, 64) baraj yok | null | ✓ |
| 41 | 300750036 | TYT | kont@2026 | 6 | yks2026_puan_tablo3.xlsx satır 3181, sütun G | 6 | ✓ |
| 41 | 300750036 | TYT | yer@2026 | 6 | yks2026_puan_tablo3.xlsx satır 3181, sütun H | 6 | ✓ |
| 41 | 300750036 | TYT | min@2026 | 337.37506 | yks2026_puan_tablo3.xlsx satır 3181, sütun I | 337.37506 | ✓ |
| 41 | 300750036 | TYT | max@2026 | 425.03962 | yks2026_puan_tablo3.xlsx satır 3181, sütun J | 425.03962 | ✓ |
| 41 | 300750036 | TYT | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 41 | 300750036 | TYT | kont@2025 | 5 | yks2025_puan_tablo3.xlsx satır 3181, sütun G | 5 | ✓ |
| 41 | 300750036 | TYT | yer@2025 | 5 | yks2025_puan_tablo3.xlsx satır 3181, sütun H | 5 | ✓ |
| 41 | 300750036 | TYT | min@2025 | 341.68851 | yks2025_puan_tablo3.xlsx satır 3181, sütun I | 341.68851 | ✓ |
| 41 | 300750036 | TYT | max@2025 | 415.59987 | yks2025_puan_tablo3.xlsx satır 3181, sütun J | 415.59987 | ✓ |
| 41 | 300750036 | TYT | yilSirasi@2025 | 454379 | yks2026_kilavuz_tablo3.xls satır 10216, sütun J | 454379 | ✓ |
| 41 | 300750036 | TYT | kont@2024 | 5 | yks2024_puan_tablo3.xlsx satır 3099, sütun G | 5 | ✓ |
| 41 | 300750036 | TYT | yer@2024 | 5 | yks2024_puan_tablo3.xlsx satır 3099, sütun H | 5 | ✓ |
| 41 | 300750036 | TYT | min@2024 | 300.67304 | yks2024_puan_tablo3.xlsx satır 3099, sütun I | 300.67304 | ✓ |
| 41 | 300750036 | TYT | max@2024 | 348.6136 | yks2024_puan_tablo3.xlsx satır 3099, sütun J | 348.6136 | ✓ |
| 41 | 300750036 | TYT | yilSirasi@2024 | 874032 | yks2025_kilavuz_tablo3.xls satır 10298, sütun K | 874032 | ✓ |
| 42 | 102090069 | SAY | pt | SAY | yks2026_puan_tablo4.xlsx satır 2150, sütun F | SAY | ✓ |
| 42 | 102090069 | SAY | sure | 5 | yks2026_kilavuz_tablo4.xls satır 1595, sütun C | 5 | ✓ |
| 42 | 102090069 | SAY | kosul | [147] | yks2026_kilavuz_tablo4.xls satır 1595, sütun J | [147] | ✓ |
| 42 | 102090069 | SAY | sira | 37729 | yks2026_kilavuz_tablo4.xls satır 1595, sütun K (2025-YKS başarı sırası) | 37729 | ✓ |
| 42 | 102090069 | SAY | yeni | false | yks2026_kilavuz_tablo4.xls satır 1595, sütun L ("- - - -") | false | ✓ |
| 42 | 102090069 | SAY | baraj | 80000 | yks2026_kilavuz.pdf s.545 Bk. 147 | 80000 | ✓ |
| 42 | 102090069 | SAY | kont@2026 | 36 | yks2026_puan_tablo4.xlsx satır 2150, sütun G | 36 | ✓ |
| 42 | 102090069 | SAY | yer@2026 | 36 | yks2026_puan_tablo4.xlsx satır 2150, sütun H | 36 | ✓ |
| 42 | 102090069 | SAY | min@2026 | 476.71871 | yks2026_puan_tablo4.xlsx satır 2150, sütun I | 476.71871 | ✓ |
| 42 | 102090069 | SAY | max@2026 | 482.04936 | yks2026_puan_tablo4.xlsx satır 2150, sütun J | 482.04936 | ✓ |
| 42 | 102090069 | SAY | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 42 | 102090069 | SAY | kont@2025 | 40 | yks2025_puan_tablo4.xlsx satır 2147, sütun G | 40 | ✓ |
| 42 | 102090069 | SAY | yer@2025 | 40 | yks2025_puan_tablo4.xlsx satır 2147, sütun H | 40 | ✓ |
| 42 | 102090069 | SAY | min@2025 | 459.58733 | yks2025_puan_tablo4.xlsx satır 2147, sütun I | 459.58733 | ✓ |
| 42 | 102090069 | SAY | max@2025 | 465.94469 | yks2025_puan_tablo4.xlsx satır 2147, sütun J | 465.94469 | ✓ |
| 42 | 102090069 | SAY | yilSirasi@2025 | 37729 | yks2026_kilavuz_tablo4.xls satır 1595, sütun K | 37729 | ✓ |
| 42 | 102090069 | SAY | kont@2024 | 60 | yks2024_puan_tablo4.xlsx satır 2050, sütun G | 60 | ✓ |
| 42 | 102090069 | SAY | yer@2024 | 60 | yks2024_puan_tablo4.xlsx satır 2050, sütun H | 60 | ✓ |
| 42 | 102090069 | SAY | min@2024 | 441.48287 | yks2024_puan_tablo4.xlsx satır 2050, sütun I | 441.48287 | ✓ |
| 42 | 102090069 | SAY | max@2024 | 481.65045 | yks2024_puan_tablo4.xlsx satır 2050, sütun J | 481.65045 | ✓ |
| 42 | 102090069 | SAY | yilSirasi@2024 | 44914 | yks2025_kilavuz_tablo4.xls satır 1574, sütun L | 44914 | ✓ |
| 43 | 106870376 | SÖZ | pt | SÖZ | yks2026_puan_tablo4.xlsx satır 8357, sütun F | SÖZ | ✓ |
| 43 | 106870376 | SÖZ | sure | 4 | yks2026_kilavuz_tablo4.xls satır 5068, sütun C | 4 | ✓ |
| 43 | 106870376 | SÖZ | kosul | [1, 150, 151] | yks2026_kilavuz_tablo4.xls satır 5068, sütun J | [1, 150, 151] | ✓ |
| 43 | 106870376 | SÖZ | sira | 9308 | yks2026_kilavuz_tablo4.xls satır 5068, sütun K (2025-YKS başarı sırası) | 9308 | ✓ |
| 43 | 106870376 | SÖZ | yeni | false | yks2026_kilavuz_tablo4.xls satır 5068, sütun L ("- - - -") | false | ✓ |
| 43 | 106870376 | SÖZ | baraj | 300000 | yks2026_kilavuz.pdf s.545 Bk. 150 | 300000 | ✓ |
| 43 | 106870376 | SÖZ | kont@2026 | 30 | yks2026_puan_tablo4.xlsx satır 8357, sütun G | 30 | ✓ |
| 43 | 106870376 | SÖZ | yer@2026 | 30 | yks2026_puan_tablo4.xlsx satır 8357, sütun H | 30 | ✓ |
| 43 | 106870376 | SÖZ | min@2026 | 419.41984 | yks2026_puan_tablo4.xlsx satır 8357, sütun I | 419.41984 | ✓ |
| 43 | 106870376 | SÖZ | max@2026 | 431.31439 | yks2026_puan_tablo4.xlsx satır 8357, sütun J | 431.31439 | ✓ |
| 43 | 106870376 | SÖZ | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 43 | 106870376 | SÖZ | kont@2025 | 30 | yks2025_puan_tablo4.xlsx satır 8337, sütun G | 30 | ✓ |
| 43 | 106870376 | SÖZ | yer@2025 | 30 | yks2025_puan_tablo4.xlsx satır 8337, sütun H | 30 | ✓ |
| 43 | 106870376 | SÖZ | min@2025 | 396.77868 | yks2025_puan_tablo4.xlsx satır 8337, sütun I | 396.77868 | ✓ |
| 43 | 106870376 | SÖZ | max@2025 | 419.44181 | yks2025_puan_tablo4.xlsx satır 8337, sütun J | 419.44181 | ✓ |
| 43 | 106870376 | SÖZ | yilSirasi@2025 | 9308 | yks2026_kilavuz_tablo4.xls satır 5068, sütun K | 9308 | ✓ |
| 43 | 106870376 | SÖZ | kont@2024 | 40 | yks2024_puan_tablo4.xlsx satır 8015, sütun G | 40 | ✓ |
| 43 | 106870376 | SÖZ | yer@2024 | 40 | yks2024_puan_tablo4.xlsx satır 8015, sütun H | 40 | ✓ |
| 43 | 106870376 | SÖZ | min@2024 | 425.45696 | yks2024_puan_tablo4.xlsx satır 8015, sütun I | 425.45696 | ✓ |
| 43 | 106870376 | SÖZ | max@2024 | 455.1594 | yks2024_puan_tablo4.xlsx satır 8015, sütun J | 455.1594 | ✓ |
| 43 | 106870376 | SÖZ | yilSirasi@2024 | 11077 | yks2025_kilavuz_tablo4.xls satır 5033, sütun L | 11077 | ✓ |
| 44 | 110750157 | TYT | pt | TYT | yks2026_puan_tablo3.xlsx satır 3882, sütun F | TYT | ✓ |
| 44 | 110750157 | TYT | sure | 2 | yks2026_kilavuz_tablo3.xls satır 3293, sütun C | 2 | ✓ |
| 44 | 110750157 | TYT | kosul | [] | yks2026_kilavuz_tablo3.xls satır 3293, sütun I | [] | ✓ |
| 44 | 110750157 | TYT | sira | 845306 | yks2026_kilavuz_tablo3.xls satır 3293, sütun J (2025-YKS başarı sırası) | 845306 | ✓ |
| 44 | 110750157 | TYT | yeni | false | yks2026_kilavuz_tablo3.xls satır 3293, sütun K ("- - - -") | false | ✓ |
| 44 | 110750157 | TYT | baraj | null | yks2026_kilavuz.pdf: koşullarında (yok) baraj yok | null | ✓ |
| 44 | 110750157 | TYT | kont@2026 | 65 | yks2026_puan_tablo3.xlsx satır 3882, sütun G | 65 | ✓ |
| 44 | 110750157 | TYT | yer@2026 | 66 | yks2026_puan_tablo3.xlsx satır 3882, sütun H | 66 | ✓ |
| 44 | 110750157 | TYT | min@2026 | 304.42707 | yks2026_puan_tablo3.xlsx satır 3882, sütun I | 304.42707 | ✓ |
| 44 | 110750157 | TYT | max@2026 | 359.93279 | yks2026_puan_tablo3.xlsx satır 3882, sütun J | 359.93279 | ✓ |
| 44 | 110750157 | TYT | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 44 | 110750157 | TYT | kont@2025 | 60 | yks2025_puan_tablo3.xlsx satır 3896, sütun G | 60 | ✓ |
| 44 | 110750157 | TYT | yer@2025 | 62 | yks2025_puan_tablo3.xlsx satır 3896, sütun H | 62 | ✓ |
| 44 | 110750157 | TYT | min@2025 | 300.5018 | yks2025_puan_tablo3.xlsx satır 3896, sütun I | 300.5018 | ✓ |
| 44 | 110750157 | TYT | max@2025 | 371.58252 | yks2025_puan_tablo3.xlsx satır 3896, sütun J | 371.58252 | ✓ |
| 44 | 110750157 | TYT | yilSirasi@2025 | 845306 | yks2026_kilavuz_tablo3.xls satır 3293, sütun J | 845306 | ✓ |
| 44 | 110750157 | TYT | kont@2024 | 60 | yks2024_puan_tablo3.xlsx satır 3761, sütun G | 60 | ✓ |
| 44 | 110750157 | TYT | yer@2024 | 62 | yks2024_puan_tablo3.xlsx satır 3761, sütun H | 62 | ✓ |
| 44 | 110750157 | TYT | min@2024 | 293.25801 | yks2024_puan_tablo3.xlsx satır 3761, sütun I | 293.25801 | ✓ |
| 44 | 110750157 | TYT | max@2024 | 362.73193 | yks2024_puan_tablo3.xlsx satır 3761, sütun J | 362.73193 | ✓ |
| 44 | 110750157 | TYT | yilSirasi@2024 | 972052 | yks2025_kilavuz_tablo3.xls satır 3321, sütun K | 972052 | ✓ |
| 45 | 108210965 | SAY | pt | SAY | yks2026_puan_tablo4.xlsx satır 9737, sütun F | SAY | ✓ |
| 45 | 108210965 | SAY | sure | 4 | yks2026_kilavuz_tablo4.xls satır 6194, sütun C | 4 | ✓ |
| 45 | 108210965 | SAY | kosul | [143] | yks2026_kilavuz_tablo4.xls satır 6194, sütun J | [143] | ✓ |
| 45 | 108210965 | SAY | sira | 157734 | yks2026_kilavuz_tablo4.xls satır 6194, sütun K (2025-YKS başarı sırası) | 157734 | ✓ |
| 45 | 108210965 | SAY | yeni | false | yks2026_kilavuz_tablo4.xls satır 6194, sütun L ("- - - -") | false | ✓ |
| 45 | 108210965 | SAY | baraj | 250000 | yks2026_kilavuz.pdf s.545 Bk. 143 | 250000 | ✓ |
| 45 | 108210965 | SAY | kont@2026 | 40 | yks2026_puan_tablo4.xlsx satır 9737, sütun G | 40 | ✓ |
| 45 | 108210965 | SAY | yer@2026 | 41 | yks2026_puan_tablo4.xlsx satır 9737, sütun H | 41 | ✓ |
| 45 | 108210965 | SAY | min@2026 | 372.10508 | yks2026_puan_tablo4.xlsx satır 9737, sütun I | 372.10508 | ✓ |
| 45 | 108210965 | SAY | max@2026 | 424.60343 | yks2026_puan_tablo4.xlsx satır 9737, sütun J | 424.60343 | ✓ |
| 45 | 108210965 | SAY | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 45 | 108210965 | SAY | kont@2025 | 50 | yks2025_puan_tablo4.xlsx satır 9735, sütun G | 50 | ✓ |
| 45 | 108210965 | SAY | yer@2025 | 52 | yks2025_puan_tablo4.xlsx satır 9735, sütun H | 52 | ✓ |
| 45 | 108210965 | SAY | min@2025 | 358.94108 | yks2025_puan_tablo4.xlsx satır 9735, sütun I | 358.94108 | ✓ |
| 45 | 108210965 | SAY | max@2025 | 413.11942 | yks2025_puan_tablo4.xlsx satır 9735, sütun J | 413.11942 | ✓ |
| 45 | 108210965 | SAY | yilSirasi@2025 | 157734 | yks2026_kilavuz_tablo4.xls satır 6194, sütun K | 157734 | ✓ |
| 45 | 108210965 | SAY | kont@2024 | 60 | yks2024_puan_tablo4.xlsx satır 9350, sütun G | 60 | ✓ |
| 45 | 108210965 | SAY | yer@2024 | 61 | yks2024_puan_tablo4.xlsx satır 9350, sütun H | 61 | ✓ |
| 45 | 108210965 | SAY | min@2024 | 334.86116 | yks2024_puan_tablo4.xlsx satır 9350, sütun I | 334.86116 | ✓ |
| 45 | 108210965 | SAY | max@2024 | 390.64524 | yks2024_puan_tablo4.xlsx satır 9350, sütun J | 390.64524 | ✓ |
| 45 | 108210965 | SAY | yilSirasi@2024 | 175575 | yks2025_kilavuz_tablo4.xls satır 6165, sütun L | 175575 | ✓ |
| 46 | 207590758 | SAY | pt | SAY | yks2026_puan_tablo4.xlsx satır 5673, sütun F | SAY | ✓ |
| 46 | 207590758 | SAY | sure | 4 | yks2026_kilavuz_tablo4.xls satır 10383, sütun C | 4 | ✓ |
| 46 | 207590758 | SAY | kosul | [18, 21, 64] | yks2026_kilavuz_tablo4.xls satır 10383, sütun J | [18, 21, 64] | ✓ |
| 46 | 207590758 | SAY | sira | 492287 | yks2026_kilavuz_tablo4.xls satır 10383, sütun K (2025-YKS başarı sırası) | 492287 | ✓ |
| 46 | 207590758 | SAY | yeni | false | yks2026_kilavuz_tablo4.xls satır 10383, sütun L ("- - - -") | false | ✓ |
| 46 | 207590758 | SAY | baraj | null | yks2026_kilavuz.pdf: koşullarında (18, 21, 64) baraj yok | null | ✓ |
| 46 | 207590758 | SAY | kont@2026 | 9 | yks2026_puan_tablo4.xlsx satır 5673, sütun G | 9 | ✓ |
| 46 | 207590758 | SAY | yer@2026 | 9 | yks2026_puan_tablo4.xlsx satır 5673, sütun H | 9 | ✓ |
| 46 | 207590758 | SAY | min@2026 | 296.71264 | yks2026_puan_tablo4.xlsx satır 5673, sütun I | 296.71264 | ✓ |
| 46 | 207590758 | SAY | max@2026 | 314.68895 | yks2026_puan_tablo4.xlsx satır 5673, sütun J | 314.68895 | ✓ |
| 46 | 207590758 | SAY | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 46 | 207590758 | SAY | kont@2025 | 9 | yks2025_puan_tablo4.xlsx satır 5669, sütun G | 9 | ✓ |
| 46 | 207590758 | SAY | yer@2025 | 9 | yks2025_puan_tablo4.xlsx satır 5669, sütun H | 9 | ✓ |
| 46 | 207590758 | SAY | min@2025 | 263.38065 | yks2025_puan_tablo4.xlsx satır 5669, sütun I | 263.38065 | ✓ |
| 46 | 207590758 | SAY | max@2025 | 323.39427 | yks2025_puan_tablo4.xlsx satır 5669, sütun J | 323.39427 | ✓ |
| 46 | 207590758 | SAY | yilSirasi@2025 | 492287 | yks2026_kilavuz_tablo4.xls satır 10383, sütun K | 492287 | ✓ |
| 47 | 103110548 | SAY | pt | SAY | yks2026_puan_tablo4.xlsx satır 3299, sütun F | SAY | ✓ |
| 47 | 103110548 | SAY | sure | 4 | yks2026_kilavuz_tablo4.xls satır 2471, sütun C | 4 | ✓ |
| 47 | 103110548 | SAY | kosul | [22, 24, 34, 144, 154] | yks2026_kilavuz_tablo4.xls satır 2471, sütun J | [22, 24, 34, 144, 154] | ✓ |
| 47 | 103110548 | SAY | sira | 208864 | yks2026_kilavuz_tablo4.xls satır 2471, sütun K (2025-YKS başarı sırası) | 208864 | ✓ |
| 47 | 103110548 | SAY | yeni | false | yks2026_kilavuz_tablo4.xls satır 2471, sütun L ("- - - -") | false | ✓ |
| 47 | 103110548 | SAY | baraj | 300000 | yks2026_kilavuz.pdf s.545 Bk. 144 | 300000 | ✓ |
| 47 | 103110548 | SAY | kont@2026 | 55 | yks2026_puan_tablo4.xlsx satır 3299, sütun G | 55 | ✓ |
| 47 | 103110548 | SAY | yer@2026 | 57 | yks2026_puan_tablo4.xlsx satır 3299, sütun H | 57 | ✓ |
| 47 | 103110548 | SAY | min@2026 | 333.4464 | yks2026_puan_tablo4.xlsx satır 3299, sütun I | 333.4464 | ✓ |
| 47 | 103110548 | SAY | max@2026 | 373.41588 | yks2026_puan_tablo4.xlsx satır 3299, sütun J | 373.41588 | ✓ |
| 47 | 103110548 | SAY | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 47 | 103110548 | SAY | kont@2025 | 55 | yks2025_puan_tablo4.xlsx satır 3292, sütun G | 55 | ✓ |
| 47 | 103110548 | SAY | yer@2025 | 57 | yks2025_puan_tablo4.xlsx satır 3292, sütun H | 57 | ✓ |
| 47 | 103110548 | SAY | min@2025 | 333.75174 | yks2025_puan_tablo4.xlsx satır 3292, sütun I | 333.75174 | ✓ |
| 47 | 103110548 | SAY | max@2025 | 366.51518 | yks2025_puan_tablo4.xlsx satır 3292, sütun J | 366.51518 | ✓ |
| 47 | 103110548 | SAY | yilSirasi@2025 | 208864 | yks2026_kilavuz_tablo4.xls satır 2471, sütun K | 208864 | ✓ |
| 47 | 103110548 | SAY | kont@2024 | 55 | yks2024_puan_tablo4.xlsx satır 3143, sütun G | 55 | ✓ |
| 47 | 103110548 | SAY | yer@2024 | 57 | yks2024_puan_tablo4.xlsx satır 3143, sütun H | 57 | ✓ |
| 47 | 103110548 | SAY | min@2024 | 318.61131 | yks2024_puan_tablo4.xlsx satır 3143, sütun I | 318.61131 | ✓ |
| 47 | 103110548 | SAY | max@2024 | 354.87093 | yks2024_puan_tablo4.xlsx satır 3143, sütun J | 354.87093 | ✓ |
| 47 | 103110548 | SAY | yilSirasi@2024 | 211942 | yks2025_kilavuz_tablo4.xls satır 2440, sütun L | 211942 | ✓ |
| 48 | 202790522 | SAY | pt | SAY | yks2026_puan_tablo4.xlsx satır 5937, sütun F | SAY | ✓ |
| 48 | 202790522 | SAY | sure | 4 | yks2026_kilavuz_tablo4.xls satır 10667, sütun C | 4 | ✓ |
| 48 | 202790522 | SAY | kosul | [18, 21, 22, 23, 24, 64] | yks2026_kilavuz_tablo4.xls satır 10667, sütun J | [18, 21, 22, 23, 24, 64] | ✓ |
| 48 | 202790522 | SAY | sira | 232568 | yks2026_kilavuz_tablo4.xls satır 10667, sütun K (2025-YKS başarı sırası) | 232568 | ✓ |
| 48 | 202790522 | SAY | yeni | false | yks2026_kilavuz_tablo4.xls satır 10667, sütun L ("- - - -") | false | ✓ |
| 48 | 202790522 | SAY | baraj | null | yks2026_kilavuz.pdf: koşullarında (18, 21, 22, 23, 24, 64) baraj yok | null | ✓ |
| 48 | 202790522 | SAY | kont@2026 | 4 | yks2026_puan_tablo4.xlsx satır 5937, sütun G | 4 | ✓ |
| 48 | 202790522 | SAY | yer@2026 | 4 | yks2026_puan_tablo4.xlsx satır 5937, sütun H | 4 | ✓ |
| 48 | 202790522 | SAY | min@2026 | 341.45803 | yks2026_puan_tablo4.xlsx satır 5937, sütun I | 341.45803 | ✓ |
| 48 | 202790522 | SAY | max@2026 | 347.91171 | yks2026_puan_tablo4.xlsx satır 5937, sütun J | 347.91171 | ✓ |
| 48 | 202790522 | SAY | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 48 | 202790522 | SAY | kont@2025 | 4 | yks2025_puan_tablo4.xlsx satır 5934, sütun G | 4 | ✓ |
| 48 | 202790522 | SAY | yer@2025 | 4 | yks2025_puan_tablo4.xlsx satır 5934, sütun H | 4 | ✓ |
| 48 | 202790522 | SAY | min@2025 | 324.25901 | yks2025_puan_tablo4.xlsx satır 5934, sütun I | 324.25901 | ✓ |
| 48 | 202790522 | SAY | max@2025 | 341.51276 | yks2025_puan_tablo4.xlsx satır 5934, sütun J | 341.51276 | ✓ |
| 48 | 202790522 | SAY | yilSirasi@2025 | 232568 | yks2026_kilavuz_tablo4.xls satır 10667, sütun K | 232568 | ✓ |
| 48 | 202790522 | SAY | kont@2024 | 5 | yks2024_puan_tablo4.xlsx satır 5703, sütun G | 5 | ✓ |
| 48 | 202790522 | SAY | yer@2024 | 5 | yks2024_puan_tablo4.xlsx satır 5703, sütun H | 5 | ✓ |
| 48 | 202790522 | SAY | min@2024 | 306.95119 | yks2024_puan_tablo4.xlsx satır 5703, sütun I | 306.95119 | ✓ |
| 48 | 202790522 | SAY | max@2024 | 313.35337 | yks2024_puan_tablo4.xlsx satır 5703, sütun J | 313.35337 | ✓ |
| 48 | 202790522 | SAY | yilSirasi@2024 | 243522 | yks2025_kilavuz_tablo4.xls satır 10700, sütun L | 243522 | ✓ |
| 49 | 300950025 | TYT | pt | TYT | yks2026_puan_tablo3.xlsx satır 6225, sütun F | TYT | ✓ |
| 49 | 300950025 | TYT | sure | 2 | yks2026_kilavuz_tablo3.xls satır 10258, sütun C | 2 | ✓ |
| 49 | 300950025 | TYT | kosul | [18, 19, 21, 64] | yks2026_kilavuz_tablo3.xls satır 10258, sütun I | [18, 19, 21, 64] | ✓ |
| 49 | 300950025 | TYT | sira | 826923 | yks2026_kilavuz_tablo3.xls satır 10258, sütun J (2025-YKS başarı sırası) | 826923 | ✓ |
| 49 | 300950025 | TYT | yeni | false | yks2026_kilavuz_tablo3.xls satır 10258, sütun K ("- - - -") | false | ✓ |
| 49 | 300950025 | TYT | baraj | null | yks2026_kilavuz.pdf: koşullarında (18, 19, 21, 64) baraj yok | null | ✓ |
| 49 | 300950025 | TYT | kont@2026 | 10 | yks2026_puan_tablo3.xlsx satır 6225, sütun G | 10 | ✓ |
| 49 | 300950025 | TYT | yer@2026 | 10 | yks2026_puan_tablo3.xlsx satır 6225, sütun H | 10 | ✓ |
| 49 | 300950025 | TYT | min@2026 | 307.62289 | yks2026_puan_tablo3.xlsx satır 6225, sütun I | 307.62289 | ✓ |
| 49 | 300950025 | TYT | max@2026 | 315.94187 | yks2026_puan_tablo3.xlsx satır 6225, sütun J | 315.94187 | ✓ |
| 49 | 300950025 | TYT | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 49 | 300950025 | TYT | kont@2025 | 10 | yks2025_puan_tablo3.xlsx satır 6222, sütun G | 10 | ✓ |
| 49 | 300950025 | TYT | yer@2025 | 10 | yks2025_puan_tablo3.xlsx satır 6222, sütun H | 10 | ✓ |
| 49 | 300950025 | TYT | min@2025 | 302.05575 | yks2025_puan_tablo3.xlsx satır 6222, sütun I | 302.05575 | ✓ |
| 49 | 300950025 | TYT | max@2025 | 308.77471 | yks2025_puan_tablo3.xlsx satır 6222, sütun J | 308.77471 | ✓ |
| 49 | 300950025 | TYT | yilSirasi@2025 | 826923 | yks2026_kilavuz_tablo3.xls satır 10258, sütun J | 826923 | ✓ |
| 49 | 300950025 | TYT | kont@2024 | 10 | yks2024_puan_tablo3.xlsx satır 6451, sütun G | 10 | ✓ |
| 49 | 300950025 | TYT | yer@2024 | 10 | yks2024_puan_tablo3.xlsx satır 6451, sütun H | 10 | ✓ |
| 49 | 300950025 | TYT | min@2024 | 299.04454 | yks2024_puan_tablo3.xlsx satır 6451, sütun I | 299.04454 | ✓ |
| 49 | 300950025 | TYT | max@2024 | 307.38945 | yks2024_puan_tablo3.xlsx satır 6451, sütun J | 307.38945 | ✓ |
| 49 | 300950025 | TYT | yilSirasi@2024 | 894937 | yks2025_kilavuz_tablo3.xls satır 10337, sütun K | 894937 | ✓ |
| 50 | 112110098 | SAY | pt | SAY | yks2026_puan_tablo4.xlsx satır 11073, sütun F | SAY | ✓ |
| 50 | 112110098 | SAY | sure | 4 | yks2026_kilavuz_tablo4.xls satır 7422, sütun C | 4 | ✓ |
| 50 | 112110098 | SAY | kosul | [1, 150, 151] | yks2026_kilavuz_tablo4.xls satır 7422, sütun J | [1, 150, 151] | ✓ |
| 50 | 112110098 | SAY | sira | 177824 | yks2026_kilavuz_tablo4.xls satır 7422, sütun K (2025-YKS başarı sırası) | 177824 | ✓ |
| 50 | 112110098 | SAY | yeni | false | yks2026_kilavuz_tablo4.xls satır 7422, sütun L ("- - - -") | false | ✓ |
| 50 | 112110098 | SAY | baraj | 300000 | yks2026_kilavuz.pdf s.545 Bk. 150 | 300000 | ✓ |
| 50 | 112110098 | SAY | kont@2026 | 20 | yks2026_puan_tablo4.xlsx satır 11073, sütun G | 20 | ✓ |
| 50 | 112110098 | SAY | yer@2026 | 21 | yks2026_puan_tablo4.xlsx satır 11073, sütun H | 21 | ✓ |
| 50 | 112110098 | SAY | min@2026 | 359.60009 | yks2026_puan_tablo4.xlsx satır 11073, sütun I | 359.60009 | ✓ |
| 50 | 112110098 | SAY | max@2026 | 440.87487 | yks2026_puan_tablo4.xlsx satır 11073, sütun J | 440.87487 | ✓ |
| 50 | 112110098 | SAY | yilSirasi@2026 | null | yks2027_kilavuz tablosu yok → null | null | ✓ |
| 50 | 112110098 | SAY | kont@2025 | 20 | yks2025_puan_tablo4.xlsx satır 11045, sütun G | 20 | ✓ |
| 50 | 112110098 | SAY | yer@2025 | 21 | yks2025_puan_tablo4.xlsx satır 11045, sütun H | 21 | ✓ |
| 50 | 112110098 | SAY | min@2025 | 348.20238 | yks2025_puan_tablo4.xlsx satır 11045, sütun I | 348.20238 | ✓ |
| 50 | 112110098 | SAY | max@2025 | 417.62697 | yks2025_puan_tablo4.xlsx satır 11045, sütun J | 417.62697 | ✓ |
| 50 | 112110098 | SAY | yilSirasi@2025 | 177824 | yks2026_kilavuz_tablo4.xls satır 7422, sütun K | 177824 | ✓ |
| 50 | 112110098 | SAY | kont@2024 | 20 | yks2024_puan_tablo4.xlsx satır 10616, sütun G | 20 | ✓ |
| 50 | 112110098 | SAY | yer@2024 | 21 | yks2024_puan_tablo4.xlsx satır 10616, sütun H | 21 | ✓ |
| 50 | 112110098 | SAY | min@2024 | 344.02641 | yks2024_puan_tablo4.xlsx satır 10616, sütun I | 344.02641 | ✓ |
| 50 | 112110098 | SAY | max@2024 | 428.59555 | yks2024_puan_tablo4.xlsx satır 10616, sütun J | 428.59555 | ✓ |
| 50 | 112110098 | SAY | yilSirasi@2024 | 158310 | yks2025_kilavuz_tablo4.xls satır 7402, sütun L | 158310 | ✓ |

50 kayıtta 1010 alan, 1010 eşleşme, 0 fark.

## Sıra aralığı hata payı (`src/lib/hesap.ts` → `puandanSira`)

Yöntem: `hesap.json` içindeki her dağılımda (sınav puanı ve yerleştirme puanı, 5 puan türü) her iç eşik tek tek çıkarıldı; kalan tabloda o eşiğin puanı için `puandanSira` çağrıldı ve sonuç tablodaki gerçek sayıyla karşılaştırıldı. Böylece arayüzdeki 20 puanlık dilim yerine 40 puanlık bir dilimde tahmin yapılır; dilim daraldıkça hata küçüleceği için bu ölçüm arayüzdeki hatanın **üst sınırı** gibi okunmalıdır (20 puanlık dilimin hatası tablodan doğrudan ölçülemez: ara noktada gerçek değer yayımlanmıyor). Göreli hata = |tahmin − gerçek| / gerçek. "Pay" = aralığın gerçeği kapsaması için iki ucun göreli genişletilmesi: [alt / (1 + pay), üst × (1 + pay)].

Eşik noktalarında sıra = tablodaki sayı (tahmin, alt, üst aynı, `kesin: true`): **220/220**.

| küme | vaka | [alt, üst] kapsadı | %5 payla | %10 payla | %20 payla | tahmin göreli hata medyan | %90 | en kötü | gereken pay %90 | %95 | en kötü |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Tümü | 200 | 198 (99,0 %) | 99,5 % | 99,5 % | 100,0 % | 1,8 % | 21,5 % | 130,0 % | 0,0 % | 0,0 % | 14,3 % |
| sinavDagilim | 95 | 94 (98,9 %) | 100,0 % | 100,0 % | 100,0 % | 2,1 % | 21,5 % | 130,0 % | 0,0 % | 0,0 % | 3,7 % |
| yerlestirmeDagilim | 105 | 104 (99,0 %) | 99,0 % | 99,0 % | 100,0 % | 1,6 % | 21,5 % | 92,9 % | 0,0 % | 0,0 % | 14,3 % |
| Tümü, gerçek sıra ≥ 1.000 | 182 | 181 (99,5 %) | 100,0 % | 100,0 % | 100,0 % | 1,6 % | 8,5 % | 54,4 % | 0,0 % | 0,0 % | 3,7 % |
| Tümü, gerçek sıra < 1.000 | 18 | 17 (94,4 %) | 94,4 % | 94,4 % | 100,0 % | 22,3 % | 92,9 % | 130,0 % | 0,0 % | 14,3 % | 14,3 % |
| yerlestirmeDagilim TYT | 21 | 21 (100,0 %) | 100,0 % | 100,0 % | 100,0 % | 1,4 % | 3,5 % | 31,0 % | 0,0 % | 0,0 % | 0,0 % |
| yerlestirmeDagilim SAY | 21 | 21 (100,0 %) | 100,0 % | 100,0 % | 100,0 % | 1,5 % | 3,5 % | 13,3 % | 0,0 % | 0,0 % | 0,0 % |
| yerlestirmeDagilim EA | 21 | 21 (100,0 %) | 100,0 % | 100,0 % | 100,0 % | 2,0 % | 21,5 % | 38,8 % | 0,0 % | 0,0 % | 0,0 % |
| yerlestirmeDagilim SÖZ | 21 | 20 (95,2 %) | 95,2 % | 95,2 % | 100,0 % | 3,1 % | 24,5 % | 92,9 % | 0,0 % | 0,0 % | 14,3 % |
| yerlestirmeDagilim DİL | 21 | 21 (100,0 %) | 100,0 % | 100,0 % | 100,0 % | 1,0 % | 4,1 % | 28,1 % | 0,0 % | 0,0 % | 0,0 % |

En büyük göreli hatalı vakalar:

| dağılım | tür | puan | gerçek | tahmin | [alt, üst] | göreli hata | kapsadı |
|---|---|---:|---:|---:|---|---:|---|
| sinavDagilim | SÖZ | 480 | 10 | 23 | [8, 39] | 130,0 % | ✓ |
| yerlestirmeDagilim | SÖZ | 530 | 14 | 27 | [16, 38] | 92,9 % | ✗ |
| sinavDagilim | TYT | 480 | 822 | 1465 | [158, 2903] | 78,2 % | ✓ |
| sinavDagilim | EA | 480 | 52 | 86 | [17, 162] | 65,4 % | ✓ |
| sinavDagilim | DİL | 480 | 118 | 186 | [53, 332] | 57,6 % | ✓ |
| sinavDagilim | SAY | 480 | 1453 | 2244 | [89, 4613] | 54,4 % | ✓ |
| yerlestirmeDagilim | EA | 530 | 98 | 136 | [65, 213] | 38,8 % | ✓ |
| sinavDagilim | SÖZ | 400 | 1418 | 1866 | [1414, 2360] | 31,6 % | ✓ |

Kapsanmayan 2 vakanın 2 tanesinde gerçek sıra alt ucun altında, 0 tanesinde üst ucun üstünde.

<!-- elle yazılan bölüm: betik bu satırdan sonrasını korur -->

### Sıra aralığı: öneri (hesap.ts değiştirilmedi)

- Doğrusal ve log-doğrusal tahminin oluşturduğu çıplak [alt, üst] aralığı, bir eşik çıkarılarak yapılan 200 denemenin yalnızca **131'inde (%65,5)** gerçek değeri kapsıyor. Kapsanmayan 69 vakanın 50'sinde gerçek sıra üst ucun üstünde, yani iki yöntem de aday sayısını az tahmin ediyor.
- Iskalar küçük: gereken göreli pay %90 vakada ≤ %2,2, %95 vakada ≤ %3,2. Aralığın iki ucunu **%5 göreli payla genişletmek** (`alt / 1,05`, `üst × 1,05`) kapsamayı **%99,0'a (198/200)** çıkarıyor. %10 pay %99,5 (199/200) veriyor; kalan tek vaka SÖZ yerleştirme 530 puan (gerçek 14 aday, tahmin 27). Bu kadar küçük sayılarda göreli hata anlamını yitirir.
- Ölçüm 40 puanlık dilimde yapıldı. Arayüzdeki 20 puanlık dilimde hatanın daha küçük olması beklenir, bu yüzden %5 pay temkinli bir seçim. Öneri: `puandanSira` dönüşünde `alt = round(min / 1,05)`, `ust = round(max × 1,05)`. Eşik noktalarındaki birebir değerler (`kesin: true`, 220/220) değişmez.
- Hesaplayıcının "Sana uygun programlar" önizlemesi (`src/components/Hesaplayici.tsx:548`) ve program listesine geçiş (`:173-174`, `:190`) aralığı değil, yalnızca `tahmin`i kullanıyor. Burada %90 vakada göreli hata %21,5'e, sıra ≥ 1.000 olan vakalarda %8,5'e çıkıyor. Ekranda "Yaklaşık" yazıyor ama aralık gösterilmiyor.

## Yıl ve dönem etiketi denetimi (src/, 2026-12-21; düzeltme yapılmadı; satır numaraları bu tarihteki hâl, dosyalar eşzamanlı düzenleniyor)

Veri kaynağı özeti (bu denetimde doğrulandı): `p.son` ve tablo yılları **2026/2025/2024 ÖSYM yerleştirme Tablo 3-4** (en küçük/en büyük puan, kontenjan, yerleşen). `p.sira` ve 2025 satırındaki sıra **2026 tercih kılavuzu Tablo 3-4'teki "2025-YKS başarı sırası"** sütunundan geliyor. Süre, koşul ve "yeni" işareti 2026 kılavuz tablolarından, baraj 2026 kılavuz PDF'indeki "Bk. N" metinlerinden. Hesaplayıcı verisi **ÖSYM 2026-YKS Sayısal Bilgiler** s.3 (testler), s.12 (sınav puanı dağılımı) ve s.13 (yerleştirme puanı dağılımı). `ortak.json`: `yil 2026`, `siraYili 2025`.

### Kaynağıyla eşleşen etiketler

| dosya:satır | etiket | kaynak | sonuç |
|---|---|---|---|
| src/lib/data.ts:71-72 | `SIRA_YILI = 2025`, `PUAN_YILI = 2026` | ortak.json `siraYili 2025` / `yil 2026` | eşleşiyor (ama elle yazılmış sabit, bkz. aşağıda) |
| src/components/Ayrinti.tsx:42-44, 57, 137 | "{SIRA_YILI} başarı sırası", "{SIRA_YILI}'te son yerleşenin sırası" | 2026 kılavuzu, 2025-YKS başarı sırası sütunu | eşleşiyor |
| src/components/Ayrinti.tsx:136, 138-139 | "{p.son.yil} taban puanı / kontenjan / yerleşen" | yks2026_puan_tablo3/4 | eşleşiyor |
| src/components/AyrintiSekmeler.tsx:48 | "{PUAN_YILI} tavan puanı" | yks2026 En Büyük Puan | eşleşiyor |
| src/components/AyrintiSekmeler.tsx:67-68, 76, 82, 178, 194 | "{SIRA_YILI} sıra / son" | 2026 kılavuzu (2025 sırası) | eşleşiyor |
| src/components/AyrintiSekmeler.tsx:195 | "{PUAN_YILI} taban" | yks2026 En Küçük Puan | eşleşiyor |
| src/components/AyrintiSekmeler.tsx:120 | "Başarı sırası yalnızca 2025 için var; ÖSYM'nin 2026 puan tablosunda sıra bilgisi yer almıyor" | yks2026_puan_tablo3/4 başlıklarında sıra sütunu yok (doğrulandı) | eşleşiyor |
| src/components/AyrintiSekmeler.tsx:121, src/lib/data.ts:92-95 | "2026'da yeni açılan" / "2025'te yoktu, 2026'da yeniden açıldı" | kılavuz "- - - -" işareti: 1.250 program; hiçbirinin 2025 satırı ya da 2025 sırası yok. "Yeniden açıldı" denen 44 programın kodu yks2025 puan tablolarında da yok (doğrulandı) | eşleşiyor |
| src/components/Karsilastirma.tsx:13-17 | "{SIRA_YILI} başarı sırası", "{PUAN_YILI} taban/tavan", "{PUAN_YILI}'da dolmadı" | yukarıdaki gibi | eşleşiyor |
| src/components/ProgramKarti.tsx:48, 53, 69, 108, 112-113 | "{SIRA_YILI} sırası", "{PUAN_YILI} taban", "{PUAN_YILI}'da N kontenjana M kişi yerleşti" | yukarıdaki gibi | eşleşiyor |
| src/components/ProgramTablosu.tsx:14-15, TercihListesi.tsx:46, 128-129, YazdirmaBasligi.tsx:37-38 | "{SIRA_YILI} sırası", "{PUAN_YILI} taban" | yukarıdaki gibi | eşleşiyor |
| src/components/Kesif.tsx:163, 414, 441 | "Sıralama aralığı (2025)", "2025 son sırası", "etiketler 2025 verisine dayanır" | 2026 kılavuzu (2025 sırası) | eşleşiyor |
| src/components/Kesif.tsx:333 | "{PUAN_YILI} ÖSYM yerleştirme verisi · N programı" | yks2026_puan_tablo3/4 | eşleşiyor |
| src/components/Kesif.tsx:442, Sparkline.tsx:3, 36 | "taban puanının 2024–2026 seyri" | yks2024/2025/2026 En Küçük Puan | eşleşiyor |
| src/lib/denge.ts:81 | "{PUAN_YILI}'da kontenjanı dolmayan" | yks2026 kontenjan/yerleşen | eşleşiyor |
| src/components/Hesaplayici.tsx:227, 231, 342 | "kaynak: ÖSYM 2026-YKS Sayısal Bilgiler", "{sınav/yerleştirme} puanı dağılımı" | hesap.json `kaynak`, s.12 ve s.13 (bu belgede 0 farkla doğrulandı) | eşleşiyor |
| src/components/Hesaplayici.tsx:347, 373, 397, 550 | "Program sıraları 2025 yılına aittir", "{PUAN_YILI} taban puanı · {SIRA_YILI} başarı sırası" | yukarıdaki gibi | eşleşiyor |
| src/app/layout.tsx:14, src/app/page.tsx:5-6 | "2026 taban puanları", "2025 başarı sıraları", "21 binden fazla program" | 21.493 kayıt | eşleşiyor |
| src/app/hesapla/page.tsx:7 | "ÖSYM 2026-YKS Sayısal Bilgiler dağılımıyla" | hesap.json | eşleşiyor |
| src/app/hakkinda/page.tsx:7-8 | "2024, 2025 ve 2026 puan ve kontenjanları: Tablo 3 ve 4", "2025 başarı sıraları, süre, koşullar: 2026 Kılavuzu" | data/raw dosyaları | eşleşiyor |
| src/app/sss/page.tsx:10 | "yüzde 15 geride → Güvenli, yüzde 5 önde – yüzde 15 geride → Hedef" | src/lib/data.ts:87 (`1,15` / `0,95`) | kodla eşleşiyor (uygulama kuralı, ÖSYM verisi değil) |
| src/app/sss/page.tsx:11 | "2026 puan tablosunda sıra yok, kılavuzda 2025 sırası" | doğrulandı | eşleşiyor |
| src/app/sss/page.tsx:12 | tıp 50 bin, diş 80 bin, hukuk (EA) ve eczacılık 100 bin, mimarlık 250 bin, mühendislik ve öğretmenlik 300 bin, bazı hukuk 50 bin, özel yetenek öğretmenlik TYT 800 bin | yks2026_kilavuz.pdf Bk. 155, 147, 162, 148, 143, 144, 150, 255 (s.545-566); 800 bin: s.17 ve s.570 | eşleşiyor |
| src/app/sss/page.tsx:13 | "2026-YKS ile yerleşip 2027'de girersen OBP katsayısı yarıya düşer" | yks2026_kilavuz.pdf s.3 ve s.20 | eşleşiyor |
| src/app/sss/page.tsx:18, 21 | yeni açılan/yeniden açılan; "2025'te dolmadığı için sıra yok" | veride 2025 satırı dolmamış olup sırası olan kayıt: 0 | eşleşiyor |

### Kaynağıyla eşleşmeyen ya da doğrulanamayan etiketler

| dosya:satır | sorun |
|---|---|
| src/components/AyrintiSekmeler.tsx:108 | "Program bu yıl açılmadı (**kılavuzda** kontenjan yok)". Bu satır 2025 için çıkar ve dayanağı **yks2025 yerleştirme puan tablosunda kodun olmaması**dır. 2025 kılavuzu `data/raw/` içinde yok, yani "kılavuzda" ifadesinin dayanağı yok. Önerilen ifade: "2025 yerleştirme sonuçlarında yok". |
| src/components/Hesaplayici.tsx:341, 395 | "OBP × 0,12 (**kılavuz s.15**)". Yerel `yks2026_kilavuz.pdf` (tercih kılavuzu) s.15'te OBP geçmiyor. 0,12 katsayısı s.17'de (özel yetenek formülü), yarıya düşme kuralı s.3 ve s.20'de. Atıf büyük olasılıkla YKS başvuru kılavuzuna; o dosya `data/raw/` içinde yok (`hesap_build.py` docstring'i `data/raw/sb/yks2026_basvuru_kilavuzu.pdf` diyor, dosya mevcut değil). Hangi kılavuz olduğu yazılmalı ya da dosya eklenmeli. Aynı atıf `src/lib/hesap.ts:70` yorumunda da var. |
| src/lib/data.ts:71-72, src/components/Sparkline.tsx:3 | Yıllar elle yazılmış sabit (`2025`, `2026`, `[2024, 2025, 2026]`); `ortak.json` içindeki `yil` / `siraYili` okunmuyor. Bugün değerler eşleşiyor, ama veri yenilenince etiketler sessizce yanlış yıla kayar. |
| DATA_SOURCES.md (src dışı, bilgi için) | "17.005 programın 2025 başarı sırası vardır": veride 17.294 (17.011'inin 2025 satırı da var). "Bağlanmayan geçmiş: 2025: 13, 2024: 52": bu çalıştırmada 6 ve 42. Tabloda yerleştirme puanı dağılımının kaynağı `yks2026_yerlestirme_sayisal.pdf` deniyor; `hesap.json` içindeki `yerlestirmeDagilim` ise `yks2026_sayisal_bilgiler.pdf` s.13'ten geliyor (0 farkla doğrulandı). |

### Kaynağı ya da yılı ekranda belirtilmeyen sayılar

| dosya:satır | sayı | gerçek kaynak |
|---|---|---|
| src/components/AyrintiSekmeler.tsx:49, src/components/Ayrinti.tsx:130 | "Başarı sırası barajı: İlk N" / "Baraj: ilk N" | 2026 kılavuzu koşul metni (Bk. N); ekranda yıl ve koşul numarası yok |
| src/components/AyrintiSekmeler.tsx:46 | "Öğretim süresi: N yıl" | 2026 kılavuz Tablo 3-4, "Öğr. süre" sütunu; kaynak yazmıyor |
| src/components/AyrintiSekmeler.tsx:103 | Geçmiş tablosundaki "Sıra" sütunu | yalnızca 2025 satırı dolu ve o değer 2026 kılavuzundan geliyor; sütun başlığında yıl ya da kaynak yok (altındaki not :120 kısmen açıklıyor) |
| src/components/Kesif.tsx:414, src/components/Hesaplayici.tsx:550 | "2025 son sırası A – B" | A = adayın sırası × 0,8, B = × 1,3 (`src/lib/data.ts:89`, uygulama kuralı). Ekranda ve SSS'de bu kuralın açıklaması yok |
| src/components/Hesaplayici.tsx:548 | "Yaklaşık X sırayla N program" | X tek sayı (`tahmin`); aralık gösterilmiyor (bkz. öneri) |
| src/components/Hesaplayici.tsx:226 | "geçen yıl yerleşti: OBP × 0,06" | kural kılavuz s.17'de ("2025-YKS ile yerleşenlerin katsayısı yarıya"); ekranda atıf yok |
| src/app/hakkinda/page.tsx:6-8 | "Veriler nereden geliyor?" listesi | hesaplayıcının kaynağı (ÖSYM 2026-YKS Sayısal Bilgiler) bu listede yok |
