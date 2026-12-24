// Registro de actividad de las verbenas, equivalente al de AdminDeBelingo.
// Se guarda dentro de cada verbena (FechaAgregado/FechaEditado/cambios/
// reAgregado) y los borrados en /eventDeletions. Así la portada puede
// reconstruir altas, modificaciones, borrados y reagregados reales.
//
// Regla de este proyecto: no se rellenan fechas hacia atrás. Las verbenas
// antiguas conservan sus datos; si se editan, solo reciben FechaEditado.
// Las altas nuevas guardan fecha_detectada con hora y FechaAgregado, sin
// FechaEditado: ese campo solo existe si el evento se editó.

export const isoAhora = () => new Date().toISOString();

export const slug = (s) => String(s ?? '').toLowerCase().normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export const claveDe = (v) => [v?.fecha, slug(v?.lugar), slug(v?.artista)].filter(Boolean).join('-');

const sinUndefined = (obj) => Object.fromEntries(
  Object.entries(obj).filter(([, valor]) => valor !== undefined),
);

// Quita los campos que solo usan los paneles para pintar la lista.
export function limpiarVerbena(v) {
  const {
    clave, origen, id, eventId, deletedAt, deletedBy, reason, eventData,
    ...datos
  } = v || {};
  return sinUndefined({ ...datos });
}

const lista = (s) => String(s || '').split(',').map((x) => x.trim()).filter(Boolean);
const texto = (s) => String(s ?? '').trim();

// Mismos nombres de cambio que la antigua web, para que las etiquetas de
// «Últimos movimientos» sean las mismas. Se añaden los campos propios de
// este proyecto (isla, fuente, estado…).
export function detectarCambios(previa, nueva) {
  const cambios = [];
  if (!previa) return cambios;
  if (texto(previa.hora) !== texto(nueva.hora)) cambios.push('hora');
  if (texto(previa.fecha) !== texto(nueva.fecha)) cambios.push('dia');

  if (texto(previa.artista) !== texto(nueva.artista)) {
    const antes = lista(previa.artista);
    const ahora = lista(nueva.artista);
    const añadidas = ahora.filter((x) => !antes.includes(x));
    const quitadas = antes.filter((x) => !ahora.includes(x));
    if (añadidas.length && !quitadas.length) cambios.push('orquesta_add');
    else if (quitadas.length && !añadidas.length) cambios.push('orquesta_rem');
    else cambios.push('orquestas');
  }

  if (texto(previa.lugar) !== texto(nueva.lugar)) cambios.push('lugar');
  if (texto(previa.municipio) !== texto(nueva.municipio)) cambios.push('municipio');
  if (texto(previa.formato) !== texto(nueva.formato)) cambios.push('tipo');
  if (texto(previa.fuente) !== texto(nueva.fuente)) cambios.push('fuente');
  if (texto(previa.fuente_url) !== texto(nueva.fuente_url)) cambios.push('fuente_url');
  // La fecha/hora de detección también cambia cuando se corrigió el día o se
  // volvió a encontrar la verbena: debe aparecer en «Cambios» igual que hora
  // o fecha del evento.
  if (texto(previa.fecha_detectada) !== texto(nueva.fecha_detectada)) cambios.push('deteccion');
  if (texto(previa.isla || 'Tenerife') !== texto(nueva.isla || 'Tenerife')) cambios.push('isla');
  if (texto(previa.estado || 'activa') !== texto(nueva.estado || 'activa')) cambios.push('estado');
  return cambios;
}

// Si cambió la fecha, el lugar o el artista también cambia la clave: se busca
// el registro más parecido entre los que desaparecen en la versión nueva. Con
// un empate no se elige ninguno para no atribuir cambios de otra verbena.
const PESOS = {
  fecha: 2, lugar: 2, artista: 2, municipio: 1, hora: 1, fuente_url: 1, fecha_detectada: 1,
};
export function buscarAnterior(v, version, versionNueva) {
  const clave = claveDe(v);
  const exacta = version.find((x) => claveDe(x) === clave);
  if (exacta) return exacta;
  const clavesNuevas = new Set(versionNueva.map(claveDe));
  const candidatas = version
    .filter((x) => !clavesNuevas.has(claveDe(x)))
    .map((x) => ({
      x,
      puntos: Object.entries(PESOS)
        .reduce((suma, [campo, peso]) => suma + (v[campo] && v[campo] === x[campo] ? peso : 0), 0),
    }))
    .filter((c) => c.puntos >= 4)
    .sort((a, b) => b.puntos - a.puntos);
  if (!candidatas.length || candidatas[0].puntos === candidatas[1]?.puntos) return null;
  return candidatas[0].x;
}

// Construye la versión que se escribe en Firebase. En una edición conserva
// la fecha de alta si existía y sustituye los cambios anteriores por los de
// esta edición, igual que EventForm.tsx en AdminDeBelingo.
export function prepararGuardado(previa, datos, opciones = {}) {
  const now = opciones.now || isoAhora();
  const base = sinUndefined({ ...datos });

  if (opciones.restaurar) {
    return sinUndefined({
      ...base,
      fecha_detectada: previa?.fecha_detectada || base.fecha_detectada || '',
      ...(previa?.FechaAgregado ? { FechaAgregado: previa.FechaAgregado } : {}),
      FechaEditado: now,
      reAgregado: true,
    });
  }

  if (previa) {
    const cambios = detectarCambios(previa, base);
    const sinCambios = cambios.length === 0;
    return sinUndefined({
      ...base,
      // No se inventa el alta de una verbena antigua al editarla.
      fecha_detectada: previa.fecha_detectada || base.fecha_detectada || '',
      ...(previa.FechaAgregado ? { FechaAgregado: previa.FechaAgregado } : {}),
      // Si se guarda sin cambiar ningún campo no se marca como modificada:
      // se conserva la actividad anterior y los cambios ya registrados.
      ...(sinCambios
        ? {
            ...(previa.FechaEditado ? { FechaEditado: previa.FechaEditado } : {}),
            ...(Array.isArray(previa.cambios) && previa.cambios.length ? { cambios: previa.cambios } : {}),
          }
        : { FechaEditado: now, cambios }),
    });
  }

  return sinUndefined({
    ...base,
    fecha_detectada: base.fecha_detectada || now,
    FechaAgregado: now,
  });
}

// Misma comprobación que useEventActions.checkIfEventAlreadyDeleted: por
// clave o por la tupla fecha/artista/municipio/hora del evento archivado.
export function yaEstaEnPapelera(registro, verbena, clave = claveDe(verbena)) {
  if (!registro) return false;
  if (registro.eventId === clave) return true;
  const d = registro.eventData;
  return Boolean(d && d.fecha === verbena.fecha && d.artista === verbena.artista
    && d.municipio === verbena.municipio && d.hora === verbena.hora);
}

export function buscarEnPapelera(registros, verbena, clave = claveDe(verbena)) {
  return (registros || []).find((r) => yaEstaEnPapelera(r, verbena, clave)) || null;
}