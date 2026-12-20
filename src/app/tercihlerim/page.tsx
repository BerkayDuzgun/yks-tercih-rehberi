import { TercihListesi } from "@/components/TercihListesi";
import { pageMeta } from "@/lib/site";
export const metadata = pageMeta("Tercih listem – İstikamet YKS", "24 sıralık YKS tercih taslağını sırala, güvenli ve sürpriz dağılımını gör, yazdır veya paylaş.", "/tercihlerim/");
export default function Sayfa() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 md:py-10">
      <p className="ust yazdirma">Taslak · <span className="rakam">24</span> sıra</p>
      <h1 tabIndex={-1} className="yazdirma mt-2 text-3xl font-extrabold md:text-4xl">Tercih listem</h1>
      <TercihListesi />
    </div>
  );
}
