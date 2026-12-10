import * as pdfjs from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
// Fonts, cmaps and wasm are copied to /pdfjs by scripts/copy-pdfjs.mjs. isEvalSupported:false keeps the strict CSP happy.
export const pdfOpts = { isEvalSupported: false, cMapUrl: "/pdfjs/cmaps/", cMapPacked: true, standardFontDataUrl: "/pdfjs/standard_fonts/", wasmUrl: "/pdfjs/wasm/" };
export const openPdf = (data: ArrayBuffer | Uint8Array) => pdfjs.getDocument({ data: data instanceof Uint8Array ? data : new Uint8Array(data.slice(0)), ...pdfOpts }).promise;
export { pdfjs };
