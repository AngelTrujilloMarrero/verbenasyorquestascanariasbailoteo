# AGENTS.md — Verbenas de Tenerife

Reglas de trabajo de este repositorio. Quien toque el proyecto (Muse o Muse Ember, que trabajan en paralelo) las cumple y verifica el estado del repo antes de subir nada, para no pisarse con el otro.

## Proyecto

Web estática en **Astro 7.4.14** que publica la lista semanal de verbenas de Tenerife. Despliegue en GitHub Pages con origen **GitHub Actions** (`.github/workflows/deploy.yml`).

- El proyecto usa **Node >= 26.0.0** (la versión de `.nvmrc`; Astro 7 exige al menos la 22.23.4). No bajarlo de 22.23.4. Dependabot actualiza dependencias y las GitHub Actions, y el workflow diario sube la LTS de Node si el build pasa.
- Los archivos de workflow **no se pueden editar por la API de GitHub** (devuelve 403). Se editan por la web o por el navegador.
- `npm run build` debe pasar antes de subir. La lista de la portada se pinta con JavaScript: espera primero a Firebase (máximo 4 s) y usa `data/verbenas.json` solo como respaldo si la base falla, tarda o viene vacía; un rastreador sin JS ve el estado vacío, eso es normal.

## Reglas generales

- **Máximo 1000 líneas por fichero.**
- **Todo cambio de comportamiento se documenta en el README.**
- **Nunca se guardan secretos en el repo**: ni `firebase-config.json`, ni claves de servicio, ni apiKeys. La web solo usa la URL pública de la base de datos.

## Datos

- `data/verbenas.json`: las verbenas actuales. Cada verbena lleva el campo `isla` (nombre de la isla; todas las actuales son `Tenerife`); las verbenas nuevas de otras islas se guardan con su isla.
- `data/cuentas.json`: 224 cuentas de Facebook clasificadas.
- `data/formaciones.json`: 484 formaciones con recuentos de actuaciones en 2024 y 2025. Respaldo del nodo `/formaciones` de Firebase (cada formación con `nombre`, `tipo`, `cuentas`, `c2024`, `c2025`); el workflow diario lo refresca desde ahí si hay cambios.
- `data/historico.json`: 1.307 eventos de 2024-2025, alimenta la página de Estadísticas.
- `data/instagram-cuentas.json`: 99 cuentas relevantes de Instagram.
- `data/carnaval-2026.json`: datos de Carnaval.

Firebase Realtime Database `verbenasdetenerife-b9f68` (europe-west1), ruta `/verbenas`. La web lee por REST, sin apiKey.

## Sincronización (obligatorio)

Cada barrido actualiza **los tres sitios a la vez, en este orden**: primero Firebase (`/verbenas`), después la base local (`verbenas.db`) y `data/verbenas.json`, y por último se sube el JSON a GitHub, que es el único paso que puede pedir permiso a Ángel. Si uno se queda atrás, la web muestra datos viejos.

- **Respaldo automático diario**: `.github/workflows/actualizar-verbenas.yml` lee `/verbenas` y `/formaciones` de Firebase una vez al día (07:00 UTC) y actualiza `data/verbenas.json` y `data/formaciones.json` solo si hay cambios, sin pedir permiso. Así quien solo pueda escribir en Firebase no necesita subir los JSON a mano; `verbenas.db` sigue refrescándose en la máquina de Ángel con la sincronización local.

- Sin duplicados: en la base local `UNIQUE(fecha, lugar, artista, fuente_url)`; en Firebase, clave determinista de fecha, lugar y artista normalizados (un duplicado sobrescribe la misma entrada).
- Se guarda cada verbena encontrada, también las de fechas futuras.
- Si un dato no se lee bien, se marca como dudoso en vez de inventarlo.
- **Toda edición de una verbena debe pasar por `prepararGuardado()`** (`public/admin/activity.js`) o por `scripts/sync-verbenas.mjs`, nunca por un `set`/PUT directo a Firebase: así `FechaEditado` y `cambios` se calculan solos. Si se escribe directamente por REST, hay que guardar también `cambios` con `detectarCambios(previa, datos)`; si no, la portada solo puede mostrar «Actualizado» sin detalle. Muse y el panel admin usan el mismo helper.

## Nombres canónicos de artistas

Al guardar una verbena, el artista usa el nombre canónico de `data/formaciones.json` (campo `nombre`; buscar también en `cuentas`). El cartel se parte por comas y por «y» y se normaliza cada parte (por ejemplo «Tropin», no «Orquesta Tropin»). Si el artista no existe, se crea con un nombre simplificado (sin Orquesta/Grupo), se añade a `data/formaciones.json` con `c2024` y `c2025` a 0 y se sube ese archivo a GitHub.

## Reglas de lectura

- Facebook: **una cuenta cada vez, 60 segundos de pausa entre cuentas, nunca en paralelo**, para evitar el bloqueo. La lectura por el navegador (plan D) sí puede hacerse en paralelo en 2-3 ventanas a la vez, con pausas; si Facebook bloquea, se vuelve a una por una.
- Instagram: lotes de 10 usuarios, 60 segundos entre lotes. Si sale un 429, se paran las llamadas del conector y las cuentas que queden se leen con el navegador (plan D); si el navegador tampoco puede, se dejan para el siguiente hueco de refuerzo.
- **Plan D (navegador), siempre disponible en toda lectura**: si una lectura falla por el conector (Facebook 403, Instagram 429, web o PDF que no carga), se lee con el navegador usando la sesión de Ángel; si el navegador tampoco puede, se anota como pendiente y se sigue con el resto.
- Cada publicación revisada se anota en `publicaciones_revisadas` durante 7 días: si su URL ya se revisó en los últimos 7 días, se salta.
- Muchos ayuntamientos cuelgan el programa en PDF o en enlaces externos, y otros publican vídeos o fotos: todo se unifica en fecha, hora, lugar/municipio, artista y enlace a la fuente.

## Calendario semanal

Las revisiones semanales («intocables») caen **entre el miércoles y el viernes antes de Sili (19:30)**. Nada se programa a menos de 30 min antes ni a menos de 1 h después de que empiece un barrido.

- Miércoles: 10:00 Instagram bandas/cultura, 11:00 sin clasificar (lote domingo), 17:00 Instagram comisiones, 18:00 comisiones y Verbenas Canarias.
- Jueves: 10:00 sin clasificar (lote lunes), 11:00 sin clasificar (lote martes), 17:00 Instagram orquestas/grupos, 18:00 grupos y orquestas.
- Viernes: 10:00 Instagram ayuntamientos, 11:00 ayuntamientos, 19:30 contraste con Sili García y lista final, 20:30 foto de la agenda para TikTok.
- Sábado: 11:00 repaso de cambios y cancelaciones, 19:00 revisión de Sili García.
- Domingo, lunes y martes: refuerzo (repaso del finde, caza de dudosas, segunda vuelta a ayuntamientos, sincronización y limpieza). Si un refuerzo falla, el núcleo de miércoles a viernes sigue intacto.

**Sili García** publica los viernes por la tarde en modo texto (Facebook, `sili.garcia`). Se revisan también los comentarios de su publicación, por si aparece una verbena nueva o avisan de una cancelación o cambio. El lunes por la tarde se revisan además sus «me gusta» de Facebook e Instagram (registros de actividad), por si hay algo pillado a mano.

## TikTok

Cada viernes a las 20:30 se genera la foto vertical (1080x1920) con las verbenas del fin de semana y se publica en @ngel.trujillo750. Con más de 10 verbenas salen varias fotos en carrusel. Al publicar, comprobar que la audiencia quede en **«Todo el mundo»**: TikTok la deja a veces en «Solo yo» aunque esté marcado «Todo el mundo». Que quede como «Contenido en revisión» un rato es normal.

## La web

- **Selector de isla**: por defecto, la isla seleccionada es Tenerife; «Todas las islas» muestra las 7. En la vista de todas las islas, cada tarjeta muestra su isla (icono + nombre); el buscador también encuentra verbenas por el nombre de la isla.
- **Carnaval**: solo activa del 1 de enero al 15 de marzo; fuera de ese periodo el enlace del menú se oculta y la página muestra un aviso.
- **Tiempo y avisos**: cada tarjeta muestra el tiempo del municipio (Open-Meteo, con enlace a Windy) y, si hay aviso de AEMET que afecte a su zona y a su fecha, el aviso va sobre la propia tarjeta, con el color del nivel y el código del fenómeno.
- **Estadísticas**: copia de la antigua (top 15 por orquesta, por mes, ranking completo paginado y comparativa interanual), con años 2024, 2025 y 2026.
