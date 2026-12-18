import type { APIRoute } from 'astro';

// robots.txt se genera con la URL real del sitio (GitHub Pages o Firebase Hosting).
export const GET: APIRoute = ({ site }) => {
  const base = import.meta.env.BASE_URL;
  const sitemap = new URL('sitemap-index.xml', site).href;
  const body = `User-agent: *
Allow: /
Disallow: ${base}admin/

Sitemap: ${sitemap}
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
