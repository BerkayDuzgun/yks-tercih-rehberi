import { TercihListesi } from "@/components/TercihListesi";
import { pageMeta } from "@/lib/site";
export const metadata = pageMeta("Tercih listem – YKS Pusula", "24 sıralık YKS tercih taslağını sırala, güvenli ve sürpriz dağılımını gör, yazdır veya paylaş.", "/tercihlerim/");
export default function Sayfa() {
  return <div className="mx-auto max-w-4xl px-4 py-6"><h1 tabIndex={-1} className="text-2xl font-extrabold md:text-3xl">Tercih listem</h1><TercihListesi /></div>;
}
