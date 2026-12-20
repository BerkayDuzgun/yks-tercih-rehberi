import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: "Sayfa bulunamadı – YKS Pusula", description: "Aradığın sayfa bulunamadı.", robots: { index: false } };
export default function Yok() {
  return <div className="yazi"><h1>Bu sayfa bulunamadı</h1><p>Adres değişmiş veya yanlış yazılmış olabilir.</p><Link href="/" className="btn-ana">Program aramaya dön</Link></div>;
}
