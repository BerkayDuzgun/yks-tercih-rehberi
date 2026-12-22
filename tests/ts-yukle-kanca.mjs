import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const SRC = new URL("../src/", import.meta.url);

export async function resolve(belirtec, baglam, sonraki) {
  let s = belirtec;
  if (s.startsWith("@/")) s = new URL(s.slice(2), SRC).href;
  if ((s.startsWith(".") || s.startsWith("file:")) && !/\.[cm]?[jt]sx?$|\.json$/.test(s)) {
    const taban = new URL(s, baglam.parentURL);
    for (const ek of [".ts", ".tsx"]) if (existsSync(fileURLToPath(taban) + ek)) return sonraki(taban.href + ek, baglam);
  }
  return sonraki(s, baglam);
}

export async function load(url, baglam, sonraki) {
  if (url.endsWith(".json")) return { format: "module", source: `export default ${readFileSync(new URL(url), "utf8")};`, shortCircuit: true };
  // package.json "type" yok: .ts dosyası ES modülü olarak bildirilir (uyarısız)
  if (url.endsWith(".ts")) return sonraki(url, { ...baglam, format: "module-typescript" });
  return sonraki(url, baglam);
}
