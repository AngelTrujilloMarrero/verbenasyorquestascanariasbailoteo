// Panel de administración de verbenas: Firebase Auth + RTDB directa (sin backend).
// Además de mantener /verbenas, registra la actividad que consume la portada:
// FechaAgregado/FechaEditado/cambios/reAgregado en cada verbena y los borrados
// (con motivo) en /eventDeletions, como hacía AdminDeBelingo.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import { getDatabase, ref, set, remove, get, push } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-database.js';
import { isoAhora, claveDe, prepararGuardado, limpiarVerbena, yaEstaEnPapelera, buscarEnPapelera } from './activity.js';

// Config pública de Firebase (NO es un secreto; la seguridad está en las reglas).
const firebaseConfig = {
  apiKey: 'AIzaSyBMufkCcKR8s3ZNg9bmMtwg-GaXsr-NRpg',
  authDomain: 'verbenasdetenerife-b9f68.firebaseapp.com',
  databaseURL: 'https://verbenasdetenerife-b9f68-default-rtdb.europe-west1.firebasedatabase.app',
  projectId: 'verbenasdetenerife-b9f68',
  appId: '1:724534975302:web:32e3998d322d3dfa61a347'
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fechaCorta = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  return isNaN(d) ? '—' : d.toLocaleDateString('es-ES');
};
// Hasta el día anterior al actual, en hora de Canarias.
const ayer = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Atlantic/Canary', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(Date.now() - 86400000));

let verbenas = [];
let eliminadas = [];
let editandoClave = null;
let restaurando = null;
let borradoPendiente = null;
let conflictoPendiente = null;
let permitirConflicto = false;

function mensaje(texto, tipo = '') {
  const m = $('#mensaje'); m.textContent = texto; m.className = tipo;
}
function visibles() {
  const q = $('#busca').value.trim().toLowerCase();
  const isla = $('#filtro-isla').value;
  const limite = $('#hasta-ayer').checked ? ayer() : '';
  return verbenas.filter((v) =>
    // Con texto en el buscador se busca en cualquier fecha; sin texto, solo hasta ayer.
    (!limite || q || String(v.fecha) <= limite) &&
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
      <td><strong>${esc(v.artista)}</strong>${v.origen ? `<br><span class="origen">${esc(v.origen)}</span>` : ''}</td>
      <td>${esc(v.lugar)}</td>
      <td>${v.fuente_url ? `<a href="${esc(v.fuente_url)}" target="_blank" rel="noopener">${esc(v.fuente || 'fuente')}</a>` : esc(v.fuente || '')}</td>
      <td class="registro">
        <span>Alta: ${esc(fechaCorta(v.FechaAgregado || (v.fecha_detectada ? `${v.fecha_detectada}T12:00:00` : '')))}</span>
        <span>Edición: ${esc(fechaCorta(v.FechaEditado))}</span>
        ${v.estado && v.estado !== 'activa' ? `<span class="etiqueta">${esc(v.estado)}</span>` : ''}
        ${v.reAgregado ? '<span class="etiqueta reagregado">Re-agregada</span>' : ''}
      </td>
      <td class="acciones">
        <button class="secundario" data-editar="${esc(v.clave)}">Editar</button>
        <button class="peligro" data-borrar="${esc(v.clave)}">Borrar</button>
      </td>
    </tr>`).join('') : '<tr><td colspan="7">Sin resultados con ese filtro.</td></tr>';
}

// Suscripción en vivo a Firebase RTDB: cualquier cambio externo aparece solo.
async function cargar() {
  try {
    const [snap, snapPapelera] = await Promise.all([
      get(ref(db, 'verbenas')),
      get(ref(db, 'eventDeletions')).catch(() => null),
    ]);
    const datos = snap.val() || {};
    verbenas = Object.entries(datos).map(([clave, v]) => ({ clave, ...v }));
    const papelera = snapPapelera?.val() || {};
    eliminadas = Object.entries(papelera).map(([id, r]) => ({ id, ...r }))
      .sort((a, b) => new Date(b.deletedAt || 0) - new Date(a.deletedAt || 0));
    // El dato local sirve para identificar las que están también en el JSON de la web.
    let locales = [];
    try { locales = await (await fetch(new URL('data-verbenas.json', import.meta.url).href)).json(); } catch {}
    const porTupla = new Map(locales.map((v) => [`${v.fecha}|${(v.lugar || '').toLowerCase()}|${(v.artista || '').toLowerCase()}`, true]));
    verbenas.forEach((v) => {
      if (porTupla.has(`${v.fecha}|${(v.lugar || '').toLowerCase()}|${(v.artista || '').toLowerCase()}`)) v.origen = 'Firebase + JSON';
    });
    const islas = [...new Set(verbenas.map((v) => v.isla).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'));
    const sel = $('#filtro-isla'); const actual = sel.value;
    sel.innerHTML = '<option value="">Todas las islas</option>' + islas.map((i) => `<option>${esc(i)}</option>`).join('');
    sel.value = actual;
    render(); renderPapelera(); mensaje('');
  } catch (e) {
    mensaje(`Error al cargar: ${e.message}`, 'error');
  }
}

function campos() {
  const hoy = isoAhora().slice(0, 10);
  const previa = restaurando?.eventData || (editandoClave ? verbenas.find((v) => v.clave === editandoClave) : null);
  const f = $('#form-verbena');
  const v = {
    fecha: f.elements.fecha.value.trim(), hora: f.elements.hora.value.trim(),
    lugar: f.elements.lugar.value.trim(), municipio: f.elements.municipio.value.trim(),
    artista: f.elements.artista.value.trim(), fuente: f.elements.fuente.value.trim(),
    fuente_url: f.elements.fuente_url.value.trim(), formato: f.elements.formato.value.trim(),
    fecha_detectada: previa?.fecha_detectada || hoy,
    estado: f.elements.estado.value, isla: f.elements.isla.value,
  };
  if (!v.fecha || !v.lugar || !v.artista) throw new Error('Faltan fecha, lugar o artista.');
  return v;
}
function rellenar(v) {
  const f = $('#form-verbena');
  for (const c of ['fecha', 'hora', 'municipio', 'isla', 'lugar', 'artista', 'fuente', 'formato', 'fuente_url', 'estado']) {
    if (f.elements[c]) f.elements[c].value = v?.[c] || (c === 'estado' ? 'activa' : c === 'isla' ? 'Tenerife' : '');
  }
}
function cancelar() {
  editandoClave = null;
  restaurando = null;
  permitirConflicto = false;
  $('#titulo-formulario').textContent = 'Nueva verbena';
  $('#btn-guardar').textContent = 'Añadir verbena';
  $('#btn-cancelar-edicion').classList.add('oculto');
  $('#form-verbena').reset(); rellenar(null);
}

function iniciarEdicion(v) {
  restaurando = null;
  editandoClave = v.clave;
  rellenar(v);
  $('#titulo-formulario').textContent = `Editar: ${v.fecha} · ${v.artista}`;
  $('#btn-guardar').textContent = 'Guardar cambios';
  $('#btn-cancelar-edicion').classList.remove('oculto');
  $('#formulario').scrollIntoView({ behavior: 'smooth' });
}

function iniciarRestauracion(id) {
  const registro = eliminadas.find((r) => r.id === id);
  if (!registro?.eventData) return;
  editandoClave = null;
  restaurando = registro;
  rellenar(registro.eventData);
  $('#titulo-formulario').textContent = `Restaurar: ${registro.eventData.fecha} · ${registro.eventData.artista}`;
  $('#btn-guardar').textContent = 'Republicar verbena';
  $('#btn-cancelar-edicion').classList.remove('oculto');
  $('#formulario').scrollIntoView({ behavior: 'smooth' });
}

$('#form-verbena').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    const datos = campos();
    const previa = restaurando?.eventData || (editandoClave ? verbenas.find((v) => v.clave === editandoClave) : null);
    const v = prepararGuardado(previa, datos, { restaurar: Boolean(restaurando) });
    const destino = claveDe(v);

    if (restaurando) {
      if (verbenas.some((x) => x.clave === destino) && !confirm('Ya hay una verbena con esa fecha, lugar y artista. ¿La sustituimos por la restaurada?')) return;
      await set(ref(db, `verbenas/${destino}`), v);
      const copias = eliminadas.filter((r) => r.id === restaurando.id || yaEstaEnPapelera(r, v, destino));
      for (const copia of copias) await remove(ref(db, `eventDeletions/${copia.id}`));
      mensaje('Verbena restaurada: aparecerá como «Re-agregado» en la portada.', 'ok');
    } else if (editandoClave) {
      await set(ref(db, `verbenas/${destino}`), v);
      if (editandoClave !== destino) await remove(ref(db, `verbenas/${editandoClave}`));
      mensaje('Verbena actualizada en Firebase. La portada mostrará los cambios.', 'ok');
    } else {
      const conflicto = buscarEnPapelera(eliminadas, v, destino);
      if (conflicto && !permitirConflicto) {
        conflictoPendiente = conflicto;
        $('#conflicto-texto').textContent = `${conflicto.eventData?.artista || v.artista} · ${conflicto.eventData?.fecha || v.fecha}`;
        $('#modal-conflicto').showModal();
        return;
      }
      await set(ref(db, `verbenas/${destino}`), v);
      mensaje('Verbena añadida a Firebase.', 'ok');
    }
    permitirConflicto = false;
    cancelar(); await cargar();
  } catch (err) { permitirConflicto = false; mensaje(`No se pudo guardar: ${err.message}`, 'error'); }
});
$('#btn-cancelar-edicion').addEventListener('click', cancelar);

// --- Papelera: borrado con motivo, restauración y borrado definitivo ---
function abrirBorrado(v) {
  if (eliminadas.some((r) => yaEstaEnPapelera(r, v, v.clave))) {
    alert('Esta verbena ya tiene una copia en la papelera. No se pueden duplicar eventos en la papelera.');
    return;
  }
  borradoPendiente = v;
  $('#borrado-resumen').textContent = `${v.artista} · ${v.fecha}${v.hora ? ` · ${v.hora}` : ''} — ${v.lugar} (${v.municipio})`;
  $('#motivo-borrado').value = '';
  $('#motivo-personalizado').value = '';
  $('#motivo-personalizado').classList.add('oculto');
  $('#modal-borrado').showModal();
}
$('#motivo-borrado').addEventListener('change', (e) => {
  $('#motivo-personalizado').classList.toggle('oculto', e.target.value !== 'Otro motivo');
});
$('#btn-cancelar-borrado').addEventListener('click', () => {
  borradoPendiente = null;
  $('#modal-borrado').close();
});
$('#btn-confirmar-borrado').addEventListener('click', async () => {
  const v = borradoPendiente;
  if (!v) return;
  const boton = $('#btn-confirmar-borrado');
  boton.disabled = true;
  try {
    const seleccion = $('#motivo-borrado').value;
    const personalizado = $('#motivo-personalizado').value.trim();
    const motivo = seleccion === 'Otro motivo' && personalizado ? personalizado : seleccion;
    const registro = {
      eventId: v.clave,
      deletedAt: isoAhora(),
      deletedBy: auth.currentUser?.email || 'admin',
      eventData: limpiarVerbena(v),
      reason: motivo || null,
    };
    await set(push(ref(db, 'eventDeletions')), registro);
    await remove(ref(db, `verbenas/${v.clave}`));
    $('#modal-borrado').close();
    borradoPendiente = null;
    mensaje(`Verbena borrada y guardada en la papelera${motivo ? ` (motivo: ${motivo})` : ''}.`, 'ok');
    if (editandoClave === v.clave) cancelar();
    await cargar();
  } catch (err) {
    mensaje(`No se pudo borrar: ${err.message}`, 'error');
  } finally {
    boton.disabled = false;
  }
});

function renderPapelera() {
  $('#btn-papelera').textContent = `🗑 Papelera (${eliminadas.length})`;
  const caja = $('#lista-papelera');
  $('#resumen-papelera').textContent = `${eliminadas.length} ${eliminadas.length === 1 ? 'verbena eliminada' : 'verbenas eliminadas'}`;
  caja.innerHTML = eliminadas.length ? eliminadas.slice(0, 10).map((r) => {
    const v = r.eventData || {};
    return `<div class="item-papelera">
      <div>
        <strong>${esc(v.fecha || '—')} · ${esc(v.artista || 'Verbena')}</strong>
        <span>${esc(v.lugar || '')}${v.municipio ? ` (${esc(v.municipio)})` : ''}</span>
        <small>Borrada: ${esc(r.deletedAt ? new Date(r.deletedAt).toLocaleString('es-ES') : '—')}${r.reason ? ` · Motivo: ${esc(r.reason)}` : ''}</small>
      </div>
      <div class="acciones">
        <button class="secundario" data-restaurar="${esc(r.id)}">Restaurar</button>
        <button class="peligro" data-borrar-def="${esc(r.id)}">Eliminar</button>
      </div>
    </div>`;
  }).join('') + (eliminadas.length > 10 ? `<p class="estado">Mostrando las últimas 10 de ${eliminadas.length}.</p>` : '')
    : '<p class="estado">Vacía.</p>';
}
$('#btn-papelera').addEventListener('click', () => $('#papelera').classList.toggle('oculto'));
$('#lista-papelera').addEventListener('click', async (e) => {
  const restaurar = e.target.closest('[data-restaurar]');
  const definitivo = e.target.closest('[data-borrar-def]');
  if (restaurar) {
    iniciarRestauracion(restaurar.dataset.restaurar);
    return;
  }
  if (!definitivo) return;
  const r = eliminadas.find((x) => x.id === definitivo.dataset.borrarDef);
  if (!r) return;
  if (!confirm(`¿Eliminar DEFINITIVAMENTE esta copia de la papelera?\n\n${r.eventData?.artista || ''}\n${r.eventData?.fecha || ''} — ${r.eventData?.municipio || ''}\n\nEsta acción no se puede deshacer.`)) return;
  try {
    await remove(ref(db, `eventDeletions/${r.id}`));
    mensaje('Copia eliminada definitivamente de la papelera.', 'ok');
    await cargar();
  } catch (err) { mensaje(`No se pudo eliminar: ${err.message}`, 'error'); }
});

// Conflicto al crear una verbena que ya está en la papelera (mismo aviso que
// EventForm.tsx): restaurarla o crearla como nueva.
$('#btn-conflicto-restaurar').addEventListener('click', () => {
  $('#modal-conflicto').close();
  if (conflictoPendiente) iniciarRestauracion(conflictoPendiente.id);
  conflictoPendiente = null;
});
$('#btn-conflicto-nuevo').addEventListener('click', () => {
  $('#modal-conflicto').close();
  conflictoPendiente = null;
  permitirConflicto = true;
  $('#form-verbena').requestSubmit();
});
$('#btn-conflicto-cancelar').addEventListener('click', () => {
  conflictoPendiente = null;
  $('#modal-conflicto').close();
});

document.addEventListener('click', async (e) => {
  const editar = e.target.closest('[data-editar]');
  const borrar = e.target.closest('[data-borrar]');
  if (editar) {
    const v = verbenas.find((x) => x.clave === editar.dataset.editar); if (!v) return;
    iniciarEdicion(v);
    return;
  }
  if (borrar) {
    const v = verbenas.find((x) => x.clave === borrar.dataset.borrar); if (!v) return;
    abrirBorrado(v);
  }
});

for (const id of ['#busca', '#filtro-isla', '#hasta-ayer']) {
  $(id).addEventListener('input', render); $(id).addEventListener('change', render);
}
$('#btn-entrar').addEventListener('click', async () => {
  $('#error-login').textContent = '';
  try { await signInWithEmailAndPassword(auth, $('#email').value.trim(), $('#password').value); }
  catch (e) { $('#error-login').textContent = e.message; }
});
$('#btn-salir').addEventListener('click', async () => { await signOut(auth); });

onAuthStateChanged(auth, (user) => {
  if (user) {
    $('#login').classList.add('oculto'); $('#contenido').classList.remove('oculto');
    $('#btn-salir').classList.remove('oculto');
    $('#estado').textContent = `Sesión: ${user.email}`;
    cargar();
  } else {
    $('#login').classList.remove('oculto'); $('#contenido').classList.add('oculto');
    $('#btn-salir').classList.add('oculto'); $('#estado').textContent = 'Sin sesión';
    verbenas = []; eliminadas = [];
  }
});
rellenar(null);