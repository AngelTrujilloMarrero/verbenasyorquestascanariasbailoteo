import type { APIRoute } from 'astro';

// Versión en texto plano del sitemap. GitHub Pages bloquea de forma
// intermitente la lectura de sitemaps XML por parte de Googlebot en *.github.io;
// este formato alternativo permite enviar la lista de URLs a Search Console.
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
    .map((pagina) => new URL(`${base}${pagina}`, origin).href)
    .join('\n');

  return new Response(`${urls}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
