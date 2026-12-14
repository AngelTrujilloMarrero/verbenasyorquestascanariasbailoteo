import { defineConfig } from 'astro/config';

// Por defecto, rutas con el prefijo de GitHub Pages. Con FIREBASE_BUILD=1 se genera
// el respaldo de Firebase Hosting en la raíz del sitio (base '/').
const paraFirebase = process.env.FIREBASE_BUILD === '1';

// https://astro.new/config
export default defineConfig({
  site: paraFirebase
    ? 'https://verbenasdetenerife-b9f68.web.app/'
    : 'https://angeltrujillomarrero.github.io/verbenasyorquestascanariasbailoteo/',
  base: paraFirebase ? '/' : '/verbenasyorquestascanariasbailoteo/',
  outDir: paraFirebase ? './dist-firebase' : './dist',
});
