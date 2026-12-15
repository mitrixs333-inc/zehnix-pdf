// Copies pdf.js support files (fonts, cmaps, wasm) into public/pdfjs and tesseract.js worker/core into public/tesseract.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";

const base = "node_modules/pdfjs-dist";
rmSync("public/pdfjs", { recursive: true, force: true });
for (const d of ["cmaps", "standard_fonts", "wasm"]) {
  if (existsSync(`${base}/${d}`)) cpSync(`${base}/${d}`, `public/pdfjs/${d}`, { recursive: true });
}

rmSync("public/tesseract", { recursive: true, force: true });
mkdirSync("public/tesseract", { recursive: true });
const tWorker = "node_modules/tesseract.js/dist/worker.min.js";
if (existsSync(tWorker)) cpSync(tWorker, "public/tesseract/worker.min.js");
const tCore = "node_modules/tesseract.js-core";
if (existsSync(tCore)) {
  for (const f of readdirSync(tCore)) {
    if (/^tesseract-core.*\.(js|wasm)$/i.test(f)) cpSync(join(tCore, f), join("public/tesseract", f));
  }
}
