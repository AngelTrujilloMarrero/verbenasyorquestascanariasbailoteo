/** Busca la última LTS de Node.js y actualiza .nvmrc, engines y documentación. */
import { readFile, writeFile } from 'node:fs/promises';

const ROOT = new URL('..', import.meta.url);
const RELEASES_URL = 'https://nodejs.org/dist/index.json';

function leer(relativo) {
  return readFile(new URL(relativo, ROOT), 'utf8');
}

function escribir(relativo, contenido) {
  return writeFile(new URL(relativo, ROOT), contenido);
}

async function ultimaLts() {
  const respuesta = await fetch(RELEASES_URL, {
    headers: { 'user-agent': 'verbenas-node-updater' },
  });
  if (!respuesta.ok) {
    throw new Error(`No se pudo consultar ${RELEASES_URL}: HTTP ${respuesta.status}`);
  }
  const lanzamientos = await respuesta.json();
  const lts = lanzamientos.find((lanzamiento) => lanzamiento.lts);
  if (!lts?.version) {
    throw new Error('La respuesta de Node.js no contiene ninguna versión LTS.');
  }
  return lts.version.replace(/^v/, '');
}

const version = await ultimaLts();
const major = version.split('.')[0];
const actual = (await leer('.nvmrc')).trim();

if (actual.split('.')[0] === major) {
  console.log(`Node.js ya está en la última LTS (${version}).`);
  process.exit(0);
}

await escribir('.nvmrc', `${major}\n`);

const packageJson = JSON.parse(await leer('package.json'));
packageJson.engines = { ...packageJson.engines, node: `>=${major}.0.0` };
await escribir('package.json', `${JSON.stringify(packageJson, null, 2)}\n`);

const packageLock = JSON.parse(await leer('package-lock.json'));
if (packageLock.packages?.['']) {
  packageLock.packages[''].engines = {
    ...packageLock.packages[''].engines,
    node: `>=${major}.0.0`,
  };
  await escribir('package-lock.json', `${JSON.stringify(packageLock, null, 2)}\n`);
}

for (const archivo of ['README.md', 'AGENTS.md']) {
  const texto = await leer(archivo);
  const actualizado = texto
    .replace(/Node >= \d+(?:\.\d+)*/g, `Node >= ${major}.0.0`)
    .replace(/\(Node \d+\)/g, `(Node ${major})`);
  await escribir(archivo, actualizado);
}

console.log(`Node.js actualizado de ${actual} a ${major} (${version}).`);
