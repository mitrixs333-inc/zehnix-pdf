export type ToolCategory = "organize" | "edit" | "convert" | "security";

export interface ToolMeta {
  href: string;
  label: string;
  icon: string;
  desc: string;
  cat: ToolCategory;
  tags: string;
}

export const core: [string, string, string][] = [
  ["/split", "Split", "i-split"],
  ["/merge", "Merge", "i-merge"],
  ["/compress", "Compress", "i-compress"],
  ["/images-to-pdf", "Images to PDF", "i-image"],
];

export const coreMeta: Record<string, { cat: ToolCategory; tags: string }> = {
  "/split": { cat: "organize", tags: "split extract delete remove cut pages range odd even" },
  "/merge": { cat: "organize", tags: "merge combine join append reorder pdfs" },
  "/compress": { cat: "convert", tags: "compress shrink reduce size mb kb whatsapp email portal optimize" },
  "/images-to-pdf": { cat: "convert", tags: "images photos pictures jpg png screenshots convert to pdf" },
};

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

export const moreMeta: Record<string, { cat: ToolCategory; tags: string }> = {
  "/studio": { cat: "edit", tags: "studio editor all in one workspace sign annotate redact stamp crop rotate" },
  "/annotate": { cat: "edit", tags: "annotate fill form text highlight draw pen box shape comment" },
  "/ocr": { cat: "convert", tags: "ocr scan scanned searchable text extract tesseract urdu english" },
  "/protect": { cat: "security", tags: "protect lock password encrypt aes 256 secure" },
  "/organize": { cat: "organize", tags: "organize reorder rotate duplicate reverse blank delete pages" },
  "/sign": { cat: "edit", tags: "sign signature draw upload type e-sign" },
  "/stamp": { cat: "edit", tags: "stamp watermark bates page numbers header footer urdu" },
  "/redact": { cat: "security", tags: "redact black out hide censor flatten permanent privacy" },
  "/crop": { cat: "organize", tags: "crop trim margins resize page" },
  "/pdf-to-images": { cat: "convert", tags: "pdf to images jpg png export render 300 dpi" },
  "/pdf-to-text": { cat: "convert", tags: "pdf to text extract copy txt plain" },
  "/unlock": { cat: "security", tags: "unlock decrypt remove password open" },
  "/metadata": { cat: "security", tags: "metadata info author title strip clean hidden" },
  "/image-compress": { cat: "convert", tags: "image compress resize shrink photo kb jpg png webp" },
};

export const landing = ["/delete-pdf-pages", "/extract-pdf-pages", "/about"];
export const allPaths = ["/", ...core.map((t) => t[0]), ...more.map((t) => t[0]), ...landing];
