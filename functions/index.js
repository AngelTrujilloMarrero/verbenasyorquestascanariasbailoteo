// Admin de verbenas: Cloud Function HTTPS protegida con Firebase Auth.
// Escribe siempre en Firebase Realtime Database (/verbenas) con el service account
// de las Functions. La web lee por REST sin autenticar, como hasta ahora.
//
// El panel se sirve en /admin desde el hosting; esta función solo atiende /api/*.
// Cada petición lleva el ID token del usuario en la cabecera Authorization: Bearer.
import { onRequest } from 'firebase-functions/v2/https';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getDatabase } from 'firebase-admin/database';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

if (!getApps().length) initializeApp();
const auth = getAuth();
const db = getDatabase();
const DB = db.ref('verbenas');
const PANEL = join(dirname(fileURLToPath(import.meta.url)), 'panel');

const slug = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const claveDe = (v) => [v?.fecha, slug(v?.lugar), slug(v?.artista)].filter(Boolean).join('-');
const misma = (a, b) => a && b && a.fecha === b.fecha && slug(a.lugar) === slug(b.lugar) && slug(a.artista) === slug(b.artista);
const json = (res, code, data) => res.status(code).type('application/json').send(JSON.stringify(data));

// Verifica el ID token y que el usuario esté autorizado por email (lista en
// ADMIN_EMAILS, separada por comas; si no se define,任一 usuario válido entra).
async function autorizar(req, res) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : '';
  if (!token) { json(res, 401, { error: 'Falta el token de acceso. Inicia sesión.' }); return null; }
  try {
    const decoded = await auth.verifyIdToken(token);
    const permitidos = (process.env.ADMIN_EMAILS || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
    if (permitidos.length && !permitidos.includes(String(decoded.email || '').toLowerCase())) {
      json(res, 403, { error: 'Este usuario no tiene permiso de administrador.' }); return null;
    }
    return decoded;
  } catch {
    json(res, 401, { error: 'Sesión caducada o no válida. Vuelve a iniciar sesión.' });
    return null;
  }
}
function campos(body) {
  const hoy = new Date().toISOString().slice(0, 10);
  const v = {
    fecha: String(body.fecha || '').trim(), hora: String(body.hora || '').trim(),
    lugar: String(body.lugar || '').trim(), municipio: String(body.municipio || '').trim(),
    artista: String(body.artista || '').trim(), fuente: String(body.fuente || '').trim(),
    fuente_url: String(body.fuente_url || '').trim(), formato: String(body.formato || '').trim(),
    fecha_detectada: String(body.fecha_detectada || hoy).trim(), estado: String(body.estado || 'activa').trim(),
    isla: String(body.isla || 'Tenerife').trim(),
  };
  if (!v.fecha || !v.lugar || !v.artista) throw new Error('Faltan fecha, lugar o artista.');
  return v;
}

// Lee la copia local que se sube con el código (data/verbenas.json -> panel/verbenas.json)
// y la mezcla con Firebase, que manda cuando la tupla coincide.
let cacheLocal = null;
async function copiaLocal() {
  if (cacheLocal === null) {
    try { cacheLocal = JSON.parse(await readFile(join(PANEL, 'verbenas.json'), 'utf8')); }
    catch { cacheLocal = []; }
  }
  return cacheLocal;
}

export const admin = onRequest({ region: 'europe-west1', cors: true }, async (req, res) => {
  try {
    const url = new URL(req.url, 'https://localhost');
    if (req.method === 'GET' && url.pathname === '/admin') {
      res.type('html').send(await readFile(join(PANEL, 'index.html'), 'utf8'));
      return;
    }
    if (req.method === 'GET' && url.pathname === '/admin/app.js') {
      res.type('text/javascript').send(await readFile(join(PANEL, 'app.js'), 'utf8'));
      return;
    }
    if (!(await autorizar(req, res))) return;

    const snap = await DB.once('value');
    const remoto = snap.val() || {};

    if (url.pathname === '/api/verbenas' && req.method === 'GET') {
      const locales = await copiaLocal();
      const porTupla = new Map(locales.map((v) => [`${v.fecha}|${slug(v.lugar)}|${slug(v.artista)}`, v]));
      const salida = new Map();
      for (const [clave, v] of Object.entries(remoto)) {
        const k = `${v.fecha}|${slug(v.lugar)}|${slug(v.artista)}`;
        salida.set(clave, { clave, ...v, origen: porTupla.has(k) ? 'Firebase + JSON' : 'Firebase' });
        porTupla.delete(k);
      }
      for (const v of porTupla.values()) salida.set(claveDe(v), { clave: claveDe(v), ...v, origen: 'solo JSON' });
      return json(res, 200, { verbenas: [...salida.values()], papelera: 0 });
    }
    if (url.pathname === '/api/verbenas' && req.method === 'POST') {
      const v = campos(req.body || {});
      await DB.child(claveDe(v)).set(v);
      return json(res, 201, { ok: true, clave: claveDe(v) });
    }
    const m = url.pathname.match(/^\/api\/verbenas\/(.+)$/);
    if (m && req.method === 'PUT') {
      const clave = decodeURIComponent(m[1]);
      if (!(await DB.child(clave).once('value')).exists()) throw new Error('No se encontró la verbena a editar.');
      const v = campos(req.body || {});
      const destino = claveDe(v);
      const updates = { [destino]: v };
      if (destino !== clave) updates[clave] = null;
      await db.ref().update(updates);
      return json(res, 200, { ok: true, clave: destino });
    }
    if (m && req.method === 'DELETE') {
      const clave = decodeURIComponent(m[1]);
      if (!(await DB.child(clave).once('value')).exists()) throw new Error('No se encontró la verbena a borrar.');
      await DB.child(clave).remove();
      return json(res, 200, { ok: true });
    }
    return json(res, 404, { error: 'Ruta no encontrada.' });
  } catch (e) {
    return json(res, 400, { error: String(e.message || e) });
  }
});
