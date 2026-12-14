// Panel de administración de verbenas: Firebase Auth + RTDB directa (sin backend).
// Las reglas de la base de datos permiten escribir solo al usuario admin.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import { getDatabase, ref, set, remove, get } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-database.js';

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
// Hasta el día anterior al actual, en hora de Canarias.
const ayer = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Atlantic/Canary', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(Date.now() - 86400000));

let verbenas = [];
let editandoClave = null;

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
      <td class="acciones">
        <button class="secundario" data-editar="${esc(v.clave)}">Editar</button>
        <button class="peligro" data-borrar="${esc(v.clave)}">Borrar</button>
      </td>
    </tr>`).join('') : '<tr><td colspan="6">Sin resultados con ese filtro.</td></tr>';
}

// Suscripción en vivo a Firebase RTDB: cualquier cambio externo aparece solo.
async function cargar() {
  try {
    const snap = await get(ref(db, 'verbenas'));
    const datos = snap.val() || {};
    verbenas = Object.entries(datos).map(([clave, v]) => ({ clave, ...v }));
    // El dato local sirve para identificar las que están también en el JSON de la web.
    let locales = [];
    try { locales = await (await fetch('/data-verbenas.json')).json(); } catch {}
    const porTupla = new Map(locales.map((v) => [`${v.fecha}|${(v.lugar||'').toLowerCase()}|${(v.artista||'').toLowerCase()}`, true]));
    verbenas.forEach((v) => {
      if (porTupla.has(`${v.fecha}|${(v.lugar||'').toLowerCase()}|${(v.artista||'').toLowerCase()}`)) v.origen = 'Firebase + JSON';
    });
    const islas = [...new Set(verbenas.map((v) => v.isla).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'));
    const sel = $('#filtro-isla'); const actual = sel.value;
    sel.innerHTML = '<option value="">Todas las islas</option>' + islas.map((i) => `<option>${esc(i)}</option>`).join('');
    sel.value = actual;
    render(); mensaje('');
  } catch (e) {
    mensaje(`Error al cargar: ${e.message}`, 'error');
  }
}

const slug = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const claveDe = (v) => [v.fecha, slug(v.lugar), slug(v.artista)].filter(Boolean).join('-');
function campos() {
  const hoy = new Date().toISOString().slice(0, 10);
  const f = $('#form-verbena');
  const v = {
    fecha: f.elements.fecha.value.trim(), hora: f.elements.hora.value.trim(),
    lugar: f.elements.lugar.value.trim(), municipio: f.elements.municipio.value.trim(),
    artista: f.elements.artista.value.trim(), fuente: f.elements.fuente.value.trim(),
    fuente_url: f.elements.fuente_url.value.trim(), formato: f.elements.formato.value.trim(),
    fecha_detectada: hoy, estado: f.elements.estado.value, isla: f.elements.isla.value,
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
  $('#titulo-formulario').textContent = 'Nueva verbena';
  $('#btn-guardar').textContent = 'Añadir verbena';
  $('#btn-cancelar-edicion').classList.add('oculto');
  $('#form-verbena').reset(); rellenar(null);
}

$('#form-verbena').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    const v = campos();
    const destino = claveDe(v);
    if (editandoClave && editandoClave !== destino) await remove(ref(db, `verbenas/${editandoClave}`));
    await set(ref(db, `verbenas/${destino}`), v);
    mensaje(editandoClave ? 'Verbena actualizada en Firebase.' : 'Verbena añadida a Firebase.', 'ok');
    cancelar(); await cargar();
  } catch (err) { mensaje(`No se pudo guardar: ${err.message}`, 'error'); }
});
$('#btn-cancelar-edicion').addEventListener('click', cancelar);

document.addEventListener('click', async (e) => {
  const editar = e.target.closest('[data-editar]');
  const borrar = e.target.closest('[data-borrar]');
  if (editar) {
    const v = verbenas.find((x) => x.clave === editar.dataset.editar); if (!v) return;
    editandoClave = v.clave; rellenar(v);
    $('#titulo-formulario').textContent = `Editar: ${v.fecha} · ${v.artista}`;
    $('#btn-guardar').textContent = 'Guardar cambios';
    $('#btn-cancelar-edicion').classList.remove('oculto');
    $('#formulario').scrollIntoView({ behavior: 'smooth' }); return;
  }
  if (borrar) {
    const v = verbenas.find((x) => x.clave === borrar.dataset.borrar); if (!v) return;
    if (!confirm(`¿Borrar esta verbena de Firebase?\n\n${v.fecha} · ${v.artista}\n${v.lugar} (${v.municipio})`)) return;
    const motivo = prompt('Motivo del borrado (cancelada, duplicada, errónea…):', '');
    if (motivo === null) return;
    try {
      await remove(ref(db, `verbenas/${encodeURIComponent(v.clave)}`));
      mensaje(`Verbena borrada de Firebase${motivo ? ` (motivo: ${motivo})` : ''}.`, 'ok');
      if (editandoClave === v.clave) cancelar(); await cargar();
    } catch (err) { mensaje(`No se pudo borrar: ${err.message}`, 'error'); }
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
    verbenas = [];
  }
});
rellenar(null);
