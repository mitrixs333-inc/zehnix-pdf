import { allPaths } from "../data/tools";
export const GET = () => {
  const site = import.meta.env.PUBLIC_SITE_URL ?? "";
  const urls = allPaths.map((p) => `<url><loc>${site}${p === "/" ? "/" : p}</loc></url>`).join("");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, { headers: { "content-type": "application/xml; charset=utf-8" } });
};
