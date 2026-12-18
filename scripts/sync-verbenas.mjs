#!/usr/bin/env node
// CLI para barridos y reconciliación de escrituras directas.
//
// Por seguridad, sin --aplicar solo calcula el plan (dry-run):
//   node scripts/sync-verbenas.mjs reconciliar
//   node scripts/sync-verbenas.mjs sincronizar lote.json --modo parcial
//   node scripts/sync-verbenas.mjs sincronizar lista-completa.json --modo reemplazo --motivo "No figura en el barrido" --aplicar
//
// La primera reconciliación crea admin/estado-sincronizado.json sin tocar
// Firebase ni los registros antiguos. Después detecta altas, ediciones y
// bajas directas. Las credenciales se leen de admin/.env.local.
import { readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  crearFirebase,
  cargarEnvLocal,
  sincronizar,
  reconciliar,
  RUTAS_POR_DEFECTO,
} from './lib/verbenas-sync.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const AYUDA = `Uso:
  node scripts/sync-verbenas.mjs reconciliar [--aplicar] [--resolver firebase|json]
  node scripts/sync-verbenas.mjs sincronizar <archivo.json> [--modo parcial|reemplazo] [--motivo texto] [--aplicar]
  node scripts/sync-verbenas.mjs iniciar   # alias de reconciliar (crea la instantánea)

Opciones:
  --aplicar             Escribe de verdad. Sin esto solo simula.
  --modo <modo>         parcial (por defecto) o reemplazo.
  --motivo <texto>      Motivo para las bajas de un reemplazo.
  --actor <nombre>      Autor que queda en eventDeletions.
  --resolver <origen>   En conflicto: firebase o json.
  --raiz <carpeta>      Raíz del proyecto (por defecto, la de este script).
  --json <archivo>      Ruta alternativa de data/verbenas.json.
  --papelera <archivo>  Ruta alternativa de admin/papelera.json.
  --snapshot <archivo>  Ruta alternativa de la instantánea local.
  --env <archivo>       Ruta alternativa de admin/.env.local.
  --sin-firebase        Modo prueba: usa solo el JSON local.
  --help                Muestra esta ayuda.

Para una edición que cambie fecha, lugar o artista, incluye en el JSON la
"clave" anterior; así se registra como edición y no como baja + alta.`;

function parsear(argv) {
  const opts = {
    comando: '', entrada: '', modo: 'parcial', motivo: '', actor: '',
    resolver: '', raiz: ROOT, json: '', papelera: '', snapshot: '', env: '',
    aplicar: false, sinFirebase: false, ayuda: false,
  };
  const posicionales = [];
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const valor = () => {
      if (i + 1 >= argv.length) throw new Error(`Falta el valor de ${arg}`);
      return argv[++i];
    };
    if (arg === '--aplicar') opts.aplicar = true;
    else if (arg === '--sin-firebase') opts.sinFirebase = true;
    else if (arg === '--help' || arg === '-h') opts.ayuda = true;
    else if (arg === '--modo') opts.modo = valor();
    else if (arg === '--motivo') opts.motivo = valor();
    else if (arg === '--actor') opts.actor = valor();
    else if (arg === '--resolver') opts.resolver = valor();
    else if (arg === '--raiz') opts.raiz = resolve(valor());
    else if (arg === '--json') opts.json = resolve(valor());
    else if (arg === '--papelera') opts.papelera = resolve(valor());
    else if (arg === '--snapshot') opts.snapshot = resolve(valor());
    else if (arg === '--env') opts.env = resolve(valor());
    else if (arg.startsWith('-')) throw new Error(`Opción desconocida: ${arg}`);
    else posicionales.push(arg);
  }
  opts.comando = posicionales.shift() || '';
  opts.entrada = posicionales.shift() || '';
  if (posicionales.length) throw new Error(`Sobran argumentos: ${posicionales.join(' ')}`);
  return opts;
}

async function leerEntrada(ruta) {
  if (!ruta) throw new Error('Indica el archivo JSON de entrada (o - para leer de stdin).');
  const texto = ruta === '-' ? await readFile(0, 'utf8') : await readFile(ruta, 'utf8');
  return JSON.parse(texto);
}

try {
  const opts = parsear(process.argv.slice(2));
  if (opts.ayuda || !opts.comando) {
    console.log(AYUDA);
    process.exit(opts.ayuda ? 0 : 1);
  }
  if (!['parcial', 'reemplazo'].includes(opts.modo)) throw new Error('--modo debe ser parcial o reemplazo.');
  if (opts.resolver && !['firebase', 'json'].includes(opts.resolver)) {
    throw new Error('--resolver debe ser firebase o json.');
  }

  cargarEnvLocal(opts.env || RUTAS_POR_DEFECTO.env(opts.raiz));
  const firebase = crearFirebase({ sinFirebase: opts.sinFirebase });
  const rutas = {
    rutaJson: opts.json || RUTAS_POR_DEFECTO.json(opts.raiz),
    rutaPapelera: opts.papelera || RUTAS_POR_DEFECTO.papelera(opts.raiz),
    rutaSnapshot: opts.snapshot || RUTAS_POR_DEFECTO.snapshot(opts.raiz),
  };
  const dryRun = !opts.aplicar;
  const comun = {
    firebase,
    ...rutas,
    dryRun,
    ...(opts.actor ? { actor: opts.actor } : {}),
    ...(opts.motivo ? { motivo: opts.motivo } : {}),
  };

  let resultado;
  if (opts.comando === 'reconciliar' || opts.comando === 'iniciar') {
    resultado = await reconciliar({ ...comun, resolver: opts.resolver });
  } else if (opts.comando === 'sincronizar' || opts.comando === 'parcial' || opts.comando === 'reemplazo') {
    const modo = opts.comando === 'parcial' || opts.comando === 'reemplazo' ? opts.comando : opts.modo;
    const entrada = await leerEntrada(opts.entrada);
    resultado = await sincronizar({
      ...comun,
      entrada,
      modo,
      motivo: opts.motivo || (modo === 'reemplazo' ? 'No incluida en el barrido' : ''),
      actor: opts.actor || 'barrido-automatico',
    });
  } else {
    throw new Error(`Comando desconocido: ${opts.comando}. Usa reconciliar o sincronizar.`);
  }

  console.log(JSON.stringify({ ok: !resultado.conflicto, dryRun, ...resultado }, null, 2));
  if (dryRun) console.error('Simulación: no se ha escrito nada. Añade --aplicar para confirmar.');
  if (resultado.conflicto) process.exitCode = 2;
} catch (error) {
  console.error(`Error: ${error.message || error}`);
  console.error('Usa --help para ver la ayuda.');
  process.exitCode = 1;
}