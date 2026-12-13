/** Descarga los avisos AEMET de las siete islas (RSS oficial) a data/aemet-avisos.json.
 *  AEMET no envía cabecera CORS, así que los trae el servidor del build, no el navegador.
 *  Si un feed falla se sigue con el resto; si fallan todos, se conserva el fichero anterior. */
import { readFile, writeFile } from 'node:fs/promises';

const ROOT = new URL('..', import.meta.url);
const DESTINO = 'data/aemet-avisos.json';
// Feed RSS agregado por isla (CAP_AFAP<código de isla>_RSS.xml, ver eltiempo/prediccion/avisos?p=<código>).
const ISLAS = [
  ['Gran Canaria', 6590],
  ['Lanzarote', 6591],
  ['Fuerteventura', 6592],
  ['La Palma', 6593],
  ['La Gomera', 6594],
  ['El Hierro', 6595],
  ['Tenerife', 6596],
];

function entidades(s) {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function campo(bloque, etiqueta) {
  const m = bloque.match(new RegExp(`<${etiqueta}>(?:<!\\[CDATA\\[([\\s\\S]*?)\\]\\]>|([^<]*))</${etiqueta}>`));
  return entidades((m?.[1] ?? m?.[2] ?? '').trim());
}

function nivelDe(titulo) {
  const t = titulo.toLowerCase();
  if (t.includes('nivel rojo')) return 'red';
  if (t.includes('nivel naranja')) return 'orange';
  if (t.includes('nivel amarillo')) return 'yellow';
  return ''; // Verde o sin nivel: no es un aviso.
}

async function avisosDeIsla(isla, codigo) {
  const url = `https://www.aemet.es/documentos_d/eltiempo/prediccion/avisos/rss/CAP_AFAP${codigo}_RSS.xml`;
  const respuesta = await fetch(url, {
    headers: { 'user-agent': 'verbenas-canarias-avisos' },
    signal: AbortSignal.timeout(20000),
  });
  if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
  const xml = await respuesta.text();
  const avisos = [];
  for (const bloque of xml.match(/<item>([\s\S]*?)<\/item>/g) || []) {
    const phenomenon = campo(bloque, 'title');
    const level = nivelDe(phenomenon);
    if (!phenomenon.startsWith('Aviso.') || !level) continue; // Fuera el ítem «Estado completo…» (tar.gz).
    avisos.push({ level, phenomenon, description: campo(bloque, 'description'), link: campo(bloque, 'link') });
  }
  return avisos;
}

const alerts = [];
let bien = 0;
for (const [isla, codigo] of ISLAS) {
  try {
    const avisos = await avisosDeIsla(isla, codigo);
    alerts.push(...avisos);
    bien += 1;
    console.log(`${isla}: ${avisos.length} aviso(s).`);
  } catch (error) {
    console.warn(`${isla}: no se pudo descargar (${error.message}). Se sigue con el resto.`);
  }
}

if (!bien) {
  console.warn('Ningún feed de AEMET respondió: se conserva el snapshot anterior sin tocar.');
  process.exit(0);
}

const salida = { actualizado: new Date().toISOString(), alerts };
await writeFile(new URL(DESTINO, ROOT), `${JSON.stringify(salida, null, 2)}\n`);
console.log(`Escritos ${alerts.length} avisos AEMET en ${DESTINO}.`);
