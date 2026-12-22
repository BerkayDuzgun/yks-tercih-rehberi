# Üniversite Yolu – YKS Tercih Rehberi

Başarı sıralamasına göre 21.493 üniversite programını filtreleyen, mobil öncelikli statik web uygulaması. Sunucu, veritabanı veya ücretli API gerektirmez.

## Özellikler

- Puan türü ve başarı sıralamasına göre Güvenli / Hedef / Sürpriz etiketleri
- Türkçe karakter duyarsız arama; şehir, ücret, dil, süre ve üniversite türü filtreleri
- 24 sıralık tercih listesi: sıralama, WhatsApp ve kopyalama; baraj, yeni açılan ve “kontenjan dolmadı” etiketleri
- Liste denge notları (`src/lib/denge.ts`): hiç Güvenli yoksa, tamamı adayın sırasının üstündeyse, baraj dışı program varsa, sıra girilmemiş puan türü
- Yazdırma/PDF: logo, tarih, adayın sırası ve ÖSYM kılavuzu düzeninde numaralı tercih tablosu (yalnızca yazdırmada)
- Veriler yalnızca genel kontenjandır (okul birincisi, 34 yaş üstü kadın, şehit yakını ve gazi gibi özel kontenjanlar dahil değil)
- En fazla 3 programı karşılaştırma, özel koşul metinleri, 2024–2026 geçmişi
- Koyu görünüm, site haritası ve yapısal veri
- Statik açılış sayfaları: `/universite/[ad]/` ve `/bolum/[ad]/` (`src/lib/acilis.ts`, veri derlemede `public/data`'dan okunur)
- Çevrimdışı çalışan, telefona yüklenebilen uygulama (PWA)

## Marka ve görünüm

- **Ad:** Üniversite Yolu. Logo `src/components/BrandLogo.tsx` içinde elle yazılmış SVG: aralarında yukarı açılan bir yol bırakan iki eğik yüz (kobalt ve vermilyon). Simge ve paylaşım görselleri: `public/simge`, `public/og-2.png` (kimlik ortadaki 630×630 karede; değişince dosya adındaki sürüm artar).
- **Palet** (`src/app/globals.css`): kâğıt zemin `#F9F8F6`, mürekkep metin `#121212`, çizgi `#E2DFD9`, tek vurgu vermilyon `#D9480F`. Güvenli / Hedef / Sürpriz renkleri yalnızca durum etiketlerinde kullanılır. Koyu görünüm aynı tokenlarla çalışır.
- **Yazı:** Archivo (başlık ve metin), JetBrains Mono (kod, sıra, puan, kontenjan; `.rakam` sınıfı, `tabular-nums`).
- **Düzen:** Hiyerarşi tipografi, 1 px çizgi ve boşlukla kurulur; köşe yarıçapı 4 px, gölge ve gradyan yok.
- **Sayı biçimi:** Tümü `src/lib/bicim.ts` üzerinden `tr-TR` (sıra `14.250`, puan `452,38`).

## Yerel kurulum

Node.js 20.9+ gerekir.

```bash
npm install
npm run dev          # http://localhost:3000
npm run typecheck
npm run build        # statik çıktı: out/
npm start            # out/ klasörünü yerelde sunar
npm test             # birim testleri (hesap, arama, süzgeç, puan kıyası, liste sayfaları)
```

## Veriyi güncelleme

Python 3 gerekir (Windows'ta `pip` yerine `py -3 -m pip`).

```bash
pip install -r scripts/requirements.txt
npm run update-data     # indir → dönüştür → doğrula
npm run validate-data   # yalnızca doğrula
```

Aynı dönemi yeniden üretmek için tek komut yeter. **Yeni yılda** önce şunlar güncellenir:

1. `scripts/sources.json`: ÖSYM dosya adresleri her yıl değişir, yenileri yazılır.
2. `scripts/parse_and_build.py` içindeki `YEARS`.
3. `src/lib/site.ts` içindeki `VERI_GUNCELLEME` (site haritası `lastmod`), ayrıca rehber metinlerindeki yıl ve kurallar. Puan ve sıra yılları `src/lib/yillar.json`'dan kendiliğinden gelir.

ÖSYM sunucusu otomatik indirmeyi engellerse script durur, elle indirilecek adresi ve dosya adını yazar. Kaynakların ayrıntısı: [DATA_SOURCES.md](DATA_SOURCES.md).

## Ortam değişkenleri

`.env.example` dosyasını `.env.local` olarak kopyalayın. Yayından önce `NEXT_PUBLIC_SITE_URL` mutlaka tanımlanmalıdır; canonical ve site haritası adresleri buna göre üretilir.

## Arama motorları ve uygulama

- İnce sayfa ölçütü: 3'ten az programı olan bölüm, üniversite ve şehir sayfaları açılır ama `noindex` taşır ve site haritasına girmez. Şehir + bölüm sayfası yalnızca o şehirde en az 5 program ve en az 3 üniversite varsa üretilir. Dizine giren her sayfada tablo dışında özet cümleleri, ilgili bölüm/şehir/üniversite bağlantıları ve tümünü aramada açan bağlantı bulunur.
- Bir açılış sayfasında en çok 170 satır bulunur (HTML ≤ 150 KB); kalanına sayfadaki arama bağlantısından ulaşılır.
- Rehber yazıları: `/rehber/` ve `/rehber/<konu>/` (`src/lib/rehber.ts`). Her bölüm yalnızca `data/raw` altındaki ÖSYM belgelerinde yazan kurala dayanır ve belge adı, kabul tarihi, basılı sayfa ile kaynak gösterir; FAQPage yalnızca sayfada görünen “Kısa cevaplar”dan üretilir.
- 404 sayfası adresin son parçasından arama önerir ve arama kutusu ile dizin bağlantıları verir.
- Programın şehri `src/lib/il.ts`: ÖSYM kaydında fakülte ya da program adı bir ili açıkça yazıyorsa ("Bursa Tıp Fakültesi", "(Ankara)") o il, yazmıyorsa üniversitenin merkezi. Semt ve ilçe adları il sayılmaz; KKTC şehir adları yalnızca adda "KKTC" de geçiyorsa sayılır (Aksaray'ın Güzelyurt ilçesi).
- Şehir sayfaları: `/il/<şehir>/` (programın şehri; özet sayfası, en çok 80 program satırı ve 40 bölüm bağlantısı) ve `/il/<şehir>/<bölüm>/`. Şehir+bölüm sayfası yalnızca o şehirde en az 3 üniversitede toplam en az 5 program varsa üretilir (`src/lib/acilis.ts`, `IL_BOLUM_*`).
- Liste sayfaları (`src/lib/kume.ts`, test: `tests/kume.test.mjs`):
  - `/puan-turu/`: dizin.
  - `/puan-turu/<pt>/`: SAY, EA, SÖZ, DİL ve TYT için birer sayfa, beşi de her zaman var. TYT sayfası "2 yıllık (önlisans)" adını taşır; veride TYT programlarının hepsinin süresi 2 yıl.
  - `/puan-turu/<pt>/<kapsam>/`: kapsam devlet, vakif, kktc, yurt-disi ya da tam-burslu (ÖSYM tablosunda "Burslu" yazan vakıf programları).
  - `/universite-turu/<tür>/` ve `/tam-burslu/`.
  - **Ölçüt:** puan türü × kapsam sayfası yalnızca en az 30 program, 5 bölüm ve 3 üniversite varsa üretilir (`KUME_*`). Altındaki kesişim hiç üretilmez ve site haritasına girmez; ör. TYT yurt dışı (1 program), SÖZ ve DİL yurt dışı. Üniversite türü sayfası en az 3 üniversite ve 30 program ister.
  - **Dizine girme kuralı:** üretilen bir kesişim sayfası şu durumlarda açık kalır ama `noindex` olur, kanonik adresi öteki sayfa olur ve haritadan çıkar (`AYNILIK_SINIRI`, `SIRALI_SINIR`):
    - tam burslu × puan türü sayfaları: vakıf sayfası tam burslu sırasını ayrı sütunda verir;
    - bölüm satırlarının en az %70'i puan türünün tüm sayfasıyla birebir aynıysa (ör. DİL devlet, %74);
    - 2025 sırası olan program oranı %40'ın altındaysa (ör. SAY ve EA yurt dışı, %25).
  - Adında "KKTC Uyruklu" ya da "M.T.O.K." geçen programlar sayılarda var, sıra ve taban aralıklarına katılmaz.
  - Tablo bölüm düzeyinde özettir: program sayısı, kontenjan, taban ve sıra aralığı. Bölüm adı, programların tek tek listelendiği bölüm sayfasını açar. Gövde sıkı veriden çizilir (`SikiTablo`): RSC'de HTML kaçışı taşınmaz.
- `public/sw.js` elle yazılmıştır. Davranışı değişirse `SURUM` artırılır. Sayfalar önce ağdan, veri dosyaları içerik sürümlü adresle (`?v=`) önbellekten gelir. Farklı sürümler karışmaz, çünkü veri dosyaları birbirine sıra numarasıyla bağlıdır. Reklam betiği önbelleğe girmez.
- Uygulama bildirimi: `src/app/manifest.ts`. Google Play için `ANDROID_PAKET` ve `ANDROID_SHA256` tanımlanır.

## Reklam (Google AdSense)

Kimlik tanımlı değilse sitede hiçbir reklam alanı oluşmaz. Ayrıntılı kurallar: `_ortak/REKLAM.md`.

| Değişken | Anlamı |
|---|---|
| `NEXT_PUBLIC_ADSENSE_CLIENT` | Yayıncı kimliği (`ca-pub-…`). Tanımlıysa `google-adsense-account` meta etiketi ve `out/ads.txt` üretilir |
| `NEXT_PUBLIC_ADSENSE_SLOT` | Genel reklam birimi; yerin kendi slotu yoksa kullanılır |
| `NEXT_PUBLIC_ADSENSE_SLOT_LISTE`, `_SONUC`, `_YAN`, `_ICERIK` | Yer başına reklam birimi |
| `NEXT_PUBLIC_REKLAM_ONIZLEME=1` | Kimlik olmadan kesikli “Reklam alanı” kutularıyla yerleşimi gösterir |

Yerler: sonuç listesinde 6. karttan sonra ve her 12 kartta bir (en çok 3, tablo görünümünde yok), sonuç listesinin ve puan hesabının altında, ≥1280 px'te filtrelerin altında yapışkan 300×600, rehberde (SSS) bölümler arasında en çok 2, üniversite ve bölüm sayfalarında ilk tablodan sonra 1. Reklam betiği yalnızca çerez bandında “Kabul et” seçilince ve ilk alan görünür olunca yüklenir; “Reddet” seçilirse alan hiç çizilmez.

**Otomatik reklamlar kapalı tutulmalı.** AdSense panelinde Otomatik reklamlar (özellikle mobil sabit/anchor ve tam ekran/vignette) açılırsa kullanımı engeller; yalnızca yukarıdaki reklam birimlerini kullanın.

## Yayınlama

- **Vercel:** Depoyu içe aktarın, ortam değişkenlerini ekleyin. Next.js otomatik algılanır.
- **Cloudflare Pages:** Derleme komutu `npm run build`, çıktı klasörü `out`.
- **GitHub Pages (proje sitesi):** `NEXT_PUBLIC_BASE_PATH=/yks-tercih-rehberi` ile derleyip `out/` klasörünü yayınlayın.

## GitHub'a yükleme

```bash
git remote add origin https://github.com/KULLANICI/yks-tercih-rehberi.git
git push -u origin main
```

## Uyarı

ÖSYM veya YÖK ile bağlantılı değildir. Kod MIT lisanslıdır; veriler ilgili kurumların yayımladığı dosyalardan derlenmiştir.
