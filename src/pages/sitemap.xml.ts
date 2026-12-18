import type { APIRoute } from 'astro';

// Páginas públicas del sitio (sin el panel de administración).
const paginas = [
  '',
  'carnaval/',
  'estadisticas/',
  'formaciones/',
  'metodo/',
  'privacidad/',
  'redes/',
  'terminos/',
];

export const GET: APIRoute = ({ site }) => {
  const base = import.meta.env.BASE_URL;
  const origin = new URL(site).origin;
  const urls = paginas
    .map((pagina) => `  <url><loc>${new URL(`${base}${pagina}`, origin).href}</loc></url>`)
    .join('\n');

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

  return new Response(body, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
