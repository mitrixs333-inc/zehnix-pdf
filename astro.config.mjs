import { defineConfig } from "astro/config";
export default defineConfig({
  output: "static",
  trailingSlash: "never",
  build: { format: "file" }, // /split serves split.html directly, no redirect to /split/
  vite: { build: { assetsInlineLimit: 0 } }, // keep every script external so the strict CSP never blocks it
});
