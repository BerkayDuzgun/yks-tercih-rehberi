# Veri kaynakları

İndirme tarihi: 20 Aralık 2026. Tüm dosyalar ÖSYM'nindir; tam adresler `scripts/sources.json`, özetler (SHA-256) `data/raw/manifest.json` içindedir.

| Dosya | İçerik | Kullanılan alanlar |
|---|---|---|
| `yks2026/2025/2024_puan_tablo3.xlsx` | Ön lisans yerleştirme sonuçları | Genel kontenjan, yerleşen, en küçük ve en büyük puan |
| `yks2026/2025/2024_puan_tablo4.xlsx` | Lisans yerleştirme sonuçları | Aynı |
| `yks2026_kilavuz_tablo3.xls`, `tablo4.xls` | 2026 tercih kılavuzu | Süre, koşul numaraları, **2025** başarı sırası |
| `yks2025_kilavuz_tablo3.xls`, `tablo4.xls` | 2025 tercih kılavuzu | **2024** başarı sırası (2024 yıl satırına); sütunlar başlık metniyle bulunur (2025'te ek depremzede kontenjanı sütunu var) |
| `yks2026_kilavuz.pdf` | 2026 tercih kılavuzu | Koşul metinleri |
| `sb/` | ÖSYM 2026-YKS Sayısal Bilgiler (21.07.2026): https://cdn.osym.gov.tr/pdfdokuman/2026/YKS/SB/sayisal_ykdd21072026.pdf | Test soru sayıları, ortalama ve standart sapmalar, kitapçık ve iptal edilen soru sayıları (s.3–11), sınav puanı (s.12) ve yerleştirme puanı (s.13) yığınsal dağılımları (puan hesaplama sayfası) |
| `sb/` | ÖSYM 2026-YKS Yerleştirme Sonuçlarına İlişkin Sayısal Bilgiler: https://cdn.osym.gov.tr/2026-yks-yerlestirme-sonuclarina-liskin-sayisal-bilgiler-bxo4wg-18092428.pdf | Arşiv; şu anda hiçbir alan bu dosyadan okunmuyor |

## Kayıt sayıları

| TYT | SAY | EA | SÖZ | DİL | Toplam |
|---:|---:|---:|---:|---:|---:|
| 9.254 | 5.744 | 3.900 | 1.914 | 681 | **21.493** |

17.294 programın 2025 başarı sırası vardır. 194 koşul numarasının tamamının metni bulunur.

## Bilinen sınırlar

- ÖSYM'nin 2026 puan tablolarında başarı sırası yoktur; uygulama 2025 sırasını yılını belirterek gösterir.
- 2024 başarı sırası 2025 kılavuzundan gelir: 2024 kaydı bağlanan 18.138 programın 16.430'unda vardır (kalanlarda kılavuzda sıra boş, ör. kontenjanı dolmayanlar).
- Geçmiş yıllar program koduyla bağlanır. Aynı kodun adı veya puan türü değişmişse geçmiş veri gösterilmez (son derlemede 2025: 4, 2024: 30 kayıt; bir sonraki yılın kılavuzu aynı taban puanını veriyorsa ad yazımı farkına rağmen bağlanır).
- İkinci geçiş (katı): atlanan yıl; aynı kod, aynı puan türü, aynı üniversite ve bağlanmış komşu yılın adıyla aynı ad (ya da yalnızca "(T.C. Vatandaşları)" eki farkı) taşıyorsa bağlanır. Son derlemede 2 kayıt (300990056, 300990061; 2025).
- 2026 ve 2024'ü olup 2025'i olmayan 45 kaydın 44'ünün kodu 2025 puan tablosunda hiç yoktur (o yıl yerleştirme yapılmamış); 405210362 2025'te başka adla ("Eğitim Bilimleri (…)") yer aldığı için bağlanmaz.
- `data/bagli_yillar.json`: önceden bağlı (kod, yıl) çiftleri. `validate_data.py` bunların korunduğunu, her yıl değerinin ham puan tablosuyla birebir aynı olduğunu ve her bağlantının gerekçesini denetler.
- Şehir, üniversitenin merkezidir; yerleşke farklı olabilir. ÖSYM tablosunda il ayrı sütun değildir: üniversite adındaki parantezden ya da adın ilk sözcüğünden okunur. Adında il geçmeyen iki üniversite elle eşlenir: Gebze Teknik Üniversitesi → Kocaeli, Türk-Japon Bilim ve Teknoloji Üniversitesi → İstanbul.
- Ücret durumu ve öğretim dili program adındaki ibareden okunur. İbaresi olmayan devlet programları "Ücretsiz" sayılır.
- Veriler yalnızca genel kontenjana aittir (okul birincisi, 34 yaş üstü kadın, şehit yakını ve gazi gibi özel kontenjanlar dahil değil). Ek yerleştirme sonuçları da dâhil değildir.
- Başarı sırası barajı, programın koşul metnindeki "başarı sırası N bininci" ifadesinden okunur; birden fazlaysa en sıkısı alınır.

## Denetimler

`node scripts/dogrula_bagimsiz.mjs`: yayımlanan her sayısal alanı ham ÖSYM dosyalarından ikinci, bağımsız bir okuyucuyla (Node, openpyxl/xlrd/pymupdf olmadan) yeniden okur; son çalıştırmada 405.394 alan, 0 fark. Rastgele 50 kaydın alan alan eşlemesi ve sıra aralığı hata ölçümü: [data/DOGRULAMA.md](data/DOGRULAMA.md).


`npm run validate-data`: kayıt eşiği, tekil kod, UTF-8, puan/sıra/kontenjan aralıkları, il adları, koşul metinleri, dosya boyutları. Ayrıca 17.011 programın 2025 taban puanı iki bağımsız ÖSYM dosyasında karşılaştırılır (son sonuç: 0 fark).

## 2027 sınav takvimi

`data/raw/osym_sinav_takvimi_20261224.htm`: ÖSYM sınav takvimi sayfası (https://www.osym.gov.tr/TR,8797/takvim.html), koordinatör 24.12.2026'da kaydetti (`data/raw/KAYNAKLAR.txt`). `py -3 -I scripts/takvim_build.py` 2027-YKS'nin üç oturumunu sayfadaki üç ayrı gösterimden (olay listesi ve iki tablo) okur; üçü aynı değilse durur. Çıktı `src/lib/takvim2027.json`; `tests/takvim.test.mjs` tarihleri ham HTML'den bağımsız olarak yeniden okuyup karşılaştırır. Tercih tarihleri takvimde yok, sayfada "—".

## Boyut

Ham dosyaların hiçbiri 50 MB'ı aşmadığı için depoya dâhildir. `public/data/` toplamı yaklaşık 4,4 MB, en büyük dosya `tyt.json` 1,7 MB'tır.
