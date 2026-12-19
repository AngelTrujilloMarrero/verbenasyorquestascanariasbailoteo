// Admin local de verbenas: lista, busca, añade, edita, borra (con motivo),
// restaura desde el formulario y elimina copias de la papelera definitivamente.
import { claveDe } from '/activity.js';

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const hoyMenos1 = () => { const d = new Date(); d.setDate(d.getDate() - 1); return d.toISOString().slice(0, 10); };
const fechaCorta = (iso) => {
  if (!iso) return '—';
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(iso) ? `${iso}T12:00:00` : iso);
  return isNaN(d) ? '—' : d.toLocaleDateString('es-ES');
};

let verbenas = [];
let papelera = [];
let editandoClave = null;
let restaurando = null;

function mensaje(texto, tipo = '') {
  const m = $('#mensaje');
  m.textContent = texto;
  m.className = tipo;
}
async function api(ruta, opciones = {}) {
  const r = await fetch(ruta, { headers: { 'Content-Type': 'application/json' }, ...opciones });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || `HTTP ${r.status}`);
  return j;
}

function visibles() {
  const q = $('#busca').value.trim().toLowerCase();
  const isla = $('#filtro-isla').value;
  const desde = $('#solo-proximas').checked ? hoyMenos1() : '';
  return verbenas.filter((v) =>
    (!desde || String(v.fecha) >= desde) &&
    (!isla || v.isla === isla) &&
    (!q || `${v.artista} ${v.lugar} ${v.municipio} ${v.isla}`.toLowerCase().includes(q)));
}

function render() {
  const lista = visibles();
  $('#resumen').textContent = `${lista.length} verbenas visibles (de ${verbenas.length} en total).`;
  $('#filas').innerHTML = lista.length ? lista.map((v) => `
    <tr>
      <td>${esc(v.fecha)}${v.hora ? `<br><span class="origen">${esc(v.hora)}</span>` : ''}</td>
      <td>${esc(v.municipio)}<br><span class="origen">${esc(v.isla)}</span></td>
      <td><strong>${esc(v.artista)}</strong><br><span class="origen">${esc(v.origen || '')}</span>
        <br><span class="origen">Alta: ${esc(fechaCorta(v.FechaAgregado || v.fecha_detectada))} · Edición: ${esc(fechaCorta(v.FechaEditado))}</span>
        ${v.reAgregado ? '<br><span class="origen">Re-agregada</span>' : ''}</td>
      <td>${esc(v.lugar)}</td>
      <td>${v.fuente_url ? `<a href="${esc(v.fuente_url)}" target="_blank" rel="noopener">${esc(v.fuente || 'fuente')}</a>` : esc(v.fuente || '')}</td>
      <td class="acciones">
        <button class="secundario" data-editar="${esc(v.clave)}">Editar</button>
        <button class="peligro" data-borrar="${esc(v.clave)}">Borrar</button>
      </td>
    </tr>`).join('') : '<tr><td colspan="6">Sin resultados con ese filtro.</td></tr>';
}

async function cargar() {
  mensaje('Cargando verbenas…');
  try {
    const datos = await api('/api/verbenas');
    verbenas = datos.verbenas || [];
    $('#btn-papelera').textContent = `🗑 Papelera (${datos.papelera})`;
    $('#estado-conexion').innerHTML = datos.firebaseAuth
      ? 'Firebase: <b>escritura activada</b> (usuario de admin/.env.local)'
      : '<span class="mal">Firebase: solo lectura</span>';
    $('#aviso-lectura').classList.toggle('oculto', datos.firebaseAuth);
    const islas = [...new Set(verbenas.map((v) => v.isla).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'));
    const sel = $('#filtro-isla');
    const actual = sel.value;
    sel.innerHTML = '<option value="">Todas las islas</option>' + islas.map((i) => `<option>${esc(i)}</option>`).join('');
    sel.value = actual;
    render();
    if (!$('#papelera').classList.contains('oculto')) await renderPapelera();
    mensaje('');
  } catch (e) {
    mensaje(`Error al cargar: ${e.message}`, 'error');
  }
}

function rellenarFormulario(v) {
  const f = $('#form-verbena');
  for (const campo of ['fecha', 'hora', 'municipio', 'isla', 'lugar', 'artista', 'fuente', 'formato', 'fuente_url', 'estado']) {
    if (f.elements[campo]) f.elements[campo].value = v?.[campo] || (campo === 'estado' ? 'activa' : campo === 'isla' ? 'Tenerife' : '');
  }
}
function cancelarEdicion() {
  editandoClave = null;
  restaurando = null;
  $('#titulo-formulario').textContent = 'Nueva verbena';
  $('#btn-guardar').textContent = 'Añadir verbena';
  $('#btn-cancelar-edicion').classList.add('oculto');
  $('#form-verbena').reset();
  rellenarFormulario(null);
}

$('#form-verbena').addEventListener('submit', async (e) => {
  e.preventDefault();
  const cuerpo = Object.fromEntries(new FormData(e.target).entries());
  try {
    if (restaurando) {
      const destino = claveDe(cuerpo);
      if (verbenas.some((v) => v.clave === destino)
        && !confirm('Ya hay una verbena con esa fecha, lugar y artista. ¿La sustituimos por la restaurada?')) return;
      await api('/api/restaurar', {
        method: 'POST',
        body: JSON.stringify({
          clave: restaurando.clave,
          borradaEn: restaurando.borradaEn,
          eventId: restaurando.eventId,
          datos: cuerpo,
        }),
      });
      mensaje('Verbena restaurada y republicada en Firebase y en data/verbenas.json.', 'ok');
    } else if (editandoClave) {
      await api(`/api/verbenas/${encodeURIComponent(editandoClave)}`, { method: 'PUT', body: JSON.stringify(cuerpo) });
      mensaje('Verbena actualizada en Firebase y en data/verbenas.json.', 'ok');
    } else {
      await api('/api/verbenas', { method: 'POST', body: JSON.stringify(cuerpo) });
      mensaje('Verbena añadida a Firebase y a data/verbenas.json.', 'ok');
    }
    cancelarEdicion();
    await cargar();
  } catch (err) {
    mensaje(`No se pudo guardar: ${err.message}`, 'error');
  }
});
$('#btn-cancelar-edicion').addEventListener('click', cancelarEdicion);

document.addEventListener('click', async (e) => {
  const btnEditar = e.target.closest('[data-editar]');
  const btnBorrar = e.target.closest('[data-borrar]');
  if (btnEditar) {
    const v = verbenas.find((x) => x.clave === btnEditar.dataset.editar);
    if (!v) return;
    restaurando = null;
    editandoClave = v.clave;
    rellenarFormulario(v);
    $('#titulo-formulario').textContent = `Editar: ${v.fecha} · ${v.artista}`;
    $('#btn-guardar').textContent = 'Guardar cambios';
    $('#btn-cancelar-edicion').classList.remove('oculto');
    $('#formulario').scrollIntoView({ behavior: 'smooth' });
    return;
  }
  if (btnBorrar) {
    const v = verbenas.find((x) => x.clave === btnBorrar.dataset.borrar);
    if (!v) return;
    if (!confirm(`¿Borrar esta verbena?\n\n${v.fecha} · ${v.artista}\n${v.lugar} (${v.municipio})\n\nSe quitará de Firebase y de data/verbenas.json, y quedará en la papelera.`)) return;
    const motivo = prompt('Motivo del borrado (cancelada, duplicada, errónea…):', '');
    if (motivo === null) return;
    try {
      await api(`/api/verbenas/${encodeURIComponent(v.clave)}`, { method: 'DELETE', body: JSON.stringify({ motivo }) });
      mensaje(`Verbena borrada y guardada en la papelera${motivo ? ` (motivo: ${motivo})` : ''}. Pulsa «Subir a git» para publicar el JSON.`, 'ok');
      if (editandoClave === v.clave) cancelarEdicion();
      await cargar();
    } catch (err) {
      mensaje(`No se pudo borrar: ${err.message}`, 'error');
    }
  }
});

function iniciarRestauracion(entrada) {
  if (!entrada?.verbena) return;
  editandoClave = null;
  restaurando = entrada;
  rellenarFormulario(entrada.verbena);
  $('#titulo-formulario').textContent = `Restaurar: ${entrada.verbena.fecha} · ${entrada.verbena.artista}`;
  $('#btn-guardar').textContent = 'Republicar verbena';
  $('#btn-cancelar-edicion').classList.remove('oculto');
  $('#formulario').scrollIntoView({ behavior: 'smooth' });
}

async function renderPapelera() {
  const caja = $('#lista-papelera');
  try {
    ({ papelera } = await api('/api/papelera'));
    caja.innerHTML = papelera.length ? papelera.map((p, i) => `
      <div class="item-papelera">
        <span><strong>${esc(p.verbena.fecha)} · ${esc(p.verbena.artista)}</strong> — ${esc(p.verbena.lugar)} (${esc(p.verbena.municipio)})
        <br><span class="origen">borrada el ${esc(p.borradaEn)}${p.motivo ? ` · motivo: ${esc(p.motivo)}` : ''}</span></span>
        <span class="acciones">
          <button class="secundario" data-restaurar="${i}">Restaurar</button>
          <button class="peligro" data-borrar-def="${i}">Eliminar</button>
        </span>
      </div>`).join('') : '<p class="estado">Vacía.</p>';
  } catch (e) {
    caja.innerHTML = `<p class="estado">Error al leer la papelera: ${esc(e.message)}</p>`;
  }
}
$('#btn-papelera').addEventListener('click', async () => {
  const panel = $('#papelera');
  panel.classList.toggle('oculto');
  if (!panel.classList.contains('oculto')) await renderPapelera();
});
$('#lista-papelera').addEventListener('click', async (e) => {
  const btnRestaurar = e.target.closest('[data-restaurar]');
  const btnEliminar = e.target.closest('[data-borrar-def]');
  if (btnRestaurar) {
    const entrada = papelera[Number(btnRestaurar.dataset.restaurar)];
    if (!entrada) return;
    iniciarRestauracion(entrada);
    return;
  }
  if (!btnEliminar) return;
  const entrada = papelera[Number(btnEliminar.dataset.borrarDef)];
  if (!entrada) return;
  if (!confirm(`¿Eliminar DEFINITIVAMENTE esta copia de la papelera?\n\n${entrada.verbena.artista}\n${entrada.verbena.fecha} — ${entrada.verbena.municipio}\n\nEsta acción no se puede deshacer.`)) return;
  try {
    await api('/api/papelera/eliminar', {
      method: 'POST',
      body: JSON.stringify({ clave: entrada.clave, borradaEn: entrada.borradaEn, eventId: entrada.eventId }),
    });
    if (restaurando?.clave === entrada.clave && restaurando?.borradaEn === entrada.borradaEn) cancelarEdicion();
    mensaje('Copia eliminada definitivamente de la papelera.', 'ok');
    await renderPapelera();
    await cargar();
  } catch (err) {
    mensaje(`No se pudo eliminar: ${err.message}`, 'error');
  }
});

$('#btn-subir').addEventListener('click', async () => {
  if (!confirm('Esto hace commit y push de data/verbenas.json a GitHub (main).\n\n¿Seguimos?')) return;
  mensaje('Subiendo a git…');
  try {
    const r = await api('/api/subir', { method: 'POST', body: JSON.stringify({ mensaje: 'Admin: actualizar verbenas' }) });
    mensaje(r.sinCambios ? 'El JSON no tenía cambios pendientes.' : 'Publicado en GitHub (commit + push).', 'ok');
  } catch (err) {
    mensaje(`No se pudo subir: ${err.message}`, 'error');
  }
});

for (const id of ['#busca', '#filtro-isla', '#solo-proximas']) {
  $(id).addEventListener('input', render);
  $(id).addEventListener('change', render);
}
rellenarFormulario(null);
cargar();
