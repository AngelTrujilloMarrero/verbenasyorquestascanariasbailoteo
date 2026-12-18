// Admin local de Verbenas de Tenerife: ver, añadir, editar, borrar y restaurar verbenas.
//
// Recorre la sincronización de AGENTS.md en este orden:
//   1) Firebase Realtime Database (/verbenas), con el usuario admin (signInWithPassword).
//   2) La copia local data/verbenas.json.
// La subida a GitHub NO es automática: se hace solo al pulsar «Subir a git» en la interfaz.
//
// Sin credenciales (admin/.env.local) el admin trabaja en solo lectura: la lista se lee
// de Firebase (lectura pública) y de la copia local, pero escribir devuelve un error claro.
// Uso: npm run admin   (http://127.0.0.1:8787)
import http from 'node:http';
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { slug, claveDe, prepararGuardado, limpiarVerbena, yaEstaEnPapelera } from '../public/admin/activity.js';
import { instantaneaDesdeRemotas } from '../scripts/lib/verbenas-sync.mjs';

const execFileP = promisify(execFile);
const ADMIN_DIR = dirname(fileURLToPath(import.meta.url));
const ROOT = join(ADMIN_DIR, '..');

// --- Configuración (.env.local si existe; nunca se commitea) ---
function cargarEnvLocal() {
  const ruta = join(ADMIN_DIR, '.env.local');
  if (!existsSync(ruta)) return;
  for (const linea of readFileSync(ruta, 'utf8').split('\n')) {
    const m = linea.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^"|"$/g, '');
  }
}
cargarEnvLocal();

const PUERTO = Number(process.env.ADMIN_PORT || 8787);
const DB_URL = (process.env.FIREBASE_DATABASE_URL || 'https://verbenasdetenerife-b9f68-default-rtdb.europe-west1.firebasedatabase.app').replace(/\/$/, '');
const RUTA_JSON = process.env.VERBENAS_JSON || join(ROOT, 'data', 'verbenas.json');
const RUTA_PAPELERA = process.env.ADMIN_PAPELERA || join(ADMIN_DIR, 'papelera.json');
const RUTA_SNAPSHOT = process.env.ADMIN_SNAPSHOT || join(ADMIN_DIR, 'estado-sincronizado.json');
const SIN_FIREBASE = process.env.ADMIN_SIN_FIREBASE === '1'; // solo para pruebas locales
const FIREBASE_API_KEY = process.env.FIREBASE_API_KEY || '';
const FIREBASE_EMAIL = process.env.FIREBASE_AUTH_EMAIL || '';
const FIREBASE_PASSWORD = process.env.FIREBASE_AUTH_PASSWORD || '';
const HAY_CREDENCIALES = Boolean(FIREBASE_API_KEY && FIREBASE_EMAIL && FIREBASE_PASSWORD);

// --- Utilidades de verbenas (misma clave determinista que en Firebase) ---
const mismaVerbena = (a, b) => a && b && a.fecha === b.fecha && slug(a.lugar) === slug(b.lugar) && slug(a.artista) === slug(b.artista);

async function leerJson(ruta, defecto) {
  try { return JSON.parse(await readFile(ruta, 'utf8')); } catch { return defecto; }
}
async function guardarJson(ruta, datos) {
  await mkdir(dirname(ruta), { recursive: true });
  await writeFile(ruta, JSON.stringify(datos, null, 2) + '\n', 'utf8');
}
const ordenarLocal = (lista) => lista.sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)) || String(a.hora || '').localeCompare(String(b.hora || '')) || String(a.lugar).localeCompare(String(b.lugar), 'es'));

// --- Firebase: auth con refresh y REST sobre /verbenas ---
let sesion = null; // {idToken, refreshToken, expira}
async function iniciarSesionFirebase() {
  const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${FIREBASE_API_KEY}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: FIREBASE_EMAIL, password: FIREBASE_PASSWORD, returnSecureToken: true }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Login Firebase rechazado (${r.status}): ${j?.error?.message || 'credenciales no válidas'}`);
  sesion = { idToken: j.idToken, refreshToken: j.refreshToken, expira: Date.now() + Number(j.expiresIn || 3600) * 1000 };
  return sesion.idToken;
}
async function tokenFirebase() {
  if (SIN_FIREBASE) return '';
  if (!HAY_CREDENCIALES) throw new Error('Faltan las credenciales en admin/.env.local (FIREBASE_API_KEY, FIREBASE_AUTH_EMAIL, FIREBASE_AUTH_PASSWORD). En solo lectura no se puede escribir.');
  if (!sesion || sesion.expira - 60000 <= Date.now()) {
    if (sesion?.refreshToken) {
      const r = await fetch(`https://securetoken.googleapis.com/v1/token?key=${FIREBASE_API_KEY}`, {
        method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(sesion.refreshToken)}`,
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok) sesion = { idToken: j.id_token, refreshToken: j.refresh_token, expira: Date.now() + Number(j.expires_in || 3600) * 1000 };
      else sesion = null;
    }
    if (!sesion) await iniciarSesionFirebase();
  }
  return sesion.idToken;
}
async function firebaseLeer(ruta, conAuth = false) {
  if (SIN_FIREBASE) return {};
  const token = conAuth ? await tokenFirebase() : '';
  const r = await fetch(`${DB_URL}/${ruta}.json${token ? `?auth=${token}` : ''}`);
  if (!r.ok) throw new Error(`Firebase devolvió ${r.status} al leer /${ruta}`);
  return (await r.json()) || {};
}
async function firebasePeticion(ruta, metodo, valor) {
  if (SIN_FIREBASE) return null;
  const token = await tokenFirebase();
  const r = await fetch(`${DB_URL}/${ruta}.json?auth=${token}`, {
    method: metodo,
    headers: valor === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: valor === undefined ? undefined : JSON.stringify(valor),
  });
  if (!r.ok) throw new Error(`Firebase rechazó ${metodo} en /${ruta} (${r.status})`);
  return r.status === 204 ? null : r.json();
}
async function firebasePush(ruta, valor) {
  if (SIN_FIREBASE) return `local-${Date.now()}`;
  const r = await firebasePeticion(ruta, 'POST', valor);
  return r?.name;
}
const firebaseLeerTodas = () => firebaseLeer('verbenas');
const firebaseEscribir = (clave, valor) => firebasePeticion(`verbenas/${encodeURIComponent(clave)}`, 'PUT', valor);
const firebaseBorrar = (clave) => firebasePeticion(`verbenas/${encodeURIComponent(clave)}`, 'DELETE');
const firebaseBorrarRuta = (ruta) => firebasePeticion(ruta, 'DELETE');

// --- Lista combinada (Firebase manda; la copia local rellena lo que falte) ---
async function listaCombinada() {
  const locales = await leerJson(RUTA_JSON, []);
  const remotas = await firebaseLeerTodas();
  const porTupla = new Map(locales.map((v) => [`${v.fecha}|${slug(v.lugar)}|${slug(v.artista)}`, v]));
  const salida = new Map();
  for (const [clave, valor] of Object.entries(remotas)) {
    const local = porTupla.get(`${valor.fecha}|${slug(valor.lugar)}|${slug(valor.artista)}`);
    salida.set(clave, { clave, ...valor, origen: local ? 'Firebase + JSON' : 'Firebase' });
    if (local) porTupla.delete(`${valor.fecha}|${slug(valor.lugar)}|${slug(valor.artista)}`);
  }
  for (const v of porTupla.values()) salida.set(claveDe(v), { clave: claveDe(v), ...v, origen: 'solo JSON' });
  return [...salida.values()].sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)) || String(a.lugar).localeCompare(String(b.lugar), 'es'));
}

// --- Operaciones (Firebase primero, luego JSON local) ---
async function upsertLocal(verbena) {
  const locales = await leerJson(RUTA_JSON, []);
  const sinDuplicado = locales.filter((v) => !mismaVerbena(v, verbena) && claveDe(v) !== claveDe(verbena));
  sinDuplicado.push(verbena);
  await guardarJson(RUTA_JSON, ordenarLocal(sinDuplicado));
}
async function quitarLocalDe(objetivo) {
  const sin = (await leerJson(RUTA_JSON, [])).filter((v) => !mismaVerbena(v, objetivo) && claveDe(v) !== objetivo.clave);
  await guardarJson(RUTA_JSON, ordenarLocal(sin));
  return sin;
}
async function anadirPapelera(entrada) {
  const papelera = await leerJson(RUTA_PAPELERA, []);
  const duplicada = papelera.some((p) =>
    (entrada.eventId && p.eventId === entrada.eventId)
    || (p.clave === entrada.clave && p.borradaEn === entrada.borradaEn));
  if (!duplicada) papelera.unshift(entrada);
  await guardarJson(RUTA_PAPELERA, papelera);
}

// La instantánea es la referencia que usa la reconciliación automática. Si el
// admin local la actualiza tras cada cambio, esos cambios no se confunden con
// escrituras directas de un agente.
async function actualizarSnapshot(now = new Date().toISOString()) {
  try {
    let remotas;
    if (SIN_FIREBASE) {
      const locales = await leerJson(RUTA_JSON, []);
      remotas = Object.fromEntries(locales.map((v) => [claveDe(v), v]));
    } else {
      remotas = await firebaseLeerTodas();
    }
    await guardarJson(RUTA_SNAPSHOT, instantaneaDesdeRemotas(remotas, now));
  } catch (error) {
    console.warn(`No se pudo actualizar la instantánea local: ${error.message || error}`);
  }
}

function camposLimpios(body) {
  const hoy = new Date().toISOString().slice(0, 10);
  const v = {
    fecha: String(body.fecha || '').trim(),
    hora: String(body.hora || '').trim(),
    lugar: String(body.lugar || '').trim(),
    municipio: String(body.municipio || '').trim(),
    artista: String(body.artista || '').trim(),
    fuente: String(body.fuente || '').trim(),
    fuente_url: String(body.fuente_url || '').trim(),
    formato: String(body.formato || '').trim(),
    fecha_detectada: String(body.fecha_detectada || hoy).trim(),
    estado: String(body.estado || 'activa').trim(),
    isla: String(body.isla || 'Tenerife').trim(),
  };
  if (!v.fecha || !v.lugar || !v.artista) throw new Error('Faltan fecha, lugar o artista.');
  return v;
}

// --- HTTP ---
const leerCuerpo = (req) => new Promise((resolve, reject) => {
  let data = '';
  req.on('data', (c) => { data += c; if (data.length > 1_000_000) req.destroy(); });
  req.on('end', () => { try { resolve(data ? JSON.parse(data) : {}); } catch (e) { reject(e); } });
});
const enviarJson = (res, codigo, datos) => { res.writeHead(codigo, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(datos)); };

const servidor = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  try {
    if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html')) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(await readFile(join(ADMIN_DIR, 'index.html'), 'utf8'));
    }
    if (req.method === 'GET' && url.pathname === '/app.js') {
      res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8' });
      return res.end(await readFile(join(ADMIN_DIR, 'app.js'), 'utf8'));
    }
    if (req.method === 'GET' && url.pathname === '/activity.js') {
      res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8' });
      return res.end(await readFile(join(ROOT, 'public', 'admin', 'activity.js'), 'utf8'));
    }

    if (url.pathname === '/api/verbenas' && req.method === 'GET') {
      const [verbenas, papelera] = await Promise.all([listaCombinada(), leerJson(RUTA_PAPELERA, [])]);
      return enviarJson(res, 200, { verbenas, papelera: papelera.length, firebaseAuth: SIN_FIREBASE ? false : HAY_CREDENCIALES, modoPrueba: SIN_FIREBASE });
    }
    if (url.pathname === '/api/papelera' && req.method === 'GET') {
      return enviarJson(res, 200, { papelera: await leerJson(RUTA_PAPELERA, []) });
    }

    if (url.pathname === '/api/verbenas' && req.method === 'POST') {
      const verbena = prepararGuardado(null, camposLimpios(await leerCuerpo(req)));
      const clave = claveDe(verbena);
      await firebaseEscribir(clave, verbena);       // 1) Firebase
      await upsertLocal(verbena);                    // 2) JSON local
      await actualizarSnapshot();
      return enviarJson(res, 201, { ok: true, clave });
    }

    const m = url.pathname.match(/^\/api\/verbenas\/(.+)$/);
    if (m && req.method === 'PUT') {
      const claveVieja = decodeURIComponent(m[1]);
      const lista = await listaCombinada();
      const previa = lista.find((v) => v.clave === claveVieja);
      if (!previa) throw new Error('No se encontró la verbena a editar.');
      const verbena = prepararGuardado(previa, camposLimpios(await leerCuerpo(req)));
      const claveNueva = claveDe(verbena);
      await firebaseEscribir(claveNueva, verbena);
      if (claveNueva !== claveVieja) await firebaseBorrar(claveVieja);
      await quitarLocalDe({ ...previa, clave: claveVieja });
      await upsertLocal(verbena);
      await actualizarSnapshot();
      return enviarJson(res, 200, { ok: true, clave: claveNueva });
    }
    if (m && req.method === 'DELETE') {
      const clave = decodeURIComponent(m[1]);
      const body = await leerCuerpo(req).catch(() => ({}));
      const lista = await listaCombinada();
      const objetivo = lista.find((v) => v.clave === clave);
      if (!objetivo) throw new Error('No se encontró la verbena a borrar.');
      const papeleraActual = await leerJson(RUTA_PAPELERA, []);
      const remotas = await firebaseLeer('eventDeletions', true).catch(() => ({}));
      const yaArchivada = Object.values(remotas || {}).some((r) => yaEstaEnPapelera(r, objetivo, clave))
        || papeleraActual.some((p) => p.clave === clave
          || yaEstaEnPapelera({ eventId: p.clave, eventData: p.verbena }, objetivo, clave));
      if (yaArchivada) {
        throw new Error('Esta verbena ya tiene una copia en la papelera. No se pueden duplicar eventos en la papelera.');
      }
      const motivo = String(body.motivo || '').trim();
      const borradaEn = new Date().toISOString();
      const registro = {
        eventId: clave,
        deletedAt: borradaEn,
        deletedBy: FIREBASE_EMAIL || 'admin-local',
        eventData: limpiarVerbena(objetivo),
        reason: motivo || null,
      };
      // Como en AdminDeBelingo: primero se archiva el borrado y después se
      // elimina el evento. La portada lee este registro para el movimiento.
      const eventId = await firebasePush('eventDeletions', registro);
      await firebaseBorrar(clave);                  // 1) Firebase
      await quitarLocalDe(objetivo);                // 2) JSON local
      await anadirPapelera({ clave, eventId, verbena: limpiarVerbena(objetivo), motivo, borradaEn });
      await actualizarSnapshot();
      return enviarJson(res, 200, { ok: true });
    }

    if (url.pathname === '/api/restaurar' && req.method === 'POST') {
      const body = await leerCuerpo(req);
      const papelera = await leerJson(RUTA_PAPELERA, []);
      const idx = papelera.findIndex((p) => p.clave === body.clave && p.borradaEn === body.borradaEn);
      if (idx < 0) throw new Error('Esa entrada ya no está en la papelera.');
      const entrada = papelera[idx];
      const { clave, verbena } = entrada;
      // Igual que el panel web: la restauración pasa por el formulario y se
      // republica con los datos revisados, marcada como reAgregado.
      const datos = body.datos || verbena;
      const limpia = prepararGuardado(verbena, camposLimpios(datos), { restaurar: true });
      const claveNueva = claveDe(limpia);
      await firebaseEscribir(claveNueva, limpia);
      // La restauración elimina la copia de la papelera pública; si queda
      // alguna equivalente, también, para no mostrar un borrado duplicado.
      const remotas = await firebaseLeer('eventDeletions', true).catch(() => ({}));
      for (const [id, r] of Object.entries(remotas || {})) {
        if (id === entrada.eventId || id === body.eventId || r?.eventId === clave || r?.eventId === claveNueva
          || yaEstaEnPapelera(r, limpia, claveNueva)) {
          await firebaseBorrarRuta(`eventDeletions/${id}`);
        }
      }
      await upsertLocal(limpia);
      papelera.splice(idx, 1);
      await guardarJson(RUTA_PAPELERA, papelera);
      await actualizarSnapshot();
      return enviarJson(res, 200, { ok: true, clave: claveNueva });
    }

    if (url.pathname === '/api/papelera/eliminar' && req.method === 'POST') {
      const body = await leerCuerpo(req);
      const papelera = await leerJson(RUTA_PAPELERA, []);
      const idx = papelera.findIndex((p) => (body.eventId && p.eventId === body.eventId)
        || (p.clave === body.clave && p.borradaEn === body.borradaEn));
      if (idx < 0) throw new Error('Esa entrada ya no está en la papelera.');
      const entrada = papelera[idx];
      const remotas = await firebaseLeer('eventDeletions', true).catch(() => ({}));
      for (const [id, r] of Object.entries(remotas || {})) {
        if (id === entrada.eventId || id === body.eventId
          || yaEstaEnPapelera(r, entrada.verbena, entrada.clave)) {
          await firebaseBorrarRuta(`eventDeletions/${id}`);
        }
      }
      papelera.splice(idx, 1);
      await guardarJson(RUTA_PAPELERA, papelera);
      return enviarJson(res, 200, { ok: true });
    }

    if (url.pathname === '/api/subir' && req.method === 'POST') {
      if (SIN_FIREBASE) throw new Error('Subir a git está desactivado en modo prueba (ADMIN_SIN_FIREBASE=1).');
      const body = await leerCuerpo(req).catch(() => ({}));
      const mensaje = String(body.mensaje || 'Admin: actualizar verbenas').trim();
      await execFileP('git', ['add', 'data/verbenas.json'], { cwd: ROOT });
      const { stdout } = await execFileP('git', ['status', '--porcelain', '--', 'data/verbenas.json'], { cwd: ROOT });
      if (!stdout.trim()) return enviarJson(res, 200, { ok: true, sinCambios: true });
      await execFileP('git', ['commit', '-m', mensaje], { cwd: ROOT });
      await execFileP('git', ['push', 'origin', 'main'], { cwd: ROOT });
      return enviarJson(res, 200, { ok: true });
    }

    enviarJson(res, 404, { error: 'Ruta no encontrada.' });
  } catch (e) {
    enviarJson(res, 400, { error: String(e.message || e) });
  }
});

servidor.listen(PUERTO, '127.0.0.1', () => {
  console.log(`Admin de verbenas en http://127.0.0.1:${PUERTO}`);
  console.log(SIN_FIREBASE ? 'Modo prueba: sin Firebase (solo JSON local).' : HAY_CREDENCIALES ? 'Firebase: credenciales cargadas de admin/.env.local' : 'Firebase: SOLO LECTURA (sin credenciales en admin/.env.local)');
});
