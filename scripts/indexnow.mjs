// Avisa a IndexNow (Bing, Yandex, Seznam, Naver, Yep, Amazon, Internet Archive)
// de las URLs nuevas o modificadas. Google no participa en IndexNow.
//
// Uso:
//   npm run indexnow                 -> envía todas las URLs del sitemap publicado
//   npm run indexnow -- --url <URL>  -> envía solo una URL concreta (repetible)

const KEY = '80145ef53234d2aa186960e91de39a66';
const SITE = (process.env.SITE_URL || 'https://angeltrujillomarrero.github.io/verbenasyorquestascanariasbailoteo/').replace(/\/?$/, '/');
const KEY_FILE = new URL(`${KEY}.txt`, SITE).href;

const args = process.argv.slice(2);
const explicit = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--url' && args[i + 1]) explicit.push(args[++i]);
}

let urlList = explicit;
if (!urlList.length) {
  const res = await fetch(new URL('sitemap.xml', SITE), { headers: { 'Cache-Control': 'no-cache' } });
  if (!res.ok) throw new Error(`No se pudo leer el sitemap (${res.status})`);
  const xml = await res.text();
  urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}
if (!urlList.length) throw new Error('No hay URLs que enviar');

// Comprueba que el fichero de clave se sirve con el contenido correcto.
const keyRes = await fetch(KEY_FILE, { headers: { 'Cache-Control': 'no-cache' } });
const keyBody = await keyRes.text();
if (!keyRes.ok || keyBody.trim() !== KEY) {
  throw new Error(`El fichero de clave no está disponible o no coincide: ${KEY_FILE} (${keyRes.status})`);
}

const host = new URL(SITE).host;
for (const page of urlList) {
  const url = new URL(page, SITE).href;
  if (!url.startsWith(SITE)) throw new Error(`URL fuera del ámbito del sitio: ${url}`);
}

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host, key: KEY, keyLocation: KEY_FILE, urlList }),
});
const text = await res.text().catch(() => '');
console.log(`IndexNow ${res.status} ${res.statusText}: ${urlList.length} URL(s)`);
if (text) console.log(text);
if (!res.ok) process.exit(1);
