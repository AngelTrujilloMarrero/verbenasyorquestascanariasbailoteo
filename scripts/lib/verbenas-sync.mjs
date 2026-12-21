// Escritura común de verbenas con actividad para «Últimos movimientos».
//
// Reglas:
// - Las altas nuevas guardan fecha_detectada con hora ISO y FechaAgregado;
//   no reciben FechaEditado hasta que se editen.
// - Las ediciones reciben FechaEditado; si la verbena ya tenía FechaAgregado,
//   se conserva. No se rellenan fechas hacia atrás en registros antiguos.
// - Los borrados se archivan en /eventDeletions antes de eliminar el evento.
// - Primero se escribe Firebase y después data/verbenas.json y la papelera.
//
// Los barridos pueden usar sincronizar() o scripts/sync-verbenas.mjs.
// reconciliar() compara Firebase con una instantánea local para detectar
// escrituras directas de agentes (incluidas bajas sin eventDeletions).
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import {
  claveDe,
  limpiarVerbena,
  detectarCambios,
  yaEstaEnPapelera,
} from '../../public/admin/activity.js';

export const CAMPOS_DATOS = [
  'fecha', 'hora', 'lugar', 'municipio', 'artista', 'fuente',
  'fuente_url', 'formato', 'fecha_detectada', 'estado', 'isla',
];
export const CAMPOS_ACTIVIDAD = [
  'FechaAgregado', 'FechaEditado', 'cambios', 'reAgregado', 'motivoEliminacion',
];
const MOTIVO_DIRECTO = 'Borrado directo detectado por reconciliación';
const texto = (v) => String(v ?? '').trim();

export async function leerJson(ruta, defecto) {
  try { return JSON.parse(await readFile(ruta, 'utf8')); } catch { return defecto; }
}
export async function guardarJson(ruta, datos) {
  await mkdir(dirname(ruta), { recursive: true });
  await writeFile(ruta, `${JSON.stringify(datos, null, 2)}\n`, 'utf8');
}

// Misma lectura de admin/.env.local que el panel local. process.env manda.
export function cargarEnvLocal(ruta) {
  if (!existsSync(ruta)) return;
  for (const linea of readFileSync(ruta, 'utf8').split('\n')) {
    const m = linea.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^"|"$/g, '');
  }
}

// Cliente REST mínimo, con el mismo login que admin/server.mjs.
export function crearFirebase(opciones = {}) {
  const sinFirebase = opciones.sinFirebase ?? process.env.ADMIN_SIN_FIREBASE === '1';
  const dbUrl = (opciones.dbUrl || process.env.FIREBASE_DATABASE_URL
    || 'https://verbenasdetenerife-b9f68-default-rtdb.europe-west1.firebasedatabase.app').replace(/\/$/, '');
  const apiKey = opciones.apiKey ?? process.env.FIREBASE_API_KEY ?? '';
  const email = opciones.email ?? process.env.FIREBASE_AUTH_EMAIL ?? '';
  const password = opciones.password ?? process.env.FIREBASE_AUTH_PASSWORD ?? '';
  const hayCredenciales = Boolean(apiKey && email && password);
  let sesion = null;

  async function token() {
    if (sinFirebase) return '';
    if (!hayCredenciales) throw new Error('Faltan FIREBASE_API_KEY, FIREBASE_AUTH_EMAIL y FIREBASE_AUTH_PASSWORD (admin/.env.local).');
    if (!sesion || sesion.expira - 60000 <= Date.now()) {
      if (sesion?.refreshToken) {
        const r = await fetch(`https://securetoken.googleapis.com/v1/token?key=${apiKey}`, {
          method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(sesion.refreshToken)}`,
        });
        const j = await r.json().catch(() => ({}));
        sesion = r.ok ? { idToken: j.id_token, refreshToken: j.refresh_token, expira: Date.now() + Number(j.expires_in || 3600) * 1000 } : null;
      }
      if (!sesion) {
        const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, returnSecureToken: true }),
        });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(`Login Firebase rechazado (${r.status}): ${j?.error?.message || 'credenciales no válidas'}`);
        sesion = { idToken: j.idToken, refreshToken: j.refreshToken, expira: Date.now() + Number(j.expiresIn || 3600) * 1000 };
      }
    }
    return sesion.idToken;
  }

  async function leer(ruta, conAuth = false) {
    if (sinFirebase) return {};
    const auth = conAuth ? await token() : '';
    const r = await fetch(`${dbUrl}/${ruta}.json${auth ? `?auth=${auth}` : ''}`);
    if (!r.ok) throw new Error(`Firebase devolvió ${r.status} al leer /${ruta}`);
    return (await r.json()) || {};
  }
  async function peticion(ruta, metodo, valor) {
    if (sinFirebase) return null;
    const auth = await token();
    const r = await fetch(`${dbUrl}/${ruta}.json?auth=${auth}`, {
      method: metodo,
      headers: valor === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: valor === undefined ? undefined : JSON.stringify(valor),
    });
    if (!r.ok) throw new Error(`Firebase rechazó ${metodo} en /${ruta} (${r.status})`);
    return r.status === 204 ? null : r.json();
  }
  return {
    sinFirebase,
    hayCredenciales,
    email,
    leer,
    escribir: (clave, valor) => peticion(`verbenas/${encodeURIComponent(clave)}`, 'PUT', valor),
    borrar: (clave) => peticion(`verbenas/${encodeURIComponent(clave)}`, 'DELETE'),
    escribirRuta: (ruta, valor) => peticion(ruta, 'PUT', valor),
    borrarRuta: (ruta) => peticion(ruta, 'DELETE'),
    async push(ruta, valor) {
      if (sinFirebase) return `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      return (await peticion(ruta, 'POST', valor))?.name;
    },
  };
}

// --- Normalización de entradas de barridos -------------------------------
// `presentes` distingue un campo omitido (no se toca en modo parcial) de uno
// enviado vacío (se borra).
export function normalizarVerbena(v, opciones = {}) {
  const {
    clave, origen, id, eventId, deletedAt, deletedBy, reason, eventData, url,
    ...resto
  } = v || {};
  const presentes = new Set(Object.keys(resto));
  if (url && !resto.fuente_url) presentes.add('fuente_url');
  const salida = { ...resto };
  for (const campo of CAMPOS_DATOS) salida[campo] = texto(resto[campo]);
  if (!salida.fuente_url && url) salida.fuente_url = texto(url);
  if (opciones.hoy && !salida.fecha_detectada) {
    salida.fecha_detectada = opciones.hoy;
    presentes.add('fecha_detectada');
  }
  return { datos: salida, presentes };
}

export function normalizarEntrada(entrada, opciones = {}) {
  let lista;
  if (Array.isArray(entrada)) lista = entrada.map((v) => [v?.clave || v?.id || v?.eventId || '', v]);
  else if (Array.isArray(entrada?.verbenas)) lista = entrada.verbenas.map((v) => [v?.clave || v?.id || v?.eventId || '', v]);
  else if (entrada?.verbenas && typeof entrada.verbenas === 'object') lista = Object.entries(entrada.verbenas);
  else if (entrada && typeof entrada === 'object' && (entrada.fecha || entrada.artista)) lista = [['', entrada]];
  else throw new Error('La entrada debe ser un array o un objeto con { verbenas: [...] }.');

  const vistos = new Set();
  return lista.map(([claveOrigen, valor]) => {
    if (!valor || typeof valor !== 'object') throw new Error('Cada verbena debe ser un objeto.');
    const { datos, presentes } = normalizarVerbena(valor, opciones);
    if (!datos.fecha || !datos.lugar || !datos.artista) {
      throw new Error('Cada verbena necesita fecha, lugar y artista.');
    }
    if (opciones.modo === 'reemplazo') {
      for (const campo of CAMPOS_DATOS) presentes.add(campo);
    }
    const clave = claveDe(datos);
    if (vistos.has(clave)) throw new Error(`La entrada contiene dos verbenas con la misma clave: ${clave}`);
    vistos.add(clave);
    return {
      clave,
      claveOrigen: String(valor?.clave || valor?.id || valor?.eventId || claveOrigen || ''),
      datos,
      presentes,
    };
  });
}

// --- Estado local/remoto --------------------------------------------------
function registroDe(datos, firebaseKey = null) {
  const limpio = limpiarVerbena(datos);
  return { clave: claveDe(limpio), firebaseKey, datos: limpio };
}
function registrosRemotos(remotas) {
  const salida = new Map();
  for (const [firebaseKey, valor] of Object.entries(remotas || {})) {
    if (!valor) continue;
    const reg = registroDe(valor, firebaseKey);
    if (!reg.clave) continue;
    if (salida.has(reg.clave)) throw new Error(`Firebase contiene dos verbenas con la clave ${reg.clave}.`);
    salida.set(reg.clave, reg);
  }
  return salida;
}
function registrosLocales(locales) {
  const salida = new Map();
  for (const valor of Array.isArray(locales) ? locales : []) {
    if (!valor) continue;
    const reg = registroDe(valor);
    if (!reg.clave) continue;
    const previo = salida.get(reg.clave);
    if (previo) reg.datos = fusionarMetadatos(previo.datos, reg.datos);
    salida.set(reg.clave, reg);
  }
  return salida;
}
function restaurarActividad(previo, actual) {
  const salida = { ...actual };
  for (const campo of CAMPOS_ACTIVIDAD) {
    if ((salida[campo] === undefined || salida[campo] === '') && previo?.[campo] !== undefined) {
      salida[campo] = previo[campo];
    }
  }
  if (!salida.fecha_detectada && previo?.fecha_detectada) salida.fecha_detectada = previo.fecha_detectada;
  return salida;
}
function fusionarMetadatos(previo, actual) {
  const salida = { ...previo, ...actual };
  return restaurarActividad(previo, salida);
}

// Firebase manda. El JSON local solo repone actividad que una escritura
// directa haya podido quitar; nunca resucita registros que ya no están.
export function combinarEstado(remotas, locales) {
  const remoto = registrosRemotos(remotas);
  const local = registrosLocales(locales);
  for (const reg of remoto.values()) {
    const copia = local.get(reg.clave);
    if (copia) reg.datos = fusionarMetadatos(copia.datos, reg.datos);
  }
  return remoto;
}

// --- Plan de altas, ediciones y bajas ------------------------------------
function buscarAnterior(entrada, actuales, usados) {
  if (entrada.claveOrigen) {
    for (const reg of actuales.values()) {
      if (!usados.has(reg.clave)
        && (reg.firebaseKey === entrada.claveOrigen || reg.clave === entrada.claveOrigen)) return reg;
    }
  }
  const exacta = [...actuales.values()].find((reg) => reg.clave === entrada.clave && !usados.has(reg.clave));
  return exacta || null;
}
function valorComparable(valor) {
  if (Array.isArray(valor)) return valor.map(valorComparable);
  if (valor && typeof valor === 'object') {
    return Object.fromEntries(Object.keys(valor).sort().map((k) => [k, valorComparable(valor[k])]));
  }
  return valor;
}
const estable = (valor) => JSON.stringify(valorComparable(valor));
function hayDiferenciasDatos(a, b) {
  const claves = new Set([...Object.keys(a || {}), ...Object.keys(b || {})]);
  for (const clave of claves) {
    if (CAMPOS_ACTIVIDAD.includes(clave)) continue;
    if (estable(a?.[clave]) !== estable(b?.[clave])) return true;
  }
  return false;
}
function cambiosDeDatos(previo, nuevo) {
  const cambios = detectarCambios(previo, nuevo);
  if (!cambios.length && hayDiferenciasDatos(previo, nuevo)) cambios.push('otros');
  return cambios;
}
function datosDeEdicion(previo, entrada, now) {
  const base = { ...previo.datos };
  for (const campo of CAMPOS_DATOS) {
    if (entrada.presentes.has(campo)) base[campo] = entrada.datos[campo];
  }
  for (const [campo, valor] of Object.entries(entrada.datos)) {
    if (!CAMPOS_DATOS.includes(campo) && !CAMPOS_ACTIVIDAD.includes(campo)) base[campo] = valor;
  }
  base.fecha_detectada = entrada.presentes.has('fecha_detectada')
    ? entrada.datos.fecha_detectada
    : (previo.datos.fecha_detectada || '');
  base.estado = entrada.presentes.has('estado') ? entrada.datos.estado : (previo.datos.estado || 'activa');
  base.isla = entrada.presentes.has('isla') ? entrada.datos.isla : (previo.datos.isla || 'Tenerife');
  for (const campo of CAMPOS_ACTIVIDAD) delete base[campo];

  const cambios = cambiosDeDatos(previo.datos, base);
  if (!cambios.length) return { datos: previo.datos, cambios, cambiado: false };
  return {
    datos: {
      ...base,
      ...(previo.datos.FechaAgregado ? { FechaAgregado: previo.datos.FechaAgregado } : {}),
      FechaEditado: now,
      cambios,
    },
    cambios,
    cambiado: true,
  };
}
function datosDeAlta(entrada, now) {
  const datos = { ...entrada.datos };
  for (const campo of CAMPOS_ACTIVIDAD) delete datos[campo];
  datos.fecha_detectada = datos.fecha_detectada || now;
  datos.estado = datos.estado || 'activa';
  datos.isla = datos.isla || 'Tenerife';
  return { ...datos, FechaAgregado: now };
}

// modo='parcial' solo procesa la entrada; modo='reemplazo' archiva lo que
// falte en ella. Para cambiar fecha/lugar/artista hay que incluir la `clave`
// anterior en la entrada; así la edición no se confunde con baja + alta.
export function construirPlan({ actuales, entrada, modo = 'parcial', now = new Date().toISOString() }) {
  if (!['parcial', 'reemplazo'].includes(modo)) throw new Error(`Modo desconocido: ${modo}`);
  const usados = new Set();
  const finales = [];
  const bajas = [];
  const resumen = { altas: 0, ediciones: 0, sinCambios: 0, bajas: 0 };

  for (const item of entrada) {
    const previo = buscarAnterior(item, actuales, usados);
    if (previo) usados.add(previo.clave);
    if (!previo) {
      const datos = datosDeAlta(item, now);
      finales.push({
        ...item, firebaseKey: null, destino: item.clave, datos,
        accion: 'alta', previo: null, escribir: true, borrarAnterior: false,
      });
      resumen.altas++;
      continue;
    }

    const { datos, cambios, cambiado } = datosDeEdicion(previo, item, now);
    const claveCambio = previo.clave !== item.clave;
    const destino = claveCambio ? item.clave : (previo.firebaseKey || item.clave);
    const borrarAnterior = Boolean(previo.firebaseKey && previo.firebaseKey !== destino);
    if (cambiado) {
      finales.push({
        ...item, firebaseKey: previo.firebaseKey, destino, datos, cambios,
        accion: 'edicion', previo, escribir: true, borrarAnterior,
      });
      resumen.ediciones++;
    } else {
      finales.push({
        ...item, firebaseKey: previo.firebaseKey, destino, datos: previo.datos,
        accion: 'igual', previo, escribir: false, borrarAnterior: false,
      });
      resumen.sinCambios++;
    }
  }

  for (const reg of actuales.values()) {
    if (usados.has(reg.clave)) continue;
    if (modo === 'reemplazo') {
      bajas.push(reg);
      resumen.bajas++;
    } else {
      finales.push({
        ...reg, destino: reg.firebaseKey || reg.clave,
        accion: 'igual', previo: reg, escribir: false, borrarAnterior: false,
      });
      resumen.sinCambios++;
    }
  }
  return { finales, bajas, resumen };
}

// --- Aplicación: Firebase primero, JSON/papelera después ------------------
function registroBorrado(reg, { now, motivo, actor }) {
  return {
    eventId: reg.firebaseKey || reg.clave,
    deletedAt: now,
    deletedBy: actor || 'barrido-automatico',
    eventData: limpiarVerbena(reg.datos),
    reason: motivo || null,
  };
}
function encontrarArchivado(registros, reg) {
  return (registros || []).find((r) => r?.eventId === reg.firebaseKey
    || r?.eventId === reg.clave
    || yaEstaEnPapelera(r, reg.datos, reg.clave)) || null;
}
function entradaPapelera(reg, archivado, motivo) {
  return {
    clave: reg.clave,
    eventId: archivado.id || archivado.eventId || null,
    verbena: limpiarVerbena(reg.datos),
    motivo: motivo ?? archivado.reason ?? '',
    borradaEn: archivado.deletedAt,
  };
}
const ordenar = (lista) => lista.sort((a, b) => String(a.fecha).localeCompare(String(b.fecha))
  || String(a.hora || '').localeCompare(String(b.hora || ''))
  || String(a.lugar).localeCompare(String(b.lugar), 'es'));

// Si la verbena ya tuvo un archivo en /eventDeletions (se borró, se volvió a
// agregar y se borra otra vez), se renueva esa misma entrada en vez de crear
// un duplicado.
async function archivarBorrado(firebase, archivados, reg, { now, motivo, actor }) {
  const existente = encontrarArchivado(archivados, reg);
  const reason = motivo || existente?.reason || null;
  const archivo = registroBorrado(reg, { now, motivo: reason, actor });
  if (existente?.id) {
    await firebase.escribirRuta(`eventDeletions/${existente.id}`, archivo);
    Object.assign(existente, archivo, { id: existente.id });
    return existente;
  }
  const id = await firebase.push('eventDeletions', archivo);
  const creado = { id, ...archivo };
  archivados.push(creado);
  return creado;
}

function instantaneaDeRegistros(registros, now) {
  const verbenas = {};
  for (const reg of registros) {
    const clave = reg.destino || reg.firebaseKeyFinal || reg.firebaseKey || reg.clave;
    if (clave) verbenas[clave] = limpiarVerbena(reg.datos);
  }
  return { version: 1, sincronizadoEn: now, verbenas };
}
export function instantaneaDesdeRemotas(remotas, now = new Date().toISOString()) {
  return instantaneaDeRegistros([...registrosRemotos(remotas).values()], now);
}
function registrosSnapshot(snap) {
  const salida = new Map();
  const lista = Array.isArray(snap?.verbenas)
    ? snap.verbenas.map((r) => [r?.firebaseKey || r?.clave, r?.datos || r])
    : Object.entries(snap?.verbenas || {});
  for (const [firebaseKey, valor] of lista) {
    if (!valor) continue;
    const reg = registroDe(valor?.datos || valor, firebaseKey || null);
    if (reg.clave) salida.set(reg.clave, reg);
  }
  return salida;
}
function mismoEstado(a, b, { ignorarActividad = false } = {}) {
  const comparable = (registros) => Object.fromEntries([...registros.values()]
    .map((r) => {
      const datos = { ...r.datos };
      if (ignorarActividad) for (const campo of CAMPOS_ACTIVIDAD) delete datos[campo];
      return [r.clave, datos];
    })
    .sort(([a], [b]) => a.localeCompare(b)));
  return estable(comparable(a)) === estable(comparable(b));
}

export async function aplicarPlan({
  firebase, plan, rutaJson, rutaPapelera, rutaSnapshot,
  now = new Date().toISOString(), motivo = '', actor = 'barrido-automatico', dryRun = false,
}) {
  if (dryRun) {
    return { ...plan.resumen, cambios: plan.finales.filter((r) => r.escribir).length };
  }

  const remotosBorrados = plan.bajas.length
    ? await firebase.leer('eventDeletions', true).catch(() => ({}))
    : {};
  const archivados = Object.entries(remotosBorrados || {}).map(([id, r]) => ({ id, ...r }));
  const papeleraNueva = [];

  for (const reg of plan.finales) {
    if (!reg.escribir) continue;
    const destino = reg.destino || reg.clave;
    await firebase.escribir(destino, limpiarVerbena(reg.datos));
    if (reg.borrarAnterior && reg.firebaseKey && reg.firebaseKey !== destino) {
      await firebase.borrar(reg.firebaseKey);
    }
    reg.firebaseKeyFinal = destino;
  }

  for (const reg of plan.bajas) {
    const archivado = await archivarBorrado(firebase, archivados, reg, { now, motivo, actor });
    if (reg.firebaseKey) await firebase.borrar(reg.firebaseKey);
    papeleraNueva.push(entradaPapelera(reg, archivado, archivado.reason ?? motivo));
  }

  const finales = new Map();
  for (const reg of plan.finales) finales.set(reg.clave, reg);
  await guardarJson(rutaJson, ordenar([...finales.values()].map((r) => limpiarVerbena(r.datos))));

  if (rutaPapelera && papeleraNueva.length) {
    const papelera = await leerJson(rutaPapelera, []);
    const existentes = new Set(papelera.map((p) => `${p.clave}|${p.borradaEn}`));
    for (const entrada of papeleraNueva.reverse()) {
      const id = `${entrada.clave}|${entrada.borradaEn}`;
      if (!existentes.has(id)) { papelera.unshift(entrada); existentes.add(id); }
    }
    await guardarJson(rutaPapelera, papelera);
  }
  if (rutaSnapshot) {
    await guardarJson(rutaSnapshot, instantaneaDeRegistros([...finales.values()], now));
  }
  return { ...plan.resumen, papelera: papeleraNueva.length };
}

export async function sincronizar({
  firebase, entrada, modo = 'parcial', rutaJson, rutaPapelera, rutaSnapshot,
  now = new Date().toISOString(), motivo = '', actor = 'barrido-automatico', dryRun = false,
}) {
  const [remotas, locales] = await Promise.all([
    firebase.leer('verbenas'),
    leerJson(rutaJson, []),
  ]);
  const actuales = firebase.sinFirebase ? registrosLocales(locales) : combinarEstado(remotas, locales);
  const normalizada = normalizarEntrada(entrada, { modo });
  const plan = construirPlan({ actuales, entrada: normalizada, modo, now });
  const resumen = await aplicarPlan({
    firebase, plan, rutaJson, rutaPapelera, rutaSnapshot, now, motivo, actor, dryRun,
  });
  return { ...resumen, modo };
}

// --- Reconciliación de escrituras directas --------------------------------
function completarAltaDirecta(datos, now) {
  const salida = { ...datos };
  let escribir = false;
  if (!salida.fecha_detectada) { salida.fecha_detectada = now; escribir = true; }
  if (!salida.estado) { salida.estado = 'activa'; escribir = true; }
  if (!salida.isla) { salida.isla = 'Tenerife'; escribir = true; }
  // FechaEditado solo existe si el evento se editó: un alta nueva se
  // reconoce por fecha_detectada (con hora) o FechaAgregado.
  return { datos: salida, escribir };
}

export async function reconciliar({
  firebase, rutaJson, rutaPapelera, rutaSnapshot,
  now = new Date().toISOString(), actor = 'reconciliador', motivo = MOTIVO_DIRECTO,
  dryRun = false, resolver = '',
}) {
  if (!rutaSnapshot) throw new Error('Falta la instantánea local para reconciliar.');
  const [remotas, locales, snap] = await Promise.all([
    firebase.leer('verbenas'),
    leerJson(rutaJson, []),
    leerJson(rutaSnapshot, null),
  ]);
  const remoto = firebase.sinFirebase ? registrosLocales(locales) : combinarEstado(remotas, locales);

  // La primera ejecución solo crea la instantánea: no toca registros antiguos
  // ni inventa fechas.
  if (!snap || !snap.verbenas) {
    if (!dryRun) await guardarJson(rutaSnapshot, instantaneaDeRegistros([...remoto.values()], now));
    return { inicializado: true, altas: 0, ediciones: 0, bajas: 0, sinCambios: remoto.size };
  }

  const previo = registrosSnapshot(snap);
  const local = registrosLocales(locales);
  const localCambio = !mismoEstado(previo, local);
  const remotoCambio = !mismoEstado(previo, remoto);

  // Sin Firebase, el JSON local es también el estado remoto de prueba. Se
  // compara contra la instantánea anterior (no contra el propio JSON, que ya
  // es el estado nuevo) para poder detectar ediciones y bajas.
  if (firebase.sinFirebase && localCambio) {
    const entrada = [...local.values()].map((r) => ({ ...r.datos, clave: r.clave }));
    const normalizada = normalizarEntrada(entrada, { modo: 'reemplazo' });
    const plan = construirPlan({ actuales: previo, entrada: normalizada, modo: 'reemplazo', now });
    const resultado = await aplicarPlan({
      firebase, plan, rutaJson, rutaPapelera, rutaSnapshot, now, motivo, actor, dryRun,
    });
    return { ...resultado, modo: 'reemplazo', origen: 'json-local' };
  }

  // Si solo cambió el JSON local, se aplica como barrido completo. Con
  // --resolver json se fuerza aunque Firebase también haya cambiado.
  if (resolver === 'json' || (localCambio && !remotoCambio && resolver !== 'firebase')) {
    const entrada = [...local.values()].map((r) => ({ ...r.datos, clave: r.clave }));
    const resultado = await sincronizar({
      firebase, entrada, modo: 'reemplazo', rutaJson, rutaPapelera, rutaSnapshot,
      now, motivo, actor, dryRun,
    });
    return { ...resultado, origen: 'json-local' };
  }
  if (localCambio && remotoCambio && resolver !== 'firebase'
    && !mismoEstado(local, remoto, { ignorarActividad: true })) {
    const localesCambiadas = [...local.keys()].filter((k) => !remoto.has(k)
      || !mismoEstado(new Map([[k, local.get(k)]]), new Map([[k, remoto.get(k)]]), { ignorarActividad: true }));
    const remotasCambiadas = [...remoto.keys()].filter((k) => !local.has(k)
      || !mismoEstado(new Map([[k, remoto.get(k)]]), new Map([[k, local.get(k)]]), { ignorarActividad: true }));
    return { conflicto: true, locales: localesCambiadas, remotas: remotasCambiadas };
  }

  // Cambios directos en Firebase (o escrituras iguales en Firebase y JSON).
  // Se respeta FechaEditado si el agente ya lo puso; si no, se fecha ahora.
  const resumen = { inicializado: false, altas: 0, ediciones: 0, bajas: 0, sinCambios: 0 };
  const finales = new Map();
  const bajas = [];
  const previosPorFirebase = new Map([...previo.values()]
    .filter((r) => r.firebaseKey).map((r) => [r.firebaseKey, r]));
  const previosUsados = new Set();
  const archivados = Object.entries(await firebase.leer('eventDeletions', true).catch(() => ({})) || [])
    .map(([id, r]) => ({ id, ...r }));
  const papeleraNueva = [];

  for (const reg of remoto.values()) {
    const antes = (reg.firebaseKey && previosPorFirebase.get(reg.firebaseKey))
      || previo.get(reg.clave) || null;
    if (antes) previosUsados.add(antes.clave);

    if (!antes) {
      const { datos, escribir } = completarAltaDirecta(reg.datos, now);
      finales.set(reg.clave, {
        ...reg, destino: reg.firebaseKey || reg.clave, datos, escribir,
      });
      resumen.altas++;
      continue;
    }

    const cambioDatos = hayDiferenciasDatos(antes.datos, reg.datos);
    const claveCambio = antes.clave !== reg.clave;
    const destino = claveCambio ? reg.clave : (reg.firebaseKey || reg.clave);
    const borrarAnterior = Boolean(reg.firebaseKey && reg.firebaseKey !== destino);

    if (!cambioDatos) {
      // Una escritura directa pudo sustituir el objeto y llevarse las marcas.
      const restaurado = restaurarActividad(antes.datos, reg.datos);
      const escribir = estable(restaurado) !== estable(reg.datos);
      finales.set(reg.clave, { ...reg, destino, datos: restaurado, escribir, borrarAnterior: false });
      resumen.sinCambios++;
      continue;
    }

    const cambios = cambiosDeDatos(antes.datos, reg.datos);
    const datos = { ...reg.datos };
    if (antes.datos.FechaAgregado && !datos.FechaAgregado) datos.FechaAgregado = antes.datos.FechaAgregado;
    if (antes.datos.fecha_detectada && !datos.fecha_detectada) datos.fecha_detectada = antes.datos.fecha_detectada;
    if (antes.datos.reAgregado && datos.reAgregado === undefined) datos.reAgregado = true;
    const edicionDirecta = datos.FechaEditado && datos.FechaEditado !== antes.datos.FechaEditado;
    if (!edicionDirecta) datos.FechaEditado = now;
    // Recalcula los cambios contra la instantánea anterior: aunque una
    // escritura directa traiga una lista parcial (por ejemplo, solo
    // «orquestas»), deben quedar registrados todos los campos que cambiaron.
    if (cambios.length) datos.cambios = cambios;
    const escribir = estable(datos) !== estable(reg.datos) || borrarAnterior;
    finales.set(reg.clave, { ...reg, destino, datos, escribir, borrarAnterior });
    resumen.ediciones++;
  }

  for (const antes of previo.values()) {
    if (previosUsados.has(antes.clave)) continue;
    resumen.bajas++;
    bajas.push(antes);
  }

  if (dryRun) {
    return {
      ...resumen,
      cambios: [...finales.values()].filter((r) => r.escribir).length + bajas.length,
    };
  }

  for (const reg of finales.values()) {
    if (!reg.escribir) continue;
    const destino = reg.destino || reg.clave;
    await firebase.escribir(destino, limpiarVerbena(reg.datos));
    if (reg.borrarAnterior && reg.firebaseKey && reg.firebaseKey !== destino) {
      await firebase.borrar(reg.firebaseKey);
    }
    reg.firebaseKeyFinal = destino;
  }
  for (const antes of bajas) {
    const archivado = await archivarBorrado(firebase, archivados, antes, { now, motivo, actor });
    papeleraNueva.push(entradaPapelera(antes, archivado, archivado.reason ?? motivo));
  }

  await guardarJson(rutaJson, ordenar([...finales.values()].map((r) => limpiarVerbena(r.datos))));
  if (rutaPapelera && papeleraNueva.length) {
    const papelera = await leerJson(rutaPapelera, []);
    const existentes = new Set(papelera.map((p) => `${p.clave}|${p.borradaEn}`));
    for (const entrada of papeleraNueva.reverse()) {
      const id = `${entrada.clave}|${entrada.borradaEn}`;
      if (!existentes.has(id)) { papelera.unshift(entrada); existentes.add(id); }
    }
    await guardarJson(rutaPapelera, papelera);
  }
  await guardarJson(rutaSnapshot, instantaneaDeRegistros([...finales.values()], now));
  return { ...resumen, papelera: papeleraNueva.length };
}

export const RUTAS_POR_DEFECTO = {
  json: (raiz) => join(raiz, 'data', 'verbenas.json'),
  papelera: (raiz) => join(raiz, 'admin', 'papelera.json'),
  snapshot: (raiz) => join(raiz, 'admin', 'estado-sincronizado.json'),
  env: (raiz) => join(raiz, 'admin', '.env.local'),
};