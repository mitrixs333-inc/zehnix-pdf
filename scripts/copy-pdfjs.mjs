// Copies pdf.js support files (fonts, cmaps, wasm) into public/pdfjs so PDFs with CJK/Urdu/standard fonts render correctly.
import { cpSync, existsSync, rmSync } from "node:fs";
const base = "node_modules/pdfjs-dist";
rmSync("public/pdfjs", { recursive: true, force: true });
for (const d of ["cmaps", "standard_fonts", "wasm"]) if (existsSync(`${base}/${d}`)) cpSync(`${base}/${d}`, `public/pdfjs/${d}`, { recursive: true });
