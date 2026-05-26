/* Sis-HI — Vanilla JS + Tailwind pastel + API Java 17 */

const state = {
  constants: { cargos: [], turnos: [], salones: [] },
  tab: 'dashboard',
  maestros: [],
  asignaciones: [],
  encuentros: [],
  editingEncuentro: null,
  dashSalonFiltro: '',
  dashFechaFiltro: '',
  encFechaFiltro: '',
  asigSalonSeleccionado: ''
};

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

function hoyISO() {
  return new Date().toISOString().slice(0, 10);
}

function esHoy(fecha) {
  return fecha === hoyISO();
}

function fechaFiltroActual(tipo) {
  const key = tipo === 'enc' ? 'encFechaFiltro' : 'dashFechaFiltro';
  if (!state[key]) state[key] = hoyISO();
  return state[key];
}

function encuentrosOrdenados() {
  return [...state.encuentros].sort((a, b) => b.fecha.localeCompare(a.fecha));
}

function filtroFechaHtml(id, valor, extraClass = '') {
  const display = CalendarPicker.formatDisplay(valor);
  return `
    <div class="card-pastel p-3 mb-4 ${extraClass}">
      <label class="text-[10px] font-bold text-stone-500 uppercase block mb-1">Fecha</label>
      <div class="flex flex-wrap items-center gap-2">
        <input type="hidden" id="${id}" value="${escapeHtml(valor)}" />
        <input type="text" id="${id}-display" readonly value="${escapeHtml(display)}"
          class="fecha-display-input flex-1 min-w-0 px-3 py-2 text-sm border border-hi-blue-pastel rounded-lg" />
        <button type="button" class="btn-open-calendar px-3 py-2 text-lg rounded-lg border border-hi-blue-pastel bg-hi-blue-pastel touch-target"
          data-input-id="${id}" aria-label="Abrir calendario" title="Calendario">📅</button>
        <button type="button" class="btn-hoy-fecha px-3 py-2 text-xs font-bold bg-hi-yellow-pastel text-hi-purple rounded-lg border border-hi-yellow" data-target="${id}">Hoy</button>
      </div>
    </div>`;
}

/** Maestro y Maestro Apoyo: mismos permisos de edición en salón asignado. */
function puedeEditarEncuentro(e) {
  if (Auth.isCoordinador()) return false;
  if (!Auth.canGestionarClase()) return false;
  if (!e) return true;
  return e.editable !== false && esHoy(e.fecha);
}

let toastTimer = null;

function ocultarToast() {
  const root = $('#toast-root');
  if (!root) return;
  const el = $('.toast', root);
  if (el) el.classList.remove('toast-visible');
  setTimeout(() => { root.innerHTML = ''; }, 280);
}

function mostrarToast(texto, tipo = 'success') {
  const root = $('#toast-root');
  if (!root) return;
  if (toastTimer) clearTimeout(toastTimer);
  const icon = tipo === 'error' ? '!' : '✓';
  root.innerHTML = `
    <div class="toast toast-${tipo}" role="status">
      <span class="toast-icon" aria-hidden="true">${icon}</span>
      <p class="toast-text">${escapeHtml(texto)}</p>
      <button type="button" class="toast-close touch-target" aria-label="Cerrar">✕</button>
    </div>`;
  const el = $('.toast', root);
  requestAnimationFrame(() => el?.classList.add('toast-visible'));
  $('.toast-close', root).onclick = ocultarToast;
  toastTimer = setTimeout(ocultarToast, 4500);
}

function notificarExito(texto) {
  mostrarToast(texto, 'success');
}

function notificarError(texto) {
  mostrarToast(texto, 'error');
}

function escapeHtml(s) {
  if (s == null) return '';
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function fullName(p) {
  return [p.nombre, p.apellido || p.apellidos].filter(Boolean).join(' ').trim();
}

function estudianteNombre(s) {
  if (s.apellidos) return fullName(s);
  return (s.nombre || '').trim();
}

function ninoEncFormFields(prefix, s = {}) {
  return `
    <div class="space-y-2 text-sm">
      <div class="grid grid-cols-2 gap-2">
        <div><label class="text-[10px] font-bold text-stone-500 uppercase">Nombres *</label>
          <input id="${prefix}-nombre" required value="${escapeHtml(s.nombre || '')}" class="w-full px-2 py-2 border border-pastel-lavender rounded-lg bg-pastel-cream" /></div>
        <div><label class="text-[10px] font-bold text-stone-500 uppercase">Apellidos *</label>
          <input id="${prefix}-apellidos" required value="${escapeHtml(s.apellidos || '')}" class="w-full px-2 py-2 border border-pastel-lavender rounded-lg bg-pastel-cream" /></div>
      </div>
      <div class="grid grid-cols-2 gap-2">
        <div><label class="text-[10px] font-bold text-stone-500 uppercase">Nombre padre</label>
          <input id="${prefix}-padre-nombre" value="${escapeHtml(s.padreNombre || '')}" class="w-full px-2 py-2 border border-pastel-lavender rounded-lg bg-pastel-cream" /></div>
        <div><label class="text-[10px] font-bold text-stone-500 uppercase">Apellidos padres</label>
          <input id="${prefix}-padre-apellidos" value="${escapeHtml(s.padreApellidos || '')}" class="w-full px-2 py-2 border border-pastel-lavender rounded-lg bg-pastel-cream" /></div>
      </div>
      <div class="grid grid-cols-2 gap-2">
        <div><label class="text-[10px] font-bold text-stone-500 uppercase">Teléfono</label>
          <input id="${prefix}-telefono" type="tel" value="${escapeHtml(s.telefono || '')}" class="w-full px-2 py-2 border border-pastel-lavender rounded-lg bg-pastel-cream" /></div>
        <div><label class="text-[10px] font-bold text-stone-500 uppercase">Nº ficha</label>
          <input id="${prefix}-ficha" value="${escapeHtml(s.numeroFicha || '')}" class="w-full px-2 py-2 border border-pastel-lavender rounded-lg bg-pastel-cream" /></div>
      </div>
      <div class="grid grid-cols-2 gap-2">
        <div><label class="text-[10px] font-bold text-stone-500 uppercase">Hora llegada</label>
          <input id="${prefix}-llegada" type="time" value="${s.llegada || '08:00'}" class="w-full px-2 py-2 border border-pastel-lavender rounded-lg bg-pastel-cream" /></div>
        <div><label class="text-[10px] font-bold text-stone-500 uppercase">Hora salida</label>
          <input id="${prefix}-salida" type="time" value="${s.salida || '12:00'}" class="w-full px-2 py-2 border border-pastel-lavender rounded-lg bg-pastel-cream" /></div>
      </div>
    </div>`;
}

function salonesParaMaestro(maestroId) {
  if (Auth.isCoordinador()) return state.constants.salones || [];
  const mid = maestroId || Auth.session()?.maestroId;
  const asignados = state.asignaciones.find(a => a.maestroId === mid)?.salones || [];
  if (asignados.length) return asignados;
  return state.constants.salones || [];
}

function buildRegistroNinoId(salon, turno, nombre, apellidos) {
  const slug = (s) => String(s || '').trim().toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/(^-+)|(-+$)/g, '');
  return [slug(salon), slug(turno), slug(nombre), slug(apellidos)].filter(Boolean).join('_');
}

function aplicarRegistroIds(estudiantes, salon, turno) {
  return estudiantes.map(s => ({
    ...s,
    ninoId: buildRegistroNinoId(salon, turno, s.nombre, s.apellidos)
  }));
}

function salonDefaultParaMaestro(maestroId, preferido) {
  const opts = salonesParaMaestro(maestroId);
  if (preferido && opts.includes(preferido)) return preferido;
  return opts[0] || state.constants.salones?.[0] || '';
}

function readNinoEncForm(prefix) {
  const nombre = $(`#${prefix}-nombre`).value.trim();
  const apellidos = $(`#${prefix}-apellidos`).value.trim();
  if (!nombre || !apellidos) return null;
  return {
    nombre,
    apellidos,
    padreNombre: $(`#${prefix}-padre-nombre`).value.trim(),
    padreApellidos: $(`#${prefix}-padre-apellidos`).value.trim(),
    telefono: $(`#${prefix}-telefono`).value.trim(),
    numeroFicha: $(`#${prefix}-ficha`).value.trim(),
    llegada: $(`#${prefix}-llegada`).value,
    salida: $(`#${prefix}-salida`).value
  };
}

function showModal(title, bodyHtml, bottomSheet = true) {
  const root = $('#modal-root');
  root.innerHTML = `
    <div class="modal-backdrop" id="modal-close-bg">
      <div class="modal-panel ${bottomSheet ? 'animate-slide-up' : ''}" role="dialog">
        <div class="flex justify-between items-center p-3 border-b border-pastel-lavender sticky top-0 bg-pastel-cream">
          <h3 class="text-sm font-bold">${escapeHtml(title)}</h3>
          <button type="button" class="p-2 bg-pastel-lavender rounded-full touch-target" id="modal-x">✕</button>
        </div>
        <div class="p-4">${bodyHtml}</div>
      </div>
    </div>`;
  const close = () => { root.innerHTML = ''; };
  $('#modal-x').onclick = close;
  $('#modal-close-bg').onclick = (e) => { if (e.target.id === 'modal-close-bg') close(); };
  return close;
}

function showChangePasswordScreen() {
  $('#login-screen').classList.add('view-hidden');
  $('#app-screen').classList.add('view-hidden');
  $('#change-password-screen').classList.remove('view-hidden');
}

async function afterAuth(res) {
  Auth.save(res);
  if (res.debeCambiarPassword) {
    showChangePasswordScreen();
  } else {
    await bootApp();
  }
}

// --- INIT ---
document.addEventListener('DOMContentLoaded', async () => {
  if (Auth.session() && API.token()) {
    if (Auth.mustChangePassword()) showChangePasswordScreen();
    else await bootApp();
  } else {
    $('#login-screen').classList.remove('view-hidden');
  }

  $('#login-form').onsubmit = async (e) => {
    e.preventDefault();
    const err = $('#login-error');
    err.classList.add('hidden');
    try {
      const res = await API.post('/auth/login', {
        usuario: $('#login-usuario').value.trim(),
        password: $('#login-password').value
      });
      await afterAuth(res);
    } catch (ex) {
      err.textContent = ex.message;
      err.classList.remove('hidden');
    }
  };

  $('#change-password-form').onsubmit = async (e) => {
    e.preventDefault();
    const err = $('#change-password-error');
    err.classList.add('hidden');
    const nueva = $('#cp-nueva').value;
    const confirmar = $('#cp-confirmar').value;
    if (nueva !== confirmar) {
      err.textContent = 'Las contraseñas nuevas no coinciden';
      err.classList.remove('hidden');
      return;
    }
    if (nueva.length < 6) {
      err.textContent = 'La nueva contraseña debe tener al menos 6 caracteres';
      err.classList.remove('hidden');
      return;
    }
    try {
      await API.post('/auth/cambiar-password', {
        passwordActual: $('#cp-actual').value,
        passwordNueva: nueva
      });
      notificarExito('Contraseña actualizada correctamente');
      Auth.setPasswordChanged();
      $('#change-password-screen').classList.add('view-hidden');
      $('#change-password-form').reset();
      await bootApp();
    } catch (ex) {
      err.textContent = ex.message;
      err.classList.remove('hidden');
    }
  };
});

async function bootApp() {
  $('#login-screen').classList.add('view-hidden');
  $('#app-screen').classList.remove('view-hidden');
  const s = Auth.session();
  $('#nav-cargo').textContent = s.cargo;
  $('#btn-logout').onclick = () => Auth.logout();

  state.dashFechaFiltro = hoyISO();
  state.encFechaFiltro = hoyISO();
  state.constants = await API.get('/constants');
  await refreshData();
  buildNav();
  render();
}

async function refreshData() {
  const promises = [];
  let idx = 0;

  if (Auth.canViewEncuentros()) {
    const fechaEnc = fechaFiltroActual('enc');
    promises.push(API.get('/encuentros?fecha=' + encodeURIComponent(fechaEnc)));
    idx++;
  } else {
    state.encuentros = [];
  }

  if (Auth.isCoordinador()) {
    promises.push(API.get('/maestros'));
  } else {
    state.maestros = [];
  }

  if (Auth.isCoordinador() || Auth.isMaestro()) {
    promises.push(API.get('/asignaciones'));
  } else {
    state.asignaciones = [];
  }

  const results = await Promise.all(promises);
  let i = 0;
  if (Auth.canViewEncuentros()) state.encuentros = results[i++];
  if (Auth.isCoordinador()) state.maestros = results[i++];
  if (Auth.isCoordinador() || Auth.isMaestro()) state.asignaciones = results[i];
}

function buildNav() {
  const tabs = [{ id: 'dashboard', label: 'Inicio' }];
  if (Auth.canViewEncuentros()) tabs.push({ id: 'encuentros', label: 'Encuentros' });
  if (Auth.isCoordinador()) {
    tabs.push({ id: 'maestros', label: 'Maestros' }, { id: 'asignaciones', label: 'Salones' });
  }

  const bottom = tabs.slice(0, 5);
  const overflow = tabs.slice(5);
  const nav = $('#bottom-nav');
  nav.innerHTML = bottom.map(t => `
    <button type="button" data-tab="${t.id}" class="flex-1 flex flex-col items-center py-2 text-[10px] font-medium touch-target nav-tab ${state.tab === t.id ? 'nav-active font-bold' : 'text-stone-500'}">
      <span class="text-lg">${iconFor(t.id)}</span>${t.label}
    </button>`).join('');

  $$('.nav-tab', nav).forEach(btn => {
    btn.onclick = () => {
      state.tab = btn.dataset.tab;
      state.editingEncuentro = null;
      if (btn.dataset.tab === 'encuentros') state.encFechaFiltro = hoyISO();
      if (btn.dataset.tab === 'dashboard' && Auth.canViewDashboardGlobal()) state.dashFechaFiltro = hoyISO();
      buildNav();
      render();
    };
  });

  const menu = $('#overflow-menu');
  if (overflow.length) {
    menu.classList.remove('hidden');
    menu.innerHTML = overflow.map(t => `
      <button type="button" data-tab="${t.id}" class="w-full text-left px-3 py-2 text-sm rounded-lg overflow-tab ${state.tab === t.id ? 'bg-white/25' : ''}">${t.label}</button>`).join('');
    $$('.overflow-tab', menu).forEach(btn => {
      btn.onclick = () => {
        state.tab = btn.dataset.tab;
        state.editingEncuentro = null;
        if (btn.dataset.tab === 'encuentros') state.encFechaFiltro = hoyISO();
        if (btn.dataset.tab === 'dashboard' && Auth.isCoordinador()) state.dashFechaFiltro = hoyISO();
        buildNav();
        render();
      };
    });
  } else {
    menu.classList.add('hidden');
  }
}

function iconFor(id) {
  const m = { dashboard: '🏠', encuentros: '📅', maestros: '👥', asignaciones: '📚' };
  return m[id] || '•';
}

function render() {
  const main = $('#main-content');
  if (state.editingEncuentro !== null || state.editingEncuentro === 'new') {
    main.innerHTML = renderEncuentroEditor();
    bindEncuentroEditor();
    return;
  }
  switch (state.tab) {
    case 'dashboard': renderDashboard(); return;
    case 'maestros': main.innerHTML = renderMaestros(); bindMaestros(); break;
    case 'asignaciones': main.innerHTML = renderAsignaciones(); bindAsignaciones(); break;
    case 'encuentros': main.innerHTML = renderEncuentrosList(); bindEncuentrosList(); break;
    default: renderDashboard();
  }
}

function bindFiltroFecha(inputId, stateKey, onChange) {
  window.__sishiStateSet = (key, val) => { state[key] = val; };
  CalendarPicker.bindInput(inputId, stateKey, onChange);
}

async function cargarEncuentrosPorFecha() {
  const fecha = fechaFiltroActual('enc');
  state.encuentros = await API.get('/encuentros?fecha=' + encodeURIComponent(fecha));
}

// --- DASHBOARD ---
async function renderDashboard() {
  const esVistaGlobal = Auth.canViewDashboardGlobal();
  const esMaestro = Auth.isMaestro();
  const fechaDash = esVistaGlobal ? fechaFiltroActual('dash') : hoyISO();

  let stats = { totalEncuentros: 0, totalEstudiantesEnEncuentros: 0, porEdad: {} };
  try {
    stats = await API.get('/dashboard?fecha=' + encodeURIComponent(fechaDash));
  } catch (_) { /* */ }

  const main = $('#main-content');
  const salones = Object.keys(stats.porEdad || {});
  const filtro = state.dashSalonFiltro;
  const totalMostrar = filtro
    ? (stats.porEdad[filtro] || 0)
    : (stats.totalEstudiantesEnEncuentros || 0);
  const fechaLabel = esHoy(fechaDash) ? 'Hoy' : escapeHtml(fechaDash);

  let html = `
    <h1 class="text-xl font-bold text-stone-700 mb-2">Inicio</h1>
    <p class="text-sm text-stone-500 mb-4">Hola, <strong>${escapeHtml(Auth.session().usuario)}</strong></p>`;

  if (esVistaGlobal) {
    html += filtroFechaHtml('dash-fecha-filtro', fechaDash);
    html += `
    <div class="card-pastel p-5 mb-4 text-center">
      <p class="text-xs text-stone-500 uppercase tracking-wide">Niños en encuentros · ${fechaLabel}</p>
      <p class="text-4xl font-bold text-hi-blue mt-1" id="dash-total">${totalMostrar}</p>
      <p class="text-[10px] text-stone-400 mt-1">${filtro ? 'Salón: ' + escapeHtml(filtro) : 'Todos los salones'}</p>
    </div>
    <div class="card-pastel p-4">
      <h3 class="text-xs font-bold uppercase text-stone-500 mb-3">Niños por salón</h3>
      <div class="grid grid-cols-3 gap-2" id="dash-grid-salones">
        <button type="button" data-salon="" class="dash-salon-btn text-center p-2 rounded-lg border transition ${!filtro ? 'salon-card-active' : 'bg-pastel-cream border-pastel-lavender hover:bg-pastel-lavender/30'}">
          <span class="text-[10px] text-stone-500 block font-bold">Todos</span>
          <span class="text-lg font-bold text-hi-blue">${stats.totalEstudiantesEnEncuentros || 0}</span>
        </button>
        ${salones.map(s => `
          <button type="button" data-salon="${escapeHtml(s)}" class="dash-salon-btn text-center p-2 rounded-lg border transition ${filtro === s ? 'salon-card-active' : 'bg-pastel-cream border-pastel-lavender hover:bg-pastel-lavender/30'}">
            <span class="text-[10px] text-stone-500 block">${escapeHtml(s)}</span>
            <span class="text-lg font-bold text-hi-blue">${stats.porEdad[s] || 0}</span>
          </button>`).join('')}
      </div>
    </div>
    <p class="text-xs text-stone-400 mt-4 text-center">Solo los maestros registran asistencia en sus salones.</p>`;
  } else if (esMaestro) {
    html += `
    <div class="card-pastel p-5 mb-4 text-center">
      <p class="text-xs text-stone-500 uppercase tracking-wide">Asistencia de hoy · ${fechaLabel}</p>
      <p class="text-4xl font-bold text-hi-blue mt-1">${totalMostrar}</p>
      <p class="text-[10px] text-stone-400 mt-1">niño(s) registrados hoy en mis salones</p>
    </div>
    <button type="button" id="dash-nuevo" class="w-full py-3 btn-mint font-bold rounded-xl mb-4 touch-target shadow-sm">+ Tomar asistencia</button>
    <div class="card-pastel p-4">
      <h3 class="text-xs font-bold uppercase text-stone-500 mb-3">Por salón asignado</h3>
      <div class="grid grid-cols-2 gap-2">
        ${salones.map(s => `
          <div class="text-center p-3 bg-pastel-mint/40 rounded-lg border border-pastel-mint">
            <span class="text-[10px] text-stone-500 block">${escapeHtml(s)}</span>
            <span class="text-xl font-bold text-pastel-mint-dark">${stats.porEdad[s] || 0}</span>
          </div>`).join('') || '<p class="text-sm text-stone-400 col-span-2 text-center">Sin salones asignados</p>'}
      </div>
    </div>`;
  } else {
    html += `<div class="card-pastel p-6 text-center text-sm text-stone-500">Bienvenido al sistema de asistencias.</div>`;
  }

  main.innerHTML = html;

  if (esVistaGlobal) {
    bindFiltroFecha('dash-fecha-filtro', 'dashFechaFiltro', () => {
      state.dashSalonFiltro = '';
      renderDashboard();
    });
  }

  $$('.dash-salon-btn').forEach(btn => {
    btn.onclick = () => {
      state.dashSalonFiltro = btn.dataset.salon || '';
      renderDashboard();
    };
  });
  $('#dash-nuevo')?.addEventListener('click', () => {
    state.tab = 'encuentros';
    state.encFechaFiltro = hoyISO();
    state.editingEncuentro = 'new';
    render();
  });
}

// --- MAESTROS (listado + modal) ---
function maestroFormHtml(m = null) {
  const esEdicion = !!m?.id;
  return `
    <form id="form-maestro" class="space-y-3">
      <input type="hidden" id="maestro-id" value="${escapeHtml(m?.id || '')}" />
      <input type="hidden" id="maestro-usuario-id" value="${escapeHtml(m?.usuarioId || '')}" />
      <p class="text-[10px] font-bold text-stone-500 uppercase">Datos personales</p>
      <div class="grid grid-cols-2 gap-2">
        <input id="maestro-nombre" required placeholder="Nombre *" value="${escapeHtml(m?.nombre || '')}" class="px-3 py-2 text-sm border border-hi-blue-pastel rounded-lg bg-hi-cream" />
        <input id="maestro-apellido" required placeholder="Apellido *" value="${escapeHtml(m?.apellido || '')}" class="px-3 py-2 text-sm border border-hi-blue-pastel rounded-lg bg-hi-cream" />
        <input id="maestro-edad" type="number" placeholder="Edad" value="${m?.edad || ''}" class="px-3 py-2 text-sm border border-hi-blue-pastel rounded-lg bg-hi-cream" />
        <input id="maestro-red" placeholder="Red" value="${escapeHtml(m?.red || '')}" class="px-3 py-2 text-sm border border-hi-blue-pastel rounded-lg bg-hi-cream" />
      </div>
      <select id="maestro-cargo" class="w-full px-3 py-2 text-sm border border-hi-blue-pastel rounded-lg bg-hi-cream">
        ${state.constants.cargos.map(c => `<option ${m?.cargo === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
      </select>
      <p class="text-[10px] font-bold text-stone-500 uppercase pt-2 border-t border-hi-blue-pastel">Acceso a la app</p>
      <input id="maestro-login" required placeholder="Usuario de sesión *" value="${escapeHtml(m?.usuarioLogin || '')}" class="w-full px-3 py-2 text-sm border border-hi-blue-pastel rounded-lg bg-hi-cream" />
      <input id="maestro-pass" type="password" placeholder="${esEdicion ? 'Nueva contraseña (opcional)' : 'Contraseña *'}" class="w-full px-3 py-2 text-sm border border-hi-blue-pastel rounded-lg bg-hi-cream" />
      <label class="flex items-start gap-2 text-sm cursor-pointer">
        <input type="checkbox" id="maestro-pass-temporal" class="mt-1 w-4 h-4 accent-hi-blue" />
        <span>Contraseña temporal <span class="text-stone-400 text-xs block">El usuario deberá cambiarla al iniciar sesión</span></span>
      </label>
      <select id="maestro-estado" class="w-full px-3 py-2 text-sm border border-hi-blue-pastel rounded-lg bg-hi-cream">
        <option value="activo" ${(!m || m.estado === 'activo') ? 'selected' : ''}>Activo</option>
        <option value="inactivo" ${m?.estado === 'inactivo' ? 'selected' : ''}>Inactivo</option>
      </select>
      <button type="submit" class="w-full py-2.5 btn-primary font-bold rounded-lg text-sm touch-target">${esEdicion ? 'Guardar cambios' : 'Agregar maestro'}</button>
    </form>`;
}

function openMaestroModal(maestro = null) {
  const esEdicion = !!maestro?.id;
  const close = showModal(esEdicion ? 'Editar maestro' : 'Agregar maestro', maestroFormHtml(maestro), true);
  const form = $('#form-maestro');
  form.onsubmit = async (e) => {
    e.preventDefault();
    const body = {
      nombre: $('#maestro-nombre').value.trim(),
      apellido: $('#maestro-apellido').value.trim(),
      edad: parseInt($('#maestro-edad').value, 10) || 0,
      red: $('#maestro-red').value.trim(),
      cargo: $('#maestro-cargo').value,
      usuarioLogin: $('#maestro-login').value.trim(),
      password: $('#maestro-pass').value,
      passwordTemporal: $('#maestro-pass-temporal').checked,
      estado: $('#maestro-estado').value,
      usuarioId: $('#maestro-usuario-id').value || null
    };
    const id = $('#maestro-id').value;
    if (!id && !body.password) {
      return notificarError('Debe asignar una contraseña para el nuevo usuario');
    }
    if (body.password && body.passwordTemporal && body.password.length < 6) {
      return notificarError('La contraseña debe tener al menos 6 caracteres');
    }
    try {
      if (id) await API.put('/maestros/' + id, body);
      else await API.post('/maestros', body);
      notificarExito(id ? 'El maestro se ha actualizado con éxito' : 'El maestro se ha registrado con éxito');
      close();
      await refreshData();
      render();
    } catch (ex) {
      notificarError(ex.message);
    }
  };
}

function renderMaestros() {
  return `
    <div class="flex justify-between items-center mb-4">
      <h1 class="text-xl font-bold">Maestros</h1>
      <button type="button" id="btn-agregar-maestro" class="px-3 py-2 btn-primary text-sm font-bold rounded-lg touch-target">+ Agregar</button>
    </div>
    <ul class="card-pastel divide-y" id="lista-maestros">
      ${state.maestros.map(m => `
        <li class="p-3 flex justify-between items-center gap-2">
          <div class="min-w-0">
            <p class="font-bold text-sm">${escapeHtml(fullName(m))}</p>
            <p class="text-xs text-stone-500">${escapeHtml(m.cargo)} · ${m.edad || '-'} años</p>
            ${m.usuarioLogin ? `<p class="text-[10px] text-hi-blue">@${escapeHtml(m.usuarioLogin)} · ${escapeHtml(m.estado || 'activo')}</p>` : '<p class="text-[10px] text-hi-pink">Sin acceso</p>'}
          </div>
          <div class="flex gap-1 shrink-0">
            <button type="button" class="btn-edit-maestro p-2 text-hi-blue bg-hi-blue-pastel rounded-lg touch-target" data-id="${m.id}" title="Editar">✎</button>
            <button type="button" class="btn-del-maestro p-2 text-hi-pink bg-hi-pink-pastel rounded-lg touch-target" data-id="${m.id}" title="Eliminar">🗑</button>
          </div>
        </li>`).join('') || '<li class="p-6 text-center text-sm text-stone-500">No hay maestros registrados</li>'}
    </ul>`;
}

function bindMaestros() {
  $('#btn-agregar-maestro').onclick = () => openMaestroModal(null);
  $$('.btn-edit-maestro').forEach(b => b.onclick = () => {
    const m = state.maestros.find(x => x.id === b.dataset.id);
    if (m) openMaestroModal(m);
  });
  $$('.btn-del-maestro').forEach(b => b.onclick = async () => {
    try {
      await API.delete('/maestros/' + b.dataset.id);
      notificarExito('El maestro se ha eliminado con éxito');
      await refreshData();
      render();
    } catch (ex) {
      notificarError(ex.message);
    }
  });
}

function maestroIdPorSalon(salon) {
  for (const a of state.asignaciones) {
    if ((a.salones || []).includes(salon)) return a.maestroId;
  }
  return '';
}

function nombreMaestroPorId(id) {
  if (!id) return null;
  const m = state.maestros.find(x => x.id === id);
  return m ? fullName(m) : null;
}

// --- ASIGNACIONES (por salón) ---
function renderAsignaciones() {
  const salones = state.constants.salones || [];
  if (!state.asigSalonSeleccionado && salones.length) {
    state.asigSalonSeleccionado = salones[0];
  }
  const salonActivo = state.asigSalonSeleccionado;
  const maestroActual = maestroIdPorSalon(salonActivo);
  const nombreActual = nombreMaestroPorId(maestroActual);

  return `
    <h1 class="text-xl font-bold mb-1">Asignar salones</h1>
    <p class="text-xs text-stone-500 mb-4">Seleccione un salón y asigne o cambie el maestro</p>
    <ul class="card-pastel divide-y mb-4" id="lista-salones-asig">
      ${salones.map(s => {
        const mid = maestroIdPorSalon(s);
        const nombre = nombreMaestroPorId(mid);
        return `
        <li>
          <button type="button" data-salon="${escapeHtml(s)}" class="asig-salon-item w-full text-left p-3 flex justify-between items-center gap-2 transition ${s === salonActivo ? 'salon-card-active' : 'hover:bg-pastel-lavender/20'}">
            <div>
              <p class="font-bold text-sm">${escapeHtml(s)}</p>
              <p class="text-[10px] text-stone-500">${nombre ? escapeHtml(nombre) : 'Sin maestro asignado'}</p>
            </div>
            <span class="text-pastel-lavender-dark text-xs">${s === salonActivo ? '●' : ''}</span>
          </button>
        </li>`;
      }).join('')}
    </ul>
    <div id="panel-asig-maestro" class="card-pastel p-4">
      <h3 class="text-sm font-bold mb-1">${escapeHtml(salonActivo)}</h3>
      <p class="text-xs text-stone-500 mb-3">${nombreActual ? 'Maestro: ' + escapeHtml(nombreActual) : 'Sin maestro asignado'}</p>
      <label class="text-[10px] font-bold text-stone-500 uppercase block mb-1">Asignar maestro</label>
      <select id="asig-maestro" class="w-full px-3 py-2 border border-pastel-lavender rounded-lg text-sm mb-3 bg-pastel-cream">
        <option value="">— Sin asignar —</option>
        ${state.maestros.filter(m => ['Maestro', 'Maestro Apoyo'].includes(m.cargo)).map(m => `<option value="${m.id}" ${m.id === maestroActual ? 'selected' : ''}>${escapeHtml(fullName(m))}</option>`).join('')}
      </select>
      <button type="button" id="btn-save-asig" class="w-full py-3 btn-primary font-bold rounded-xl touch-target">Guardar asignación</button>
    </div>`;
}

function bindAsignaciones() {
  $$('.asig-salon-item').forEach(btn => {
    btn.onclick = () => {
      state.asigSalonSeleccionado = btn.dataset.salon;
      const main = $('#main-content');
      main.innerHTML = renderAsignaciones();
      bindAsignaciones();
    };
  });

  $('#btn-save-asig').onclick = async () => {
    const salon = state.asigSalonSeleccionado;
    const maestroId = $('#asig-maestro').value;
    try {
      await API.put('/asignaciones/salon/' + encodeURIComponent(salon), { maestroId });
      await refreshData();
      notificarExito('La asignación se ha guardado con éxito');
      const main = $('#main-content');
      main.innerHTML = renderAsignaciones();
      bindAsignaciones();
    } catch (ex) {
      notificarError(ex.message);
    }
  };
}

// --- ENCUENTROS LIST ---
function renderEncuentrosList() {
  const puedeCrear = Auth.canGestionarClase();
  const fechaEnc = fechaFiltroActual('enc');
  const lista = encuentrosOrdenados();
  const fechaLabel = esHoy(fechaEnc) ? 'Hoy' : escapeHtml(fechaEnc);
  return `
    <div class="flex justify-between items-center mb-3">
      <div>
        <h1 class="text-xl font-bold">Encuentros</h1>
        <p class="text-xs text-stone-500">${Auth.isCoordinador() ? 'Filtrado por fecha' : 'Maestro y Maestro Apoyo: su salón asignado, edición solo hoy'}</p>
      </div>
      ${puedeCrear && esHoy(fechaEnc) ? '<button type="button" id="btn-nuevo-enc" class="px-3 py-2 btn-mint text-sm font-bold rounded-lg touch-target">+ Nuevo</button>' : ''}
    </div>
    ${filtroFechaHtml('enc-fecha-filtro', fechaEnc)}
    <p class="text-xs text-stone-500 mb-3 text-center">${lista.length} encuentro(s) · ${fechaLabel}</p>
    <div class="space-y-3" id="lista-encuentros">
      ${lista.map(e => {
        const hoy = esHoy(e.fecha);
        const soloConsulta = Auth.canGestionarClase() && !hoy;
        return `
        <article class="card-pastel p-4 cursor-pointer enc-card hover:shadow-md transition" data-id="${e.id}">
          <div class="flex justify-between items-start gap-2">
            <span class="font-bold text-hi-blue">${escapeHtml(e.fecha)}</span>
            <div class="flex flex-col items-end gap-1">
              <span class="text-[10px] bg-hi-yellow-pastel text-hi-purple px-2 py-0.5 rounded-full font-bold">${escapeHtml(e.salon)}</span>
              ${soloConsulta ? '<span class="text-[9px] bg-stone-100 text-stone-500 px-1.5 rounded">Solo consulta</span>' : ''}
              ${hoy && Auth.canGestionarClase() ? '<span class="text-[9px] bg-hi-blue-pastel text-hi-blue px-1.5 rounded font-bold">Editable</span>' : ''}
            </div>
          </div>
          <p class="text-sm text-stone-600 mt-1">${escapeHtml(e.maestroNombre)} · ${escapeHtml(e.turno)}</p>
          <p class="text-xs text-stone-500">Niños: ${e.estudiantes?.length || 0}</p>
        </article>`;
      }).join('') || `<p class="text-center text-sm text-stone-500 py-8 border border-dashed border-hi-blue-pastel rounded-xl">Sin encuentros para ${fechaLabel}</p>`}
    </div>`;
}

function bindEncuentrosList() {
  bindFiltroFecha('enc-fecha-filtro', 'encFechaFiltro', async () => {
    await cargarEncuentrosPorFecha();
    const main = $('#main-content');
    main.innerHTML = renderEncuentrosList();
    bindEncuentrosList();
  });

  $('#btn-nuevo-enc')?.addEventListener('click', () => { state.editingEncuentro = 'new'; render(); });
  $$('.enc-card').forEach(c => c.onclick = async () => {
    try {
      state.editingEncuentro = await API.get('/encuentros/' + c.dataset.id);
      render();
    } catch (ex) {
      notificarError(ex.message);
    }
  });
}

// --- ENCUENTRO EDITOR ---
function renderEncuentroEditor() {
  const e = state.editingEncuentro === 'new' ? null : state.editingEncuentro;
  const fechaHoy = hoyISO();
  const soloLectura = Auth.isCoordinador() || (e && e.editable === false);
  const puedeEditar = Auth.canGestionarClase() && !soloLectura;

  const maestrosOk = state.maestros.filter(m => ['Maestro', 'Maestro Apoyo', 'Coordinador'].includes(m.cargo));
  const sessionMid = Auth.session()?.maestroId || null;
  const mid = Auth.isCoordinador()
    ? (e?.maestroId || sessionMid || maestrosOk[0]?.id || '')
    : (sessionMid || e?.maestroId || '');
  const fecha = e?.fecha || fechaHoy;
  const turno = e?.turno || state.constants.turnos[0];
  const salonOpts = salonesParaMaestro(mid);
  const salon = salonDefaultParaMaestro(mid, e?.salon);
  const estudiantes = e?.estudiantes || [];
  const hitosClase = e?.hitosClase || [];

  state._encDraft = { id: e?.id, maestroId: mid, fecha, turno, salon, hitosClase, estudiantes: JSON.parse(JSON.stringify(estudiantes)) };
  state._encReadOnly = soloLectura;

  const maestroLabel = maestrosOk.find(m => m.id === mid);
  const maestroTxt = maestroLabel ? fullName(maestroLabel) : '—';

  return `
    <div class="sticky top-14 bg-pastel-cream py-2 z-40 border-b border-pastel-lavender mb-4 -mx-1 px-1 space-y-2">
      <div class="flex justify-between items-center">
        <div>
          <h2 class="text-lg font-bold">${soloLectura ? (e && !esHoy(e.fecha) ? 'Consultar' : 'Ver') : (e ? 'Editar' : 'Nuevo')} encuentro</h2>
          ${e && !esHoy(e.fecha) && Auth.canGestionarClase() ? '<p class="text-[10px] text-stone-500 mt-0.5">Solo lectura — fechas anteriores</p>' : ''}
        </div>
        <div class="flex gap-2">
          <button type="button" id="enc-cancel" class="px-3 py-1.5 text-xs bg-pastel-lavender rounded-lg font-bold">Cancelar</button>
          ${puedeEditar ? '<button type="button" id="enc-save" class="px-3 py-1.5 text-xs btn-primary rounded-lg font-bold">Guardar</button>' : ''}
        </div>
      </div>
      <div class="flex items-center justify-between bg-pastel-mint/50 border border-pastel-mint rounded-lg px-3 py-2">
        <div class="text-xs text-stone-600">
          <span class="font-bold text-pastel-mint-dark" id="enc-header-salon">${escapeHtml(salon)}</span>
          <span class="text-stone-400"> · </span>
          <span id="enc-header-maestro">${escapeHtml(maestroTxt)}</span>
        </div>
        <div class="text-sm font-bold text-pastel-mint-dark">
          <span id="enc-header-count">${estudiantes.length}</span> niño(s)
        </div>
      </div>
    </div>
    <section class="card-pastel p-4 mb-4 space-y-2">
      <h3 class="text-sm font-bold border-b border-pastel-lavender pb-2">Detalles de clase</h3>
      <label class="text-[10px] font-bold text-stone-500 uppercase">Maestro</label>
      <select id="enc-maestro" class="w-full px-2 py-2 text-sm border border-pastel-lavender rounded-lg bg-pastel-cream" disabled>
        ${maestrosOk.map(m => `<option value="${m.id}" ${m.id === mid ? 'selected' : ''}>${escapeHtml(fullName(m))}</option>`).join('')}
      </select>
      <div class="grid grid-cols-2 gap-2">
        <div><label class="text-[10px] font-bold text-stone-500 uppercase">Fecha</label>
          <input type="date" id="enc-fecha" value="${fecha}" class="w-full px-2 py-2 text-sm border border-hi-blue-pastel rounded-lg bg-hi-cream" disabled /></div>
        <div><label class="text-[10px] font-bold text-stone-500 uppercase">Turno</label>
          <select id="enc-turno" class="w-full px-2 py-2 text-sm border border-pastel-lavender rounded-lg bg-pastel-cream" ${soloLectura ? 'disabled' : ''}>${state.constants.turnos.map(t => `<option ${t === turno ? 'selected' : ''}>${escapeHtml(t)}</option>`).join('')}</select></div>
      </div>
      <label class="text-[10px] font-bold text-stone-500 uppercase">Salón</label>
      <select id="enc-salon" class="w-full px-2 py-2 text-sm border border-pastel-lavender rounded-lg bg-pastel-cream" ${soloLectura ? 'disabled' : ''}>${salonOpts.map(s => `<option ${s === salon ? 'selected' : ''}>${escapeHtml(s)}</option>`).join('')}</select>
    </section>
    <section class="card-pastel p-4 mb-4">
      <h3 class="text-sm font-bold mb-2">Hitos por clase</h3>
      ${puedeEditar ? `
      <div class="flex gap-2 mb-2">
        <input id="enc-hito-clase-in" class="flex-1 px-2 py-2 text-sm border border-pastel-lavender rounded-lg bg-pastel-cream" placeholder="Hito de la clase..." />
        <button type="button" id="enc-hito-clase-add" class="px-3 py-2 bg-pastel-peach-dark text-white text-xs font-bold rounded-lg">+</button>
      </div>` : ''}
      <ul id="enc-hitos-clase-list" class="space-y-1 text-xs"></ul>
    </section>
    <section class="card-pastel p-4 mb-4">
      <div class="flex justify-between items-center mb-2 border-b border-pastel-lavender pb-2">
        <h3 class="text-sm font-bold">Niños (<span id="enc-n-count">${estudiantes.length}</span>)</h3>
        ${puedeEditar ? '<button type="button" id="enc-add-nino" class="px-2 py-1.5 btn-mint text-xs font-bold rounded-lg">+Niño</button>' : ''}
      </div>
      <div id="enc-estudiantes"></div>
    </section>`;
}

function bindEncuentroEditor() {
  const draft = state._encDraft;
  const readOnly = state._encReadOnly;

  const updateHeaderCount = () => {
    const n = draft.estudiantes.length;
    $('#enc-n-count').textContent = n;
    const hc = $('#enc-header-count');
    if (hc) hc.textContent = n;
    const salonEl = $('#enc-header-salon');
    const maestroEl = $('#enc-header-maestro');
    if (salonEl) salonEl.textContent = $('#enc-salon')?.value || draft.salon;
    if (maestroEl) {
      const m = state.maestros.find(x => x.id === $('#enc-maestro')?.value);
      maestroEl.textContent = m ? fullName(m) : '—';
    }
  };

  const drawHitosClase = () => {
    $('#enc-hitos-clase-list').innerHTML = draft.hitosClase.map((h, i) => `
      <li class="flex justify-between bg-pastel-peach border border-pastel-peach-dark/30 rounded px-2 py-1">
        <span>${escapeHtml(typeof h === 'string' ? h : h.texto || h)}</span>
        ${!readOnly ? `<button type="button" data-i="${i}" class="enc-del-hc text-rose-500">✕</button>` : ''}
      </li>`).join('') || (readOnly ? '<li class="text-stone-400 italic">Sin hitos</li>' : '');
    if (!readOnly) {
      $$('.enc-del-hc', $('#enc-hitos-clase-list')).forEach(b => b.onclick = () => {
        draft.hitosClase.splice(+b.dataset.i, 1);
        drawHitosClase();
      });
    }
  };
  drawHitosClase();

  $('#enc-hito-clase-add')?.addEventListener('click', () => {
    const t = $('#enc-hito-clase-in').value.trim();
    if (!t) return;
    draft.hitosClase.push(t);
    $('#enc-hito-clase-in').value = '';
    drawHitosClase();
  });

  const openEditNinoModal = (idx) => {
    if (readOnly) return;
    const s = draft.estudiantes[idx];
    const close = showModal('Editar niño', `
      ${ninoEncFormFields('enc-nino-edit', s)}
      <label class="text-[10px] font-bold text-stone-500 uppercase block mt-3">Observaciones del encuentro</label>
      <textarea id="enc-nino-edit-obs" rows="2" class="w-full border border-pastel-lavender rounded-lg p-2 text-sm resize-none bg-pastel-cream">${escapeHtml(s.observaciones || '')}</textarea>
      <div class="mt-3 pt-3 border-t border-pastel-lavender">
        <div class="flex justify-between items-center mb-2">
          <span class="text-[10px] font-bold text-stone-500 uppercase">Hitos / observaciones</span>
          <button type="button" id="enc-nino-edit-add-hito" class="text-[10px] font-bold text-pastel-lavender-dark">+ Agregar</button>
        </div>
        <ul id="enc-nino-edit-hitos" class="space-y-1 text-xs max-h-32 overflow-y-auto"></ul>
        <div id="enc-nino-edit-hito-row" class="hidden flex gap-2 mt-2">
          <input id="enc-nino-edit-hito-in" type="text" placeholder="Hito u observación"
            class="flex-1 px-2 py-2 text-sm border border-pastel-lavender rounded-lg bg-pastel-cream" />
          <button type="button" id="enc-nino-edit-hito-confirm" class="px-3 py-2 text-xs font-bold btn-mint rounded-lg shrink-0">Agregar</button>
        </div>
      </div>
      <button type="button" id="enc-nino-edit-save" class="w-full mt-3 py-2 btn-primary font-bold rounded-lg text-sm">Guardar cambios</button>`, true);

    const hitosTmp = [...(s.hitos || [])];
    const drawHitosTmp = () => {
      $('#enc-nino-edit-hitos').innerHTML = hitosTmp.map((h, hi) => `
        <li class="flex justify-between bg-pastel-peach border rounded px-2 py-1">
          <span>${escapeHtml(typeof h === 'string' ? h : h.texto || h)}</span>
          <button type="button" class="enc-edit-del-hito text-rose-500" data-hi="${hi}">✕</button>
        </li>`).join('') || '<li class="text-stone-400 italic">Sin hitos registrados</li>';
      $$('.enc-edit-del-hito', $('#enc-nino-edit-hitos')).forEach(b => b.onclick = () => {
        hitosTmp.splice(+b.dataset.hi, 1);
        drawHitosTmp();
      });
    };
    drawHitosTmp();

    const agregarHitoTmp = () => {
      const t = $('#enc-nino-edit-hito-in').value.trim();
      if (!t) return notificarError('Escriba el hito u observación');
      hitosTmp.push(t);
      $('#enc-nino-edit-hito-in').value = '';
      $('#enc-nino-edit-hito-row').classList.add('hidden');
      drawHitosTmp();
    };

    $('#enc-nino-edit-add-hito').onclick = () => {
      $('#enc-nino-edit-hito-row').classList.remove('hidden');
      $('#enc-nino-edit-hito-in').focus();
    };
    $('#enc-nino-edit-hito-confirm').onclick = agregarHitoTmp;
    $('#enc-nino-edit-hito-in').onkeydown = (ev) => {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        agregarHitoTmp();
      }
    };

    $('#enc-nino-edit-save').onclick = () => {
      const data = readNinoEncForm('enc-nino-edit');
      if (!data) return notificarError('Nombres y apellidos son obligatorios');
      const salon = $('#enc-salon')?.value || draft.salon;
      const turno = $('#enc-turno')?.value || draft.turno;
      Object.assign(s, data, {
        ninoId: buildRegistroNinoId(salon, turno, data.nombre, data.apellidos),
        observaciones: $('#enc-nino-edit-obs').value.trim(),
        hitos: hitosTmp
      });
      notificarExito('Los datos del niño se han actualizado con éxito');
      close();
      drawEst();
    };
  };

  const drawEst = () => {
    updateHeaderCount();
    $('#enc-estudiantes').innerHTML = draft.estudiantes.map((s, idx) => `
      <div class="border border-pastel-lavender rounded-lg p-3 mb-3 bg-pastel-cream" data-idx="${idx}">
        <div class="flex justify-between items-start gap-2">
          <div class="min-w-0 flex-1">
            <p class="font-bold text-sm">${idx + 1}. ${escapeHtml(estudianteNombre(s))}</p>
            ${s.numeroFicha ? `<p class="text-[10px] text-stone-500">Ficha: ${escapeHtml(s.numeroFicha)}</p>` : ''}
            ${s.telefono ? `<p class="text-[10px] text-stone-500">Tel: ${escapeHtml(s.telefono)}</p>` : ''}
            ${s.padreNombre || s.padreApellidos ? `<p class="text-[10px] text-stone-500">Padres: ${escapeHtml([s.padreNombre, s.padreApellidos].filter(Boolean).join(' '))}</p>` : ''}
          </div>
          ${!readOnly ? `<div class="flex gap-1 shrink-0">
            <button type="button" class="enc-edit-est px-2 py-1 text-[10px] font-bold text-pastel-lavender-dark bg-pastel-lavender rounded" data-idx="${idx}">Editar</button>
            <button type="button" class="enc-del-est text-rose-500 px-1" data-idx="${idx}">🗑</button>
          </div>` : ''}
        </div>
        <label class="text-xs flex items-center gap-2 mt-2">
          <input type="checkbox" class="est-presente" data-idx="${idx}" ${s.presente !== false ? 'checked' : ''} ${readOnly ? 'disabled' : ''} /> Presente
        </label>
        <p class="text-xs text-stone-600 mt-1">Llegada ${escapeHtml(s.llegada || '—')} · Salida ${escapeHtml(s.salida || '—')}</p>
        ${s.observaciones ? `<p class="text-xs mt-2 bg-white border border-pastel-lavender rounded px-2 py-1">${escapeHtml(s.observaciones)}</p>` : ''}
        ${(s.hitos || []).length ? `<div class="mt-2 space-y-1">${(s.hitos || []).map(h => `
          <div class="text-xs bg-pastel-peach border rounded px-2 py-1">${escapeHtml(typeof h === 'string' ? h : h.texto || h)}</div>`).join('')}</div>` : ''}
      </div>`).join('') || '<p class="text-sm text-stone-500 italic text-center py-4">Sin niños registrados en este encuentro</p>';

    if (!readOnly) {
      $$('.enc-del-est').forEach(b => b.onclick = () => {
        draft.estudiantes.splice(+b.dataset.idx, 1);
        notificarExito('El niño se ha eliminado del registro con éxito');
        drawEst();
      });
      $$('.enc-edit-est').forEach(b => b.onclick = () => openEditNinoModal(+b.dataset.idx));
      $$('.est-presente').forEach(inp => inp.onchange = () => { draft.estudiantes[+inp.dataset.idx].presente = inp.checked; });
    }
  };
  drawEst();

  const refreshSalonSelect = () => {
    const mid = $('#enc-maestro')?.value || draft.maestroId;
    const opts = salonesParaMaestro(mid);
    const prev = $('#enc-salon')?.value;
    const sel = $('#enc-salon');
    if (!sel) return;
    sel.innerHTML = opts.map(s => `<option>${escapeHtml(s)}</option>`).join('');
    sel.value = opts.includes(prev) ? prev : (opts[0] || '');
    updateHeaderCount();
  };

  $('#enc-maestro')?.addEventListener('change', refreshSalonSelect);
  $('#enc-salon')?.addEventListener('change', updateHeaderCount);

  $('#enc-add-nino')?.addEventListener('click', () => {
    const close = showModal('Registrar niño en asistencia', `
      ${ninoEncFormFields('enc-nino-new')}
      <button type="button" id="enc-nino-new-save" class="w-full mt-3 py-2 btn-mint font-bold rounded-lg text-sm">Guardar niño</button>`, true);
    $('#enc-nino-new-save').onclick = () => {
      const data = readNinoEncForm('enc-nino-new');
      if (!data) return notificarError('Nombres y apellidos son obligatorios');
      const salon = $('#enc-salon')?.value || draft.salon;
      const turno = $('#enc-turno')?.value || draft.turno;
      const registroId = buildRegistroNinoId(salon, turno, data.nombre, data.apellidos);
      if (draft.estudiantes.some(s => s.ninoId === registroId)) {
        return notificarError('Este niño ya está registrado en este encuentro');
      }
      draft.estudiantes.push({
        ninoId: registroId,
        presente: true,
        hitos: [],
        observaciones: '',
        ...data
      });
      notificarExito('El niño se ha agregado al registro con éxito');
      close();
      drawEst();
    };
  });

  $('#enc-cancel').onclick = () => { state.editingEncuentro = null; render(); };
  $('#enc-save')?.addEventListener('click', async () => {
    const maestroId = Auth.session()?.maestroId || $('#enc-maestro').value;
    const body = {
      id: draft.id,
      maestroId,
      fecha: hoyISO(),
      turno: $('#enc-turno').value,
      salon: $('#enc-salon').value,
      hitosClase: draft.hitosClase,
      estudiantes: aplicarRegistroIds(
        draft.estudiantes,
        $('#enc-salon').value,
        $('#enc-turno').value
      )
    };
    try {
      if (draft.id) await API.put('/encuentros/' + draft.id, body);
      else await API.post('/encuentros', body);
      notificarExito(draft.id
        ? 'El encuentro se ha actualizado con éxito'
        : 'El encuentro se ha registrado con éxito');
      state.editingEncuentro = null;
      await refreshData();
      render();
    } catch (ex) {
      notificarError(ex.message);
    }
  });
}
