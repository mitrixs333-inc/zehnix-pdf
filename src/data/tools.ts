export const core: [string, string, string][] = [
  ["/split", "Split", "i-split"],
  ["/merge", "Merge", "i-merge"],
  ["/compress", "Compress", "i-compress"],
  ["/images-to-pdf", "Images to PDF", "i-image"],
];

export const more: [string, string, string, string][] = [
  ["/studio", "PDF Studio", "i-studio", "All-in-one workspace: edit pages, sign, annotate, redact, stamp and export."],
  ["/annotate", "Annotate & Fill", "i-annotate", "Fill PDF forms, add text notes, highlights, freehand ink and shapes."],
  ["/ocr", "Offline OCR", "i-ocr", "Extract text from scanned PDFs and save searchable PDFs offline."],
  ["/protect", "Protect PDF", "i-protect", "Lock a PDF with AES-256 password encryption in your browser."],
  ["/organize", "Organize", "i-rotate", "Reorder, duplicate, rotate, reverse and delete pages."],
  ["/sign", "Sign", "i-sign", "Draw, upload or type your signature and place it on pages."],
  ["/stamp", "Numbers and watermark", "i-stamp", "Page numbers, Bates prefix, or text/logo watermark."],
  ["/redact", "Redact PDF", "i-redact", "Permanently black out sensitive text and areas."],
  ["/crop", "Crop PDF", "i-crop", "Trim page margins visually across one or all pages."],
  ["/pdf-to-images", "PDF to images", "i-image", "Save pages as JPG or PNG up to 300 DPI."],
  ["/pdf-to-text", "PDF to text", "i-text", "Copy or download the text out of a PDF."],
  ["/unlock", "Unlock PDF", "i-unlock", "Remove password protection when you know the password."],
  ["/metadata", "Metadata", "i-info", "See, edit or remove hidden document info."],
  ["/image-compress", "Image size", "i-compress", "Shrink a photo to a target size in KB."],
];

export const landing = ["/delete-pdf-pages", "/extract-pdf-pages", "/about"];
export const allPaths = ["/", ...core.map((t) => t[0]), ...more.map((t) => t[0]), ...landing];
