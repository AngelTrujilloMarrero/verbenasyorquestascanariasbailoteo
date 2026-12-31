#!/usr/bin/env node
// Refresca data/verbenas.json, data/formaciones.json y data/noticias-carnaval.json
// desde la lectura pública de Firebase (/verbenas, /formaciones y
// /noticias-carnaval). Pensado para el workflow diario de GitHub Actions: no
// escribe en Firebase, no usa credenciales y solo modifica cada JSON si hay
// diferencias reales. Si /verbenas no responde o vuelve vacío, aborta sin tocar
// nada; si /formaciones aún no existe, se salta.
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { claveDe, limpiarVerbena } from '../public/admin/activity.js';
import { completarCambios, edicionSinDetalle } from './lib/cambios-git.mjs';
import { CAMPOS_ACTIVIDAD, CAMPOS_DATOS } from './lib/verbenas-sync.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const RUTA_VERBENAS = join(ROOT, 'data', 'verbenas.json');
const RUTA_FORMACIONES = join(ROOT, 'data', 'formaciones.json');
const RUTA_NOTICIAS = join(ROOT, 'data', 'noticias-carnaval.json');
const DB_URL = (process.env.FIREBASE_DATABASE_URL
  || 'https://verbenasdetenerife-b9f68-default-rtdb.europe-west1.firebasedatabase.app').replace(/\/$/, '');
const ORDEN = [...CAMPOS_DATOS, ...CAMPOS_ACTIVIDAD];
const CAMPOS_FORMACION = ['nombre', 'tipo', 'cuentas', 'c2024', 'c2025'];
const CAMPOS_NOTICIA = ['fecha_detectada', 'titulo', 'resumen', 'municipio', 'isla', 'fuente', 'fuente_url'];
// Clave de formación sin quitar tildes: «Que Chimba» y «Qué Chimba» son dos
// formaciones distintas en el JSON y en /formaciones. Misma regla que la página.
const claveFormacion = (nombre) => String(nombre || '').trim().toLowerCase();

// Orden estable de registros y de claves para comparar sin commits espurios
// por el orden en que Firebase devuelva cada registro o cada campo.
const cmp = (a, b) => (String(a ?? '') < String(b ?? '') ? -1 : String(a ?? '') > String(b ?? '') ? 1 : 0);
function ordenar(lista) {
  return [...lista].sort((x, y) => cmp(x.fecha, y.fecha) || cmp(x.hora, y.hora)
    || cmp(x.lugar, y.lugar) || cmp(x.artista, y.artista) || cmp(x.fuente_url, y.fuente_url));
}
function canonica(v) {
  const limpia = limpiarVerbena(v);
  const salida = {};
  for (const campo of ORDEN) if (campo in limpia) salida[campo] = limpia[campo];
  for (const campo of Object.keys(limpia).sort()) if (!(campo in salida)) salida[campo] = limpia[campo];
  return salida;
}
function canonicaFormacion(f) {
  return {
    nombre: String(f.nombre || '').trim(),
    tipo: String(f.tipo || ''),
    cuentas: Array.isArray(f.cuentas) ? f.cuentas.map(String) : [],
    c2024: Number(f.c2024) || 0,
    c2025: Number(f.c2025) || 0,
  };
}
function canonicaNoticia(n) {
  const noticia = {
    fecha_detectada: String(n.fecha_detectada || '').trim(),
    titulo: String(n.titulo || '').trim(),
    resumen: String(n.resumen || '').trim(),
    municipio: String(n.municipio || '').trim(),
    isla: String(n.isla || '').trim(),
    fuente: String(n.fuente || '').trim(),
    fuente_url: String(n.fuente_url || n.url || '').trim(),
  };
  return Object.fromEntries(CAMPOS_NOTICIA.map((c) => [c, noticia[c]]));
}
function ordenarNoticias(lista) {
  const ts = (n) => {
    const t = Date.parse(n.fecha_detectada);
    return Number.isFinite(t) ? t : 0;
  };
  return [...lista].sort((a, b) => ts(b) - ts(a)
    || cmp(b.fecha_detectada, a.fecha_detectada)
    || cmp(a.titulo, b.titulo)
    || cmp(a.municipio, b.municipio)
    || cmp(a.fuente_url, b.fuente_url));
}

async function leer(ruta) {
  const r = await fetch(`${DB_URL}/${ruta}.json`, { signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error(`Firebase devolvió ${r.status} al leer /${ruta}`);
  return r.json();
}

// Misma regla que completarDetalle() en la portada: una edición escrita por
// REST sin `cambios` puede completarse con los `cambios` ya deducidos en el
// JSON del build si es la misma edición (misma clave y mismo FechaEditado).
const claveEdicion = (v) => [v.fecha, v.lugar, v.artista, v.FechaEditado].join('|');
function completarConLocal(remotas, locales) {
  const delBuild = new Map(locales
    .filter((v) => Array.isArray(v.cambios) && v.cambios.length)
    .map((v) => [claveEdicion(v), v.cambios]));
  return remotas.map((v) => (
    edicionSinDetalle(v) && delBuild.has(claveEdicion(v))
      ? { ...v, cambios: delBuild.get(claveEdicion(v)) }
      : v
  ));
}

async function refrescarVerbenas() {
  const remoto = await leer('verbenas');
  if (!remoto || typeof remoto !== 'object') throw new Error('Firebase no devolvió un objeto /verbenas válido.');
  const entradas = Array.isArray(remoto)
    ? remoto.filter((v) => v && typeof v === 'object').map((v) => [v.clave || '', v])
    : Object.entries(remoto);
  const remotas = entradas
    .filter(([, v]) => v && typeof v === 'object')
    .map(([, v]) => canonica({
      ...v,
      isla: v.isla || 'Tenerife',
      estado: v.estado || 'activa',
      ...(Array.isArray(v.cambios) ? { cambios: v.cambios.filter((c) => typeof c === 'string') } : {}),
    }));
  if (!remotas.length) throw new Error('Firebase devolvió /verbenas vacío; no se sobrescribe data/verbenas.json.');

  const locales = JSON.parse(await readFile(RUTA_VERBENAS, 'utf8'));
  if (!Array.isArray(locales)) throw new Error('data/verbenas.json no es un array.');

  // Primero los cambios ya conocidos en el build; después los que se deduzcan
  // del historial de git, igual que hace el propio build (comprobar-actividad).
  const conCambios = completarConLocal(remotas, locales);
  const finales = ordenar((conCambios.some(edicionSinDetalle) ? completarCambios(conCambios) : conCambios).map(canonica));

  const textoNuevo = `${JSON.stringify(finales, null, 2)}\n`;
  const textoViejo = `${JSON.stringify(ordenar(locales.map(canonica)), null, 2)}\n`;
  if (textoNuevo === textoViejo) {
    console.log(`Sin cambios en verbenas: data/verbenas.json ya refleja las ${finales.length} verbenas de Firebase.`);
    return;
  }

  await writeFile(RUTA_VERBENAS, textoNuevo, 'utf8');
  const antes = new Set(locales.map(claveDe));
  const ahora = new Set(finales.map(claveDe));
  const altas = [...ahora].filter((c) => !antes.has(c)).length;
  const bajas = [...antes].filter((c) => !ahora.has(c)).length;
  if (locales.length && finales.length < locales.length * 0.7) {
    console.warn(`Aviso: bajó mucho el número de verbenas (${locales.length} → ${finales.length}). Revisa el commit antes de publicar.`);
  }
  console.log(`Actualizado data/verbenas.json desde Firebase: ${finales.length} verbenas (${altas} altas, ${bajas} bajas).`);
}

async function refrescarFormaciones() {
  let remoto;
  try { remoto = await leer('formaciones'); } catch (e) {
    console.warn(`No se pudo leer /formaciones (${e.message || e}); se mantiene data/formaciones.json.`);
    return;
  }
  const locales = JSON.parse(await readFile(RUTA_FORMACIONES, 'utf8'));
  if (!Array.isArray(locales)) throw new Error('data/formaciones.json no es un array.');
  if (!remoto || (Array.isArray(remoto) && !remoto.length) || (!Array.isArray(remoto) && !Object.keys(remoto).length)) {
    console.log('Sin cambios en formaciones: /formaciones está todavía vacío en Firebase.');
    return;
  }
  const entradas = Array.isArray(remoto) ? remoto : Object.values(remoto);
  // Fusiona posibles duplicados por nombre canónico (misma formación bajo dos claves).
  const porNombre = new Map();
  for (const v of entradas) {
    if (!v || typeof v !== 'object') continue;
    const f = canonicaFormacion(v);
    if (!f.nombre) continue;
    const clave = claveFormacion(f.nombre);
    const previo = porNombre.get(clave);
    if (!previo) { porNombre.set(clave, f); continue; }
    previo.cuentas = [...new Set([...previo.cuentas, ...f.cuentas])];
    previo.c2024 = Math.max(previo.c2024, f.c2024);
    previo.c2025 = Math.max(previo.c2025, f.c2025);
    previo.tipo = previo.tipo || f.tipo;
  }
  const remotas = [...porNombre.values()];
  // Fusión: la base del repo se conserva y lo que haya en Firebase la
  // actualiza (mismos nombres) o se añade al final. Así una escritura parcial
  // de Muse (solo las formaciones nuevas) no borra las 484 del JSON.
  const localesPorClave = new Map(locales.map((f) => [claveFormacion(f.nombre), canonicaFormacion(f)]));
  const actualizadas = new Map();
  const nuevas = [];
  for (const f of remotas) {
    const clave = claveFormacion(f.nombre);
    if (localesPorClave.has(clave)) actualizadas.set(clave, f);
    else nuevas.push(f);
  }
  const finales = locales.map((f) => actualizadas.get(claveFormacion(f.nombre)) || canonicaFormacion(f));
  finales.push(...nuevas.sort((a, b) => b.c2025 - a.c2025 || b.c2024 - a.c2024 || cmp(a.nombre, b.nombre)));
  const salida = finales.map((f) => Object.fromEntries(CAMPOS_FORMACION.map((c) => [c, f[c]])));

  const textoNuevo = `${JSON.stringify(salida, null, 2)}\n`;
  const textoViejo = `${JSON.stringify(locales.map((f) => Object.fromEntries(CAMPOS_FORMACION.map((c) => [c, canonicaFormacion(f)[c]]))), null, 2)}\n`;
  if (textoNuevo === textoViejo) {
    console.log(`Sin cambios en formaciones: data/formaciones.json ya refleja las ${salida.length} formaciones (incluidas las ${actualizadas.size} de Firebase).`);
    return;
  }
  await writeFile(RUTA_FORMACIONES, textoNuevo, 'utf8');
  const cambiadas = [...actualizadas.values()].filter((f) => {
    const antes = localesPorClave.get(claveFormacion(f.nombre));
    return JSON.stringify(antes) !== JSON.stringify(f);
  }).length;
  console.log(`Actualizado data/formaciones.json desde Firebase: ${salida.length} formaciones (${nuevas.length} nuevas, ${cambiadas} actualizadas).`);
}

async function refrescarNoticias() {
  let remoto;
  try { remoto = await leer('noticias-carnaval'); } catch (e) {
    console.warn(`No se pudo leer /noticias-carnaval (${e.message || e}); se mantiene data/noticias-carnaval.json.`);
    return;
  }
  const entradas = remoto === null
    ? []
    : (Array.isArray(remoto) ? remoto : Object.values(remoto || {}));
  const finales = ordenarNoticias(entradas
    .filter((n) => n && typeof n === 'object')
    .map(canonicaNoticia)
    .filter((n) => n.titulo || n.resumen));

  const locales = JSON.parse(await readFile(RUTA_NOTICIAS, 'utf8'));
  if (!Array.isArray(locales)) throw new Error('data/noticias-carnaval.json no es un array.');
  const textoNuevo = `${JSON.stringify(finales, null, 2)}\n`;
  const textoViejo = `${JSON.stringify(locales.map(canonicaNoticia), null, 2)}\n`;
  if (textoNuevo === textoViejo) {
    console.log(`Sin cambios en noticias de Carnaval: data/noticias-carnaval.json ya refleja las ${finales.length} noticias de Firebase.`);
    return;
  }
  await writeFile(RUTA_NOTICIAS, textoNuevo, 'utf8');
  console.log(`Actualizado data/noticias-carnaval.json desde Firebase: ${finales.length} noticias.`);
}

try {
  await refrescarVerbenas();
  await refrescarFormaciones();
  await refrescarNoticias();
} catch (error) {
  console.error(`No se pudo refrescar desde Firebase: ${error.message || error}`);
  process.exit(1);
}
