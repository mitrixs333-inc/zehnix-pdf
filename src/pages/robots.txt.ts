export const GET = () => {
  const on = import.meta.env.PUBLIC_INDEXABLE === "true", site = import.meta.env.PUBLIC_SITE_URL ?? "";
  const body = on ? `User-agent: *\nAllow: /\n${site ? `Sitemap: ${site}/sitemap.xml\n` : ""}` : "User-agent: *\nDisallow: /\n";
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
};
