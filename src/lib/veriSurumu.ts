/** public/data içeriğinin kısa özeti. Yalnızca derlemede (yerleşim bileşeni) hesaplanır; <html data-veri> ile istemciye iner. */
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
const D = join(process.cwd(), "public", "data");
const h = createHash("sha256");
for (const f of readdirSync(D).sort()) h.update(f).update(readFileSync(join(D, f)));
export const VERI_SURUMU = h.digest("hex").slice(0, 10);
