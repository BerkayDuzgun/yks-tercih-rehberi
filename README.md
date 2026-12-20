# YKS Pusula – YKS Tercih Rehberi

Başarı sıralamasına göre 21.493 üniversite programını filtreleyen, mobil öncelikli statik web uygulaması. Sunucu, veritabanı veya ücretli API gerektirmez.

## Özellikler

- Puan türü ve başarı sıralamasına göre Güvenli / Hedef / Sürpriz etiketleri
- Türkçe karakter duyarsız arama; şehir, ücret, dil, süre ve üniversite türü filtreleri
- 24 sıralık tercih listesi: sıralama, yazdırma/PDF, WhatsApp ve kopyalama
- En fazla 3 programı karşılaştırma, özel koşul metinleri, 2024–2026 geçmişi
- Koyu görünüm, PWA bildirimi, site haritası ve yapısal veri

## Yerel kurulum

Node.js 20.9+ gerekir.

```bash
npm install
npm run dev          # http://localhost:3000
npm run typecheck
npm run build        # statik çıktı: out/
npm start            # out/ klasörünü yerelde sunar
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
3. `src/lib/data.ts` içindeki `PUAN_YILI` ve `SIRA_YILI`, ayrıca rehber metinlerindeki yıl ve kurallar.

ÖSYM sunucusu otomatik indirmeyi engellerse script durur, elle indirilecek adresi ve dosya adını yazar. Kaynakların ayrıntısı: [DATA_SOURCES.md](DATA_SOURCES.md).

## Ortam değişkenleri

`.env.example` dosyasını `.env.local` olarak kopyalayın. Yayından önce `NEXT_PUBLIC_SITE_URL` mutlaka tanımlanmalıdır; canonical ve site haritası adresleri buna göre üretilir.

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
