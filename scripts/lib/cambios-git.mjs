// Deduce qué campos cambiaron en las ediciones que llegaron con FechaEditado
// pero sin `cambios` (escrituras directas por REST), comparando con la versión
// anterior de data/verbenas.json guardada en el historial de git.
import { execFileSync } from 'node:child_process';
import { buscarAnterior, detectarCambios } from '../../public/admin/activity.js';

const RUTA = 'data/verbenas.json';

function esRellenoHistorico(v) {
  const fechaDetectada = String(v?.fecha_detectada || '');
  return (!fechaDetectada || /^\d{4}-\d{2}-\d{2}$/.test(fechaDetectada))
    && /^\d{4}-\d{2}-\d{2}T00:00:00(?:\.000)?Z$/.test(String(v?.FechaEditado || ''));
}

function esAltaMismoInstante(v) {
  if (!v?.FechaAgregado || !v?.FechaEditado) return false;
  const alta = new Date(v.FechaAgregado).getTime();
  const edicion = new Date(v.FechaEditado).getTime();
  return Number.isFinite(alta) && Number.isFinite(edicion) && Math.abs(alta - edicion) < 2000;
}

export function edicionSinDetalle(v) {
  return Boolean(v?.FechaEditado)
    && !(Array.isArray(v.cambios) && v.cambios.length)
    && !esRellenoHistorico(v)
    && !esAltaMismoInstante(v);
}

function git(...args) {
  return execFileSync('git', args, {
    encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'],
  });
}

// Devuelve la misma lista con `cambios` completado donde se pueda deducir. No
// modifica data/verbenas.json. Si git no está disponible, no cambia nada.
export function completarCambios(verbenas) {
  let pendientes = verbenas.filter(edicionSinDetalle).map((v) => ({ v, rastro: v }));
  if (!pendientes.length) return verbenas;
  const deducidos = new Map();
  try {
    // actions/checkout solo descarga el último commit.
    if (git('rev-parse', '--is-shallow-repository').trim() === 'true') {
      git('fetch', '--unshallow', '--quiet');
    }
    let versionNueva = verbenas;
    for (const commit of git('log', '--format=%H', '--', RUTA).split('\n').filter(Boolean)) {
      if (!pendientes.length) break;
      let version;
      try { version = JSON.parse(git('show', `${commit}:./${RUTA}`)); } catch { continue; }
      if (!Array.isArray(version)) continue;
      const siguen = [];
      for (const { v, rastro } of pendientes) {
        const anterior = buscarAnterior(rastro, version, versionNueva);
        if (!anterior) continue;
        if (anterior.FechaEditado === v.FechaEditado) {
          siguen.push({ v, rastro: anterior });
          continue;
        }
        const cambios = detectarCambios(anterior, v);
        if (cambios.length) deducidos.set(v, cambios);
      }
      pendientes = siguen;
      versionNueva = version;
    }
  } catch (error) {
    console.warn(`No se pudo leer el historial de ${RUTA}: ${error.message || error}`);
  }
  return verbenas.map((v) => (deducidos.has(v) ? { ...v, cambios: deducidos.get(v) } : v));
}
