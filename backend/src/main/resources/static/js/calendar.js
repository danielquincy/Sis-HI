/* Selector de calendario — Hosanna Infantil */
const CalendarPicker = (() => {
  let popup = null;
  let anchor = null;
  let onSelectCb = null;
  let viewYear = 0;
  let viewMonth = 0;

  const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const DIAS = ['Do', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sa'];

  function parseISO(str) {
    const [y, m, d] = (str || '').split('-').map(Number);
    if (!y || !m || !d) return new Date();
    return new Date(y, m - 1, d);
  }

  function toISO(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function formatDisplay(iso) {
    const dt = parseISO(iso);
    return dt.toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  }

  function hoyISO() {
    return toISO(new Date());
  }

  function ensurePopup() {
    if (popup) return;
    popup = document.createElement('div');
    popup.id = 'calendar-popup';
    popup.className = 'calendar-popup view-hidden';
    popup.innerHTML = `
      <div class="calendar-panel" role="dialog" aria-label="Seleccionar fecha">
        <div class="calendar-header">
          <button type="button" class="cal-nav cal-prev" aria-label="Mes anterior">‹</button>
          <span class="cal-title font-bold text-sm"></span>
          <button type="button" class="cal-nav cal-next" aria-label="Mes siguiente">›</button>
        </div>
        <div class="calendar-weekdays"></div>
        <div class="calendar-days"></div>
        <button type="button" class="cal-hoy w-full mt-2 py-2 text-xs font-bold rounded-lg bg-hi-yellow-pastel text-hi-purple border border-hi-yellow">Ir a hoy</button>
      </div>`;
    document.body.appendChild(popup);

    popup.querySelector('.cal-prev').onclick = (e) => { e.stopPropagation(); changeMonth(-1); };
    popup.querySelector('.cal-next').onclick = (e) => { e.stopPropagation(); changeMonth(1); };
    popup.querySelector('.cal-hoy').onclick = (e) => {
      e.stopPropagation();
      selectDate(hoyISO());
    };

    document.addEventListener('click', (e) => {
      if (!popup || popup.classList.contains('view-hidden')) return;
      if (popup.contains(e.target) || anchor?.contains(e.target)) return;
      close();
    });
  }

  function changeMonth(delta) {
    viewMonth += delta;
    if (viewMonth > 11) { viewMonth = 0; viewYear++; }
    if (viewMonth < 0) { viewMonth = 11; viewYear--; }
    renderDays();
  }

  function renderDays() {
    popup.querySelector('.cal-title').textContent = `${MESES[viewMonth]} ${viewYear}`;
    const weekdays = popup.querySelector('.calendar-weekdays');
    weekdays.innerHTML = DIAS.map(d => `<span class="cal-wd">${d}</span>`).join('');

    const grid = popup.querySelector('.calendar-days');
    const first = new Date(viewYear, viewMonth, 1);
    const start = first.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const hoy = hoyISO();
    let html = '';

    for (let i = 0; i < start; i++) html += '<span class="cal-day cal-empty"></span>';
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = toISO(new Date(viewYear, viewMonth, d));
      const cls = ['cal-day', iso === hoy ? 'cal-today' : ''].filter(Boolean).join(' ');
      html += `<button type="button" class="${cls}" data-date="${iso}">${d}</button>`;
    }
    grid.innerHTML = html;
    grid.querySelectorAll('.cal-day[data-date]').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        selectDate(btn.dataset.date);
      };
    });
  }

  function positionPopup() {
    if (!anchor || !popup) return;
    const rect = anchor.getBoundingClientRect();
    const panel = popup.querySelector('.calendar-panel');
    popup.classList.remove('view-hidden');
    const ph = panel.offsetHeight || 320;
    const pw = panel.offsetWidth || 280;
    let top = rect.bottom + 6;
    let left = rect.left;
    if (top + ph > window.innerHeight - 8) top = rect.top - ph - 6;
    if (left + pw > window.innerWidth - 8) left = window.innerWidth - pw - 8;
    if (left < 8) left = 8;
    popup.style.top = `${top + window.scrollY}px`;
    popup.style.left = `${left + window.scrollX}px`;
  }

  function selectDate(iso) {
    if (onSelectCb) onSelectCb(iso);
    close();
  }

  function close() {
    if (popup) popup.classList.add('view-hidden');
    anchor = null;
    onSelectCb = null;
  }

  function open(triggerEl, currentIso, onSelect) {
    ensurePopup();
    anchor = triggerEl;
    onSelectCb = onSelect;
    const dt = parseISO(currentIso || hoyISO());
    viewYear = dt.getFullYear();
    viewMonth = dt.getMonth();
    renderDays();
    positionPopup();
  }

  function bindInput(inputId, stateKey, onChange) {
    const hidden = document.getElementById(inputId);
    const display = document.getElementById(`${inputId}-display`);
    const btn = document.querySelector(`.btn-open-calendar[data-input-id="${inputId}"]`);
    const btnHoy = document.querySelector(`.btn-hoy-fecha[data-target="${inputId}"]`);
    if (!hidden) return;

    const sync = (iso) => {
      hidden.value = iso;
      if (display) display.value = formatDisplay(iso);
    };

    const openCal = (e) => {
      e.stopPropagation();
      open(btn || display, hidden.value || hoyISO(), (iso) => {
        if (stateKey) window.__sishiStateSet?.(stateKey, iso);
        sync(iso);
        onChange?.();
      });
    };
    if (btn) btn.onclick = openCal;
    if (display) display.onclick = openCal;
    if (btnHoy) {
      btnHoy.onclick = () => {
        const iso = hoyISO();
        if (stateKey) window.__sishiStateSet?.(stateKey, iso);
        sync(iso);
        onChange?.();
      };
    }
    sync(hidden.value || hoyISO());
  }

  return { open, close, formatDisplay, hoyISO: () => hoyISO(), bindInput };
})();
