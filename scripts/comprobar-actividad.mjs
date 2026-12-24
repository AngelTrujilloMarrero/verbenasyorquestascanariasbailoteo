// Aviso de actividad incompleta en data/verbenas.json.
//
// Una edición real (FechaEditado con hora y distinta de FechaAgregado) debe
// llevar `cambios` para que «Últimos movimientos» muestre qué se modificó. Si
// falta, el build lo deduce del historial de git; aquí solo se avisa de las
// ediciones que tampoco se pueden deducir así.
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { claveDe } from '../public/admin/activity.js';
import { completarCambios, edicionSinDetalle } from './lib/cambios-git.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ruta = join(root, 'data', 'verbenas.json');

try {
  const verbenas = JSON.parse(await readFile(ruta, 'utf8'));
  if (Array.isArray(verbenas)) {
    const completas = completarCambios(verbenas);
    const deducidas = completas.filter((v, i) => v !== verbenas[i]).length;
    if (deducidas) console.log(`${deducidas} edición(es) sin cambios completadas con el historial de git.`);
    const sinDetalle = completas.filter(edicionSinDetalle);
    if (sinDetalle.length) {
      console.warn(`Aviso: ${sinDetalle.length} verbena(s) con FechaEditado real sin cambios:`);
      for (const v of sinDetalle) console.warn(`  - ${claveDe(v)}`);
      console.warn('Usa prepararGuardado(), sincronizar() o reconciliar() para registrar los campos modificados.');
    }
  }
} catch (error) {
  console.warn(`No se pudo comprobar la actividad de data/verbenas.json: ${error.message || error}`);
}
