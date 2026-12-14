// Copia el panel de administración (public/admin) a dist/admin tras el build de Astro.
// Astro ya copia public/** a dist/ por sí mismo; este script solo añade el snapshot
// data-verbenas.json para que el panel sepa qué verbenas están también en el JSON local.
import { copyFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
await copyFile(join(root, 'data', 'verbenas.json'), join(root, 'dist', 'admin', 'data-verbenas.json'));
console.log('Panel admin copiado a dist/admin (con snapshot de data/verbenas.json)');
