// Aviso de actividad incompleta en data/verbenas.json.
//
// Una edición real (FechaEditado con hora y distinta de FechaAgregado) debe
// llevar `cambios` para que «Últimos movimientos» muestre qué se modificó.
// No se consideran ediciones los rellenos históricos de FechaEditado a
// medianoche en registros con fecha_detectada sin hora.
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { claveDe } from '../public/admin/activity.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ruta = join(root, 'data', 'verbenas.json');

function esRellenoHistorico(v) {
  const fechaDetectada = String(v?.fecha_detectada || '');
  return !(Array.isArray(v?.cambios) && v.cambios.length)
    && (!fechaDetectada || /^\d{4}-\d{2}-\d{2}$/.test(fechaDetectada))
    && /^\d{4}-\d{2}-\d{2}T00:00:00(?:\.000)?Z$/.test(String(v?.FechaEditado || ''));
}

function esAltaMismoInstante(v) {
  if (!v?.FechaAgregado || !v?.FechaEditado) return false;
  const alta = new Date(v.FechaAgregado).getTime();
  const edicion = new Date(v.FechaEditado).getTime();
  return Number.isFinite(alta) && Number.isFinite(edicion) && Math.abs(alta - edicion) < 2000;
}

try {
  const verbenas = JSON.parse(await readFile(ruta, 'utf8'));
  if (Array.isArray(verbenas)) {
    const sinDetalle = verbenas.filter((v) => v?.FechaEditado
      && !esRellenoHistorico(v)
      && !esAltaMismoInstante(v)
      && !(Array.isArray(v.cambios) && v.cambios.length));
    if (sinDetalle.length) {
      console.warn(`Aviso: ${sinDetalle.length} verbena(s) con FechaEditado real sin cambios:`);
      for (const v of sinDetalle) console.warn(`  - ${claveDe(v)}`);
      console.warn('Usa prepararGuardado(), sincronizar() o reconciliar() para registrar los campos modificados.');
    }
  }
} catch (error) {
  console.warn(`No se pudo comprobar la actividad de data/verbenas.json: ${error.message || error}`);
}
