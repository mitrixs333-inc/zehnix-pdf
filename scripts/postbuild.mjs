// Runs after `astro build`: stamps the service worker with a unique version, the real page list,
// and core pdfjs/tesseract wasm/font assets so offline PDF & OCR rendering works reliably.
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";

if (process.env.PUBLIC_INDEXABLE === "true" && !process.env.PUBLIC_SITE_URL) throw new Error("Set PUBLIC_SITE_URL when PUBLIC_INDEXABLE=true");
const v = (process.env.CF_PAGES_COMMIT_SHA || Date.now().toString(36)).slice(0, 10);
const pages = readdirSync("dist")
  .filter((f) => f.endsWith(".html"))
  .map((f) => (f === "index.html" ? "/" : f === "404.html" ? "/404.html" : "/" + f.replace(/\.html$/, "")));

const extra = [];
for (const dir of ["pdfjs/wasm", "pdfjs/standard_fonts", "tesseract"]) {
  const full = join("dist", dir);
  if (!existsSync(full)) continue;
  for (const f of readdirSync(full)) {
    if (/\.(wasm|mjs|js|bcmap|pfb|ttf)$/i.test(f)) extra.push(`/${dir}/${f}`);
  }
}

const all = [...pages, ...extra];
let s = readFileSync("dist/sw.js", "utf8");
s = s.replace("zehnix-pdf-dev", "zehnix-pdf-" + v).replace("/*PAGES*/", all.map((p) => JSON.stringify(p)).join(","));
writeFileSync("dist/sw.js", s);
console.log(`sw.js stamped: zehnix-pdf-${v}, ${pages.length} pages, ${extra.length} pdfjs/tesseract assets`);
