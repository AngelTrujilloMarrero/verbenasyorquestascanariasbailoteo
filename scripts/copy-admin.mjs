// Copia el panel de administración a dist/admin (o dist-firebase/admin en el build
// de Firebase) junto con un snapshot de data/verbenas.json para marcar qué
// verbenas están también en el JSON local.
import { copyFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const destino = join(root, process.env.FIREBASE_BUILD === '1' ? 'dist-firebase' : 'dist', 'admin');
await mkdir(destino, { recursive: true });
await copyFile(join(root, 'data', 'verbenas.json'), join(destino, 'data-verbenas.json'));
console.log(`Panel admin copiado a ${destino} (con snapshot de data/verbenas.json)`);
