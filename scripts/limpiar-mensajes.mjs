// Limpieza de /mensajes-recibidos: borra los mensajes con más de 40 días.
//
// Uso:
//   node scripts/limpiar-mensajes.mjs plan       (simulación, por defecto)
//   node scripts/limpiar-mensajes.mjs ejecutar   (borra de verdad)
//
// Credenciales (por variables de entorno o secretos de GitHub Actions, nunca
// en el repo). Se usa el primer método disponible:
//   1. FIREBASE_API_KEY + FIREBASE_AUTH_EMAIL + FIREBASE_AUTH_PASSWORD
//      (las mismas credenciales del panel admin).
//   2. FIREBASE_SERVICE_ACCOUNT (JSON de cuenta de servicio).
// La fecha de cada mensaje es el campo `fecha` (YYYY-MM-DD).
import { appendFileSync } from 'node:fs';
import { createSign } from 'node:crypto';

const DIAS_RETENCION = 40;
const RUTA = 'mensajes-recibidos';
const DB_POR_DEFECTO = 'https://verbenasdetenerife-b9f68-default-rtdb.europe-west1.firebasedatabase.app';
const modo = process.argv[2] ?? 'plan';
const ejecutar = modo === 'ejecutar';
// En GitHub Actions el cron pasa PERMITIR_SIN_CREDENCIALES=1: si faltan los
// secretos se avisa en el resumen y el workflow termina en verde sin tocar la base.
const permitirSinCredenciales = process.env.PERMITIR_SIN_CREDENCIALES === '1';
if (modo !== 'plan' && modo !== 'ejecutar') {
  console.error('Uso: node scripts/limpiar-mensajes.mjs [plan|ejecutar]');
  process.exit(1);
}

function base64url(valor) {
  return Buffer.from(valor).toString('base64url');
}

function fechaValida(texto) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(texto || ''))) return false;
  const d = new Date(`${texto}T12:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === texto;
}

function fechaCanarias(desplazamientoDias = 0) {
  const d = new Date(Date.now() + desplazamientoDias * 86400000);
  return d.toLocaleDateString('en-CA', { timeZone: 'Atlantic/Canary' });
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

async function main() {
  if (!hayCredenciales()) {
    const motivos = 'Faltan credenciales: define FIREBASE_API_KEY, FIREBASE_AUTH_EMAIL y FIREBASE_AUTH_PASSWORD, o FIREBASE_SERVICE_ACCOUNT.';
    if (!permitirSinCredenciales) throw new Error(motivos);
    const aviso = `Limpieza de mensajes omitida: ${motivos} No se ha tocado la base.`;
    console.warn(aviso);
    if (process.env.GITHUB_ACTIONS === 'true') {
      console.log(`::warning title=Limpieza de mensajes omitida::${aviso}`);
    }
    if (process.env.GITHUB_STEP_SUMMARY) {
      try {
        appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### Limpieza de mensajes omitida\n\n${aviso}\n`);
      } catch {
        // Si no se puede escribir el resumen, el aviso ya está en el log.
      }
    }
    return;
  }

  const databaseURL = (process.env.FIREBASE_DATABASE_URL || DB_POR_DEFECTO).replace(/\/$/, '');
  const { parametro, token } = await autenticar();
  const url = (ruta) => `${databaseURL}/${ruta}.json?${parametro}=${encodeURIComponent(token)}`;

  const respuesta = await fetch(url(RUTA));
  if (!respuesta.ok) throw new Error(`Firebase devolvió ${respuesta.status} al leer /${RUTA}`);
  const datos = (await respuesta.json()) || {};
  const corte = fechaCanarias(-DIAS_RETENCION);
  const entradas = datos && typeof datos === 'object' ? Object.entries(datos) : [];

  const aBorrar = [];
  let sinFecha = 0;
  for (const [id, valor] of entradas) {
    const fecha = valor && typeof valor === 'object' ? valor.fecha : null;
    if (!fechaValida(fecha)) {
      sinFecha += 1;
      continue;
    }
    if (fecha < corte) aBorrar.push(id);
  }

  console.log(`${ejecutar ? 'Ejecutado' : 'PLAN'}: ${entradas.length} mensaje(s) revisado(s), ` +
    `${aBorrar.length} con más de ${DIAS_RETENCION} días (fecha anterior a ${corte})` +
    `${sinFecha ? `, ${sinFecha} sin fecha válida (se conservan)` : ''}.`);

  if (!ejecutar) {
    if (aBorrar.length) console.log(`Se borrarían: ${aBorrar.join(', ')}`);
    console.log('No se ha escrito nada. Para aplicar: node scripts/limpiar-mensajes.mjs ejecutar');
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
  }
}

try {
  await main();
} catch (error) {
  console.error(`Limpieza de mensajes: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
