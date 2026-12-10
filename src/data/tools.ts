export const core: [string, string, string][] = [
  ["/split", "Split", "i-split"], ["/merge", "Merge", "i-merge"], ["/compress", "Compress", "i-compress"], ["/images-to-pdf", "Images to PDF", "i-image"],
];
export const more: [string, string, string, string][] = [
  ["/organize", "Organize", "i-rotate", "Reorder, rotate and delete pages."],
  ["/sign", "Sign", "i-sign", "Draw, upload or type your signature and place it on a page."],
  ["/stamp", "Numbers and watermark", "i-stamp", "Add page numbers or a text/logo watermark."],
  ["/pdf-to-images", "PDF to images", "i-image", "Save pages as JPG or PNG."],
  ["/pdf-to-text", "PDF to text", "i-text", "Copy the text out of a PDF."],
  ["/unlock", "Unlock PDF", "i-unlock", "Remove password protection when you know the password."],
  ["/metadata", "Metadata", "i-info", "See, edit or remove hidden document info."],
  ["/image-compress", "Image size", "i-compress", "Shrink a photo to a target size in KB."],
];
export const landing = ["/delete-pdf-pages", "/extract-pdf-pages", "/about"];
export const allPaths = ["/", ...core.map((t) => t[0]), ...more.map((t) => t[0]), ...landing];
