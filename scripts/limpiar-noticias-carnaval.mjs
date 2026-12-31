// Limpieza de /noticias-carnaval: borra las noticias de Carnaval al cerrar
// la temporada (15 de marzo, hora de Canarias) y deja vacío el respaldo local.
//
// Uso:
//   node scripts/limpiar-noticias-carnaval.mjs plan              (simulación)
//   node scripts/limpiar-noticias-carnaval.mjs ejecutar          (borra de verdad)
//   node scripts/limpiar-noticias-carnaval.mjs ejecutar --forzar (ignora la fecha)
//
// Por seguridad, `ejecutar` solo actúa entre el 15 y el 31 de marzo (hora de
// Canarias) salvo que se pase --forzar, para no borrar noticias de la próxima
// temporada si se lanza a mano fuera de fecha.
//
// Credenciales (por variables de entorno o secretos de GitHub Actions, nunca
// en el repo). Se usa el primer método disponible:
//   1. FIREBASE_API_KEY + FIREBASE_AUTH_EMAIL + FIREBASE_AUTH_PASSWORD
//      (las mismas credenciales del panel admin).
//   2. FIREBASE_SERVICE_ACCOUNT (JSON de cuenta de servicio).
import { appendFileSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { createSign } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RUTA = 'noticias-carnaval';
const RUTA_LOCAL = join(dirname(fileURLToPath(import.meta.url)), '..', 'data', 'noticias-carnaval.json');
const DB_POR_DEFECTO = 'https://verbenasdetenerife-b9f68-default-rtdb.europe-west1.firebasedatabase.app';
const args = process.argv.slice(2);
const modo = args[0] ?? 'plan';
const ejecutar = modo === 'ejecutar';
const forzar = args.includes('--forzar');
// En GitHub Actions el cron pasa PERMITIR_SIN_CREDENCIALES=1: si faltan los
// secretos se avisa en el resumen y el workflow termina en verde sin tocar la base.
const permitirSinCredenciales = process.env.PERMITIR_SIN_CREDENCIALES === '1';
if (modo !== 'plan' && modo !== 'ejecutar') {
  console.error('Uso: node scripts/limpiar-noticias-carnaval.mjs [plan|ejecutar] [--forzar]');
  process.exit(1);
}

function base64url(valor) {
  return Buffer.from(valor).toString('base64url');
}

function fechaCanarias() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Atlantic/Canary' });
}

function ventanaLimpieza() {
  const [, mes, dia] = fechaCanarias().split('-').map(Number);
  return mes === 3 && dia >= 15;
}

function avisar(texto, titulo) {
  console.warn(texto);
  if (process.env.GITHUB_ACTIONS === 'true') {
    console.log(`::warning title=${titulo}::${texto}`);
  }
  if (process.env.GITHUB_STEP_SUMMARY) {
    try {
      appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### ${titulo}\n\n${texto}\n`);
    } catch {
      // Si no se puede escribir el resumen, el aviso ya está en el log.
    }
  }
}

async function tokenServicio(cuenta) {
  const ahora = Math.floor(Date.now() / 1000);
  const cabecera = base64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const payload = base64url(JSON.stringify({
    iss: cuenta.client_email,
    scope: 'https://www.googleapis.com/auth/firebase.database',
    aud: 'https://oauth2.googleapis.com/token',
    iat: ahora,
    exp: ahora + 3600,
  }));
  const sinFirma = `${cabecera}.${payload}`;
  const firma = createSign('RSA-SHA256').update(sinFirma).sign(cuenta.private_key, 'base64url');
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${sinFirma}.${firma}`,
    }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) {
    throw new Error(`No se pudo obtener el token de Google (${r.status}): ${j.error_description || j.error || 'respuesta inválida'}`);
  }
  return j.access_token;
}

function hayCredenciales() {
  const apiKey = process.env.FIREBASE_API_KEY || '';
  const email = process.env.FIREBASE_AUTH_EMAIL || '';
  const password = process.env.FIREBASE_AUTH_PASSWORD || '';
  return Boolean((apiKey && email && password) || process.env.FIREBASE_SERVICE_ACCOUNT);
}

async function autenticar() {
  const apiKey = process.env.FIREBASE_API_KEY || '';
  const email = process.env.FIREBASE_AUTH_EMAIL || '';
  const password = process.env.FIREBASE_AUTH_PASSWORD || '';
  if (apiKey && email && password) {
    const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.idToken) {
      throw new Error(`Login Firebase rechazado (${r.status}): ${j?.error?.message || 'credenciales no válidas'}`);
    }
    return { parametro: 'auth', token: j.idToken };
  }

  const bruto = process.env.FIREBASE_SERVICE_ACCOUNT || '';
  if (bruto) {
    let cuenta;
    try {
      cuenta = JSON.parse(bruto);
    } catch {
      throw new Error('FIREBASE_SERVICE_ACCOUNT no es un JSON válido.');
    }
    if (!cuenta.client_email || !cuenta.private_key) {
      throw new Error('FIREBASE_SERVICE_ACCOUNT no contiene client_email y private_key.');
    }
    return { parametro: 'access_token', token: await tokenServicio(cuenta) };
  }

  throw new Error('Faltan credenciales: define FIREBASE_API_KEY, FIREBASE_AUTH_EMAIL y FIREBASE_AUTH_PASSWORD, o FIREBASE_SERVICE_ACCOUNT.');
}

async function vaciarRespaldoLocal() {
  const actual = await readFile(RUTA_LOCAL, 'utf8').catch(() => '');
  if (actual === '[]\n') return false;
  await writeFile(RUTA_LOCAL, '[]\n', 'utf8');
  console.log('Actualizado data/noticias-carnaval.json a [].');
  return true;
}

async function main() {
  if (!hayCredenciales()) {
    const motivos = 'Faltan credenciales: define FIREBASE_API_KEY, FIREBASE_AUTH_EMAIL y FIREBASE_AUTH_PASSWORD, o FIREBASE_SERVICE_ACCOUNT.';
    if (!permitirSinCredenciales) throw new Error(motivos);
    avisar(`Limpieza de noticias de Carnaval omitida: ${motivos} No se ha tocado la base.`, 'Limpieza de noticias de Carnaval omitida');
    return;
  }

  if (ejecutar && !forzar && !ventanaLimpieza()) {
    const hoy = fechaCanarias();
    avisar(
      `Limpieza de noticias de Carnaval omitida: hoy (${hoy}) no está entre el 15 y el 31 de marzo. No se ha tocado la base; usa --forzar para saltar esta comprobación.`,
      'Limpieza de noticias de Carnaval omitida',
    );
    return;
  }

  const databaseURL = (process.env.FIREBASE_DATABASE_URL || DB_POR_DEFECTO).replace(/\/$/, '');
  const { parametro, token } = await autenticar();
  const url = (ruta) => `${databaseURL}/${ruta}.json?${parametro}=${encodeURIComponent(token)}`;

  const respuesta = await fetch(url(RUTA));
  if (!respuesta.ok) throw new Error(`Firebase devolvió ${respuesta.status} al leer /${RUTA}`);
  const datos = (await respuesta.json()) || {};
  const entradas = datos && typeof datos === 'object' ? Object.entries(datos) : [];
  const aBorrar = entradas.map(([id]) => id);

  console.log(`${ejecutar ? 'Ejecutado' : 'PLAN'}: ${aBorrar.length} noticia(s) en /${RUTA} para borrar al cerrar la temporada.`);

  if (!ejecutar) {
    if (aBorrar.length) console.log(`Se borrarían: ${aBorrar.join(', ')}`);
    console.log('No se ha escrito nada. Para aplicar: node scripts/limpiar-noticias-carnaval.mjs ejecutar');
    return;
  }

  let borrados = 0;
  const errores = [];
  for (const id of aBorrar) {
    const r = await fetch(url(`${RUTA}/${encodeURIComponent(id)}`), { method: 'DELETE' });
    if (r.ok) {
      borrados += 1;
      console.log(`Borrado: ${id}`);
    } else {
      errores.push(`${id} (${r.status})`);
    }
  }
  console.log(`Borrados: ${borrados}. Errores: ${errores.length}.`);

  if (errores.length) {
    console.error(`No se pudieron borrar: ${errores.join(', ')}`);
    process.exitCode = 1;
    return;
  }
  await vaciarRespaldoLocal();
}

try {
  await main();
} catch (error) {
  console.error(`Limpieza de noticias de Carnaval: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
