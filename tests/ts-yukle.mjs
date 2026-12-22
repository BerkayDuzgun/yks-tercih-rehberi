// Birim testleri için yükleyici: src/lib'deki .ts dosyaları Next derlemesi olmadan Node ile açılır.
// Uzantısız göreli içe aktarmalar (./data) ve @/ takma adı .ts'ye, JSON içe aktarmaları modüle çevrilir.
// Kullanım: node --import ./tests/ts-yukle.mjs --test tests/*.test.mjs
import { register } from "node:module";
register("./ts-yukle-kanca.mjs", import.meta.url);
