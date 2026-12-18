import type { APIRoute } from 'astro';

// Índice de sitemaps para poder enviarlo a Search Console si el sitemap
// principal queda cacheado con un error de lectura antiguo.
export const GET: APIRoute = ({ site }) => {
  const base = import.meta.env.BASE_URL;
  const origin = new URL(site).origin;
  const loc = new URL(`${base}sitemap.xml`, origin).href;
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap><loc>${loc}</loc></sitemap>
</sitemapindex>
`;

  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
