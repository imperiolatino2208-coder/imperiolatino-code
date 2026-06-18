const CONFIG = window.APP_CONFIG || {};
const app = document.getElementById('app');
const adminbox = document.getElementById('adminbox');
const brandSubtitle = document.getElementById('brand-subtitle');
let state = null;
let countdownTimer = null;

const defaultData = () => ({
  clanName: 'IMPERIO LATINO',
  week: 7,
  monthLabel: 'Abril 2026',
  startDate: '2026-04-10',
  endDate: '2026-04-16',
  live: true,
  members: [
    {name:'Silchu',era:'Era Ibérica',power:518300,difficulty:'Gran Maestro I',huntPoints:3150,justified:false,reason:'',color:'#3b82f6'},
    {name:'Xikily',era:'Reino de Sicilia',power:463100,difficulty:'Gran Maestro I',huntPoints:2950,justified:false,reason:'',color:'#8b5cf6'},
    {name:'Nogueras9',era:'Era Ibérica',power:434900,difficulty:'Gran Maestro I',huntPoints:2850,justified:false,reason:'',color:'#84cc16'},
    {name:'Sergio',era:'Reino de Sicilia',power:580500,difficulty:'Gran Maestro I',huntPoints:2750,justified:false,reason:'',color:'#ec4899'},
    {name:'pepebenz',era:'Alta Edad Media',power:691000,difficulty:'Gran Maestro I',huntPoints:2700,justified:false,reason:'',color:'#22c55e'},
    {name:'xTonino',era:'Reino de Sicilia',power:554600,difficulty:'Maestro II',huntPoints:2610,justified:false,reason:'',color:'#06b6d4'},
    {name:'Josect87',era:'Era Ibérica',power:547300,difficulty:'Gran Maestro I',huntPoints:2500,justified:false,reason:'',color:'#f43f5e'},
    {name:'MarkDux',era:'Reino de Sicilia',power:461500,difficulty:'Gran Maestro I',huntPoints:2500,justified:false,reason:'',color:'#0ea5e9'},
    {name:'God Uchiha',era:'Alta Edad Media',power:898100,difficulty:'Gran Maestro I',huntPoints:2400,justified:false,reason:'',color:'#14b8a6'},
    {name:'TeMiL',era:'Alta Edad Media',power:719400,difficulty:'Gran Maestro I',huntPoints:2350,justified:false,reason:'',color:'#a855f7'},
    {name:'#1172079',era:'Era Ibérica',power:513800,difficulty:'Gran Maestro I',huntPoints:2350,justified:false,reason:'',color:'#eab308'},
    {name:'Deivid',era:'Edad Feudal',power:437200,difficulty:'Maestro II',huntPoints:2350,justified:false,reason:'',color:'#f97316'},
    {name:'Snide',era:'Edad Feudal',power:315100,difficulty:'Veterano II',huntPoints:2340,justified:false,reason:'',color:'#ef4444'},
    {name:'Judasare',era:'Alta Edad Media',power:606300,difficulty:'Gran Maestro I',huntPoints:2300,justified:false,reason:'',color:'#3b82f6'},
    {name:'Merak',era:'Alta Edad Media',power:612400,difficulty:'Gran Maestro I',huntPoints:2250,justified:false,reason:'',color:'#d946ef'},
    {name:'echelon',era:'Reino de Sicilia',power:592000,difficulty:'Gran Maestro I',huntPoints:2000,justified:false,reason:'',color:'#10b981'},
    {name:'ARGENTA',era:'Reino de Sicilia',power:564900,difficulty:'Veterano II',huntPoints:1960,justified:false,reason:'',color:'#f59e0b'},
    {name:'jony',era:'Alta Edad Media',power:580100,difficulty:'Gran Maestro II',huntPoints:1210,justified:false,reason:'',color:'#22d3ee'},
    {name:'cersei',era:'Reino de Sicilia',power:596500,difficulty:'Gran Maestro II',huntPoints:770,justified:false,reason:'',color:'#fb7185'},
    {name:'Sir Haplo',era:'Reino de Sicilia',power:551400,difficulty:'Gran Maestro I',huntPoints:0,justified:false,reason:'',color:'#fbbf24'}
  ]
});

function h(value) {
  return String(value ?? '').replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
}
function isAdmin() { return localStorage.getItem('imperio_admin') === '1'; }
function formatNumber(n) { return Number(n || 0).toLocaleString('es-ES'); }
function formatPower(power) {
  power = Number(power || 0);
  if (power >= 1000000) return (power / 1000000).toLocaleString('es-ES', {maximumFractionDigits: 1}) + ' M';
  if (power >= 1000) return (power / 1000).toLocaleString('es-ES', {maximumFractionDigits: 1}) + ' K';
  return String(power);
}
function maxPointsFor(difficulty) {
  return {'Veterano II':2800,'Maestro II':3600,'Gran Maestro I':4000,'Gran Maestro II':4400}[difficulty] || 4000;
}
function progressFor(member) {
  return Math.round((Number(member.huntPoints || 0) / maxPointsFor(member.difficulty)) * 100);
}
function getView() {
  return (location.hash || '#ranking').replace('#','') || 'ranking';
}
function sortedMembers() {
  return [...(state.members || [])].sort((a,b) => Number(b.huntPoints || 0) - Number(a.huntPoints || 0));
}
function totals() {
  const members = state.members || [];
  const totalPoints = members.reduce((sum,m) => sum + Number(m.huntPoints || 0), 0);
  const completed = members.filter(m => progressFor(m) >= 100).length;
  const participants = members.filter(m => Number(m.huntPoints || 0) > 0).length;
  const incomplete = members.filter(m => progressFor(m) < 100);
  return {members, totalPoints, completed, participants, incomplete};
}

function weekSnapshots() {
  if (!state.weeks || typeof state.weeks !== 'object' || Array.isArray(state.weeks)) {
    return [];
  }

  return Object.entries(state.weeks)
    .map(([key, w]) => ({
      ...w,
      week: normalizeWeekNumber(w.week || key)
    }))
    .filter(w => Array.isArray(w.members) && w.members.length > 0)
    .sort((a, b) => a.week - b.week);
}

function weekMetrics() {
  return weekSnapshots().map(w => {
    const members = w.members || [];
    const totalPoints = members.reduce((sum,m) => sum + Number(m.huntPoints || 0), 0);
    const totalPower = members.reduce((sum,m) => sum + Number(m.power || 0), 0);
    const completed = members.filter(m => progressFor(m) >= 100).length;
    const avgPoints = members.length ? totalPoints / members.length : 0;
    const avgPower = members.length ? totalPower / members.length : 0;
    return {week: w.week, label: `S${w.week}`, totalPoints, totalPower, avgPower, completed, members: members.length, avgPoints};
  });
}

function historicalRanking() {
  const map = new Map();
  weekSnapshots().forEach(w => (w.members || []).forEach(m => {
    const key = m.name;
    if (!map.has(key)) map.set(key, {name:m.name, total:0, weeks:0});
    const item = map.get(key);
    item.total += Number(m.huntPoints || 0);
    item.weeks += 1;
  }));
  return [...map.values()].map(x => ({...x, avg: x.weeks ? x.total / x.weeks : 0})).sort((a,b) => b.avg - a.avg);
}
function chartPoints(values, width = 720, height = 220, pad = 26) {
  const max = Math.max(...values.map(v => Number(v.value || 0)), 1);
  const step = values.length > 1 ? (width - pad * 2) / (values.length - 1) : 0;
  return values.map((v,i) => {
    const x = values.length > 1 ? pad + i * step : width / 2;
    const y = height - pad - (Number(v.value || 0) / max) * (height - pad * 2);
    return {...v, x, y};
  });
}
function lineChart(title, description, rows, valueKey, formatter = formatNumber) {
  const values = rows.map(r => ({label:r.label, value:Number(r[valueKey] || 0)}));
  const pts = chartPoints(values);
  const points = pts.map(p => `${p.x},${p.y}`).join(' ');
  const dots = pts.map(p => `<circle cx="${p.x}" cy="${p.y}" r="4"><title>${h(p.label)}: ${h(formatter(p.value))}</title></circle>`).join('');
  const labels = pts.map(p => `<text x="${p.x}" y="212" text-anchor="middle">${h(p.label)}</text>`).join('');
  const latest = values.length ? values[values.length - 1].value : 0;
  return `<section class="card chart-card"><div class="card-title"><div><h2>${h(title)}</h2><p>${h(description)}</p></div><strong>${h(formatter(latest))}</strong></div><svg class="line-chart" viewBox="0 0 720 220" role="img" aria-label="${h(title)}"><line x1="26" y1="194" x2="694" y2="194"></line><polyline points="${points}"></polyline>${dots}${labels}</svg></section>`;
}
function barChart(title, description, rows, valueKey, formatter = formatNumber, limit = 12) {
  const data = rows.slice(0, limit);
  const max = Math.max(...data.map(r => Number(r[valueKey] || 0)), 1);
  const bars = data.map(r => {
    const value = Number(r[valueKey] || 0);
    const width = Math.max(2, Math.round((value / max) * 100));
    return `<div class="hbar"><span>${h(r.label || r.name)}</span><div><i style="width:${width}%"></i></div><b>${h(formatter(value))}</b></div>`;
  }).join('');
  return `<section class="card chart-card"><div class="card-title"><div><h2>${h(title)}</h2><p>${h(description)}</p></div></div><div class="hbars">${bars || '<p>No hay datos suficientes todavía.</p>'}</div></section>`;
}
function referenceLevelsHtml() {
  const levels = [
    {label:'Veterano II', power:250000},
    {label:'Maestro II', power:350000},
    {label:'Gran Maestro I', power:500000},
    {label:'Gran Maestro II', power:650000}
  ];
  const max = Math.max(...levels.map(x => x.power));
  const rows = levels.map(x => `<div class="hbar"><span>${h(x.label)}</span><div><i style="width:${Math.round((x.power / max) * 100)}%"></i></div><b>${formatNumber(x.power)}</b></div>`).join('');
  return `<section class="card chart-card"><div class="card-title"><div><h2>Referencia de Niveles — Poder Aconsejable</h2><p>Valores orientativos para comparar el poder actual con la dificultad habitual de la caza.</p></div></div><div class="hbars">${rows}</div></section>`;
}
function renderEvolutionView() {
  const weeks = weekMetrics();
  const ranking = historicalRanking().slice(0, 10).map(x => ({label:x.name, value:x.avg}));
  if (!weeks.length) return '<section class="card">Todavía no hay histórico semanal suficiente para mostrar la evolución.</section>';
  return `<section class="stats"><div class="card"><small>Semanas guardadas</small><strong>${weeks.length}</strong></div><div class="card"><small>Últimos puntos</small><strong>${formatNumber(weeks.at(-1).totalPoints)}</strong></div><div class="card"><small>Poder medio actual</small><strong>${formatPower(weeks.at(-1).avgPower)}</strong></div></section>
  <section class="evolution-grid">
    ${lineChart('Evolución de Poder', 'Suma total del poder del clan registrada semana a semana.', weeks, 'totalPower', formatPower)}
    ${barChart('Resumen por Caza — Puntos Totales', 'Puntos acumulados por todos los miembros en cada semana.', weeks, 'totalPoints')}
    ${barChart('Completados por Caza', 'Número de miembros que han completado su objetivo semanal.', weeks, 'completed', v => `${Math.round(v)} miembros`)}
    ${referenceLevelsHtml()}
    ${lineChart('Poder por Semana', 'Poder medio de los miembros activos registrados en cada semana.', weeks, 'avgPower', formatPower)}
    ${barChart('Ranking Histórico (Media de Puntos)', 'Media de puntos por jugador teniendo en cuenta todas las semanas guardadas.', ranking, 'value')}
  </section>`;
}

function normalizeWeekNumber(value) {
  const n = Number(value || 1);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : 1;
}
function activeWeekKey() {
  return String(normalizeWeekNumber(state.week));
}
function snapshotFromState() {
  return {
    week: normalizeWeekNumber(state.week),
    monthLabel: state.monthLabel || '',
    startDate: state.startDate || '',
    endDate: state.endDate || '',
    live: state.live !== false,
    members: JSON.parse(JSON.stringify(state.members || []))
  };
}
function ensureWeeks(data) {
  data.week = normalizeWeekNumber(data.week || 1);
  if (!data.weeks || typeof data.weeks !== 'object' || Array.isArray(data.weeks)) data.weeks = {};
  const key = String(data.week);
  if (!data.weeks[key]) data.weeks[key] = {
    week: data.week,
    monthLabel: data.monthLabel || '',
    startDate: data.startDate || '',
    endDate: data.endDate || '',
    live: data.live !== false,
    members: JSON.parse(JSON.stringify(data.members || []))
  };
  return data;
}
function syncCurrentWeek() {
  ensureWeeks(state);
  state.weeks[activeWeekKey()] = snapshotFromState();
}
function applyWeekSnapshot(weekNumber) {
  ensureWeeks(state);
  const key = String(normalizeWeekNumber(weekNumber));
  const snap = state.weeks[key];
  if (!snap) return false;
  state.week = normalizeWeekNumber(snap.week || weekNumber);
  state.monthLabel = snap.monthLabel || '';
  state.startDate = snap.startDate || '';
  state.endDate = snap.endDate || '';
  state.live = snap.live !== false;
  state.members = JSON.parse(JSON.stringify(snap.members || []));
  return true;
}
function weekExists(weekNumber) {
  ensureWeeks(state);
  return Boolean(state.weeks[String(normalizeWeekNumber(weekNumber))]);
}
function createWeekFromCurrent(weekNumber) {
  ensureWeeks(state);
  const target = normalizeWeekNumber(weekNumber);
  const copy = snapshotFromState();
  copy.week = target;
  copy.monthLabel = '';
  copy.startDate = '';
  copy.endDate = '';
  copy.members = copy.members.map(m => ({...m, huntPoints: 0, justified: false, reason: ''}));
  state.weeks[String(target)] = copy;
  applyWeekSnapshot(target);
}

async function supabaseRequest(method, path, payload) {
  const base = (CONFIG.SUPABASE_URL || '').replace(/\/$/, '');
  if (!base || !CONFIG.SUPABASE_ANON_KEY || base.includes('TU-PROYECTO')) {
    throw new Error('Falta configurar config.js con SUPABASE_URL y SUPABASE_ANON_KEY.');
  }
  const response = await fetch(`${base}/rest/v1/${path}`, {
    method,
    headers: {
      apikey: CONFIG.SUPABASE_ANON_KEY,
      Authorization: `Bearer ${CONFIG.SUPABASE_ANON_KEY}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Prefer: 'resolution=merge-duplicates,return=representation'
    },
    body: payload ? JSON.stringify(payload) : undefined
  });
  if (!response.ok) throw new Error(`Supabase respondió HTTP ${response.status}: ${await response.text()}`);
  return response.status === 204 ? [] : await response.json();
}
async function loadData() {
  try {
    const rows = await supabaseRequest('GET', `${CONFIG.SUPABASE_TABLE}?id=eq.1&select=data&limit=1`);
    if (rows[0] && rows[0].data) return ensureWeeks(rows[0].data);
    const data = defaultData();
    await saveData(data);
    return ensureWeeks(data);
  } catch (err) {
    const data = ensureWeeks(defaultData());
    data._error = err.message;
    return data;
  }
}
async function saveData(data) {
  if (data === state) syncCurrentWeek();
  data = ensureWeeks(data);
  const clean = {...data};
  delete clean._error;
  await supabaseRequest('POST', CONFIG.SUPABASE_TABLE, {id: 1, data: clean, updated_at: new Date().toISOString()});
  state = clean;
}

function renderAdminBox() {
  if (isAdmin()) {
    adminbox.innerHTML = '<button id="logoutBtn">Salir admin</button>';
    document.getElementById('logoutBtn').onclick = () => { localStorage.removeItem('imperio_admin'); render(); };
  } else {
    adminbox.innerHTML = '<form id="loginForm" class="login"><input type="password" name="password" placeholder="Contraseña"><button>Acceso</button></form>';
    document.getElementById('loginForm').onsubmit = e => {
      e.preventDefault();
      const password = new FormData(e.currentTarget).get('password');
      if (password === CONFIG.ADMIN_PASSWORD) { localStorage.setItem('imperio_admin', '1'); render(); }
      else alert('Contraseña incorrecta');
    };
  }
}
function renderWeekAdmin() {
  if (!isAdmin()) return '';
  return `<section class="card admin-panel">
    <form id="weekForm" class="weekform">
      <label>Semana <input type="number" name="week" value="${h(state.week)}"></label>
      <label>Mes <input name="monthLabel" value="${h(state.monthLabel)}"></label>
      <label>Inicio <input type="date" name="startDate" value="${h(state.startDate)}"></label>
      <label>Fin <input type="date" name="endDate" value="${h(state.endDate)}"></label>
      <button>Guardar semana</button>
    </form>
    <button id="resetBtn" class="danger">Restaurar datos</button>
  </section>`;
}
function tableHtml(members, editable) {
  const rows = members.map((m,i) => {
    const pct = progressFor(m);
    return `<tr>
      <td>${i+1}</td><td><span class="dot" style="background:${h(m.color)}"></span>${h(m.name)}</td><td>${h(m.era)}</td><td>${h(formatPower(m.power))}</td><td><span class="badge">${h(m.difficulty)}</span></td><td><b>${formatNumber(m.huntPoints)}</b></td><td><div class="progress"><span style="width:${Math.min(pct,100)}%;background:${h(m.color)}"></span></div><small>${pct}%</small></td>${isAdmin() && editable ? `<td>${memberFormHtml(m, true)}<button class="danger small deleteMember" data-name="${h(m.name)}">Eliminar</button></td>` : ''}</tr>`;
  }).join('');
  return `<div class="table-wrap"><table><thead><tr><th>#</th><th>Miembro</th><th>Era</th><th>Poder</th><th>Dificultad</th><th>Puntos</th><th>Progreso</th>${isAdmin() && editable ? '<th></th>' : ''}</tr></thead><tbody>${rows}</tbody></table></div>`;
}
function memberFormHtml(m = null, compact = false) {
  const member = m || {name:'',era:'Era Ibérica',power:0,difficulty:'Gran Maestro I',huntPoints:0,justified:false,reason:'',color:'#3b82f6'};
  const options = ['Veterano II','Maestro II','Gran Maestro I','Gran Maestro II'].map(d => `<option value="${d}" ${member.difficulty === d ? 'selected' : ''}>${d}</option>`).join('');
  return `<form class="member-form ${compact ? 'compact' : 'card'}">
    <input type="hidden" name="original_name" value="${h(member.name)}">
    ${compact ? '' : '<h2>Añadir miembro</h2>'}
    <input name="name" value="${h(member.name)}" placeholder="Nombre" required>
    <input name="era" value="${h(member.era)}" placeholder="Era">
    <input type="number" name="power" value="${h(member.power)}" placeholder="Poder">
    <select name="difficulty">${options}</select>
    <input type="number" name="huntPoints" value="${h(member.huntPoints)}" placeholder="Puntos">
    <input type="color" name="color" value="${h(member.color)}">
    <label><input type="checkbox" name="justified" value="1" ${member.justified ? 'checked' : ''}> Justificado</label>
    <input name="reason" value="${h(member.reason)}" placeholder="Motivo">
    <button>${m ? 'Guardar' : 'Crear'}</button>
  </form>`;
}
function renderView() {
  const view = getView();
  const t = totals();
  const members = sortedMembers();
  const warning = state._error ? `<div class="card danger"><strong>Error de Supabase:</strong> ${h(state._error)}<br>Se muestran datos de ejemplo hasta que configures Supabase correctamente.</div>` : '';
  let html = `${warning}${renderWeekAdmin()}<section class="week card"><button id="prevWeek" class="week-arrow" title="Semana anterior">‹</button><div><b>Semana ${h(state.week)} — ${h(state.monthLabel)}</b><span>${h(state.startDate)} — ${h(state.endDate)}</span></div><button id="nextWeek" class="week-arrow" title="Semana siguiente">›</button></section>`;
  if (view === 'ranking') {
    html += `<section class="stats"><div class="card"><small>Miembros</small><strong>${t.members.length}</strong></div><div class="card"><small>Puntos totales</small><strong>${formatNumber(t.totalPoints)}</strong></div><div class="card"><small>Participantes</small><strong>${t.participants} / ${t.members.length}</strong></div></section><section class="card"><div class="card-title"><h2>Ranking de miembros</h2>${isAdmin() ? '<a class="button" href="#editar">Añadir miembro</a>' : ''}</div>${tableHtml(members, true)}</section>`;
  } else if (view === 'cazas') {
    html += `<section class="card"><div class="card-title"><h2>Cazas incompletas (${t.incomplete.length})</h2></div>${tableHtml(t.incomplete, false)}</section>`;
  } else if (view === 'envivo') {
    html += `<section class="live card"><small>Caza en vivo</small><h2>Semana ${h(state.week)} — ${h(state.monthLabel)}</h2><div id="countdown" data-end="${h(state.endDate)}">Calculando...</div></section><section class="stats"><div class="card"><small>Puntos acumulados</small><strong>${formatNumber(t.totalPoints)}</strong></div><div class="card"><small>Han completado</small><strong>${t.completed} / ${t.members.length}</strong></div><div class="card"><small>Participantes</small><strong>${t.members.length}</strong></div></section><section class="card"><h2>Ranking en tiempo real</h2>${members.map((m,i) => `<div class="live-row"><b>${i+1}. ${h(m.name)}</b><div class="bar"><span style="width:${Math.min(progressFor(m),100)}%;background:${h(m.color)}"></span></div><strong>${formatNumber(m.huntPoints)}</strong></div>`).join('')}</section>`;
  } else if (view === 'evolucion' || view === 'estadisticas') {
    html += renderEvolutionView();
  } else if (view === 'editar' && isAdmin()) {
    html += memberFormHtml(null, false);
  } else if (view === 'editar') {
    html += '<section class="card danger">Necesitas entrar como admin para editar.</section>';
  }
  app.innerHTML = html;
}
async function bindForms() {
  const weekForm = document.getElementById('weekForm');
  if (weekForm) weekForm.onsubmit = async e => {
    e.preventDefault();
    syncCurrentWeek();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    state.week = normalizeWeekNumber(f.week || state.week);
    state.monthLabel = f.monthLabel || state.monthLabel;
    state.startDate = f.startDate || state.startDate;
    state.endDate = f.endDate || state.endDate;
    syncCurrentWeek();
    await saveData(state); render();
  };
  const resetBtn = document.getElementById('resetBtn');
  if (resetBtn) resetBtn.onclick = async () => {
    if (!confirm('¿Restaurar datos iniciales?')) return;
    await saveData(defaultData()); render();
  };
  document.querySelectorAll('.week-arrow').forEach(btn => btn.onclick = async () => {
    syncCurrentWeek();
    const direction = btn.id === 'prevWeek' ? -1 : 1;
    const target = normalizeWeekNumber(state.week + direction);
    if (weekExists(target)) {
      applyWeekSnapshot(target);
      await saveData(state); render();
      return;
    }
    if (isAdmin() && confirm(`La semana ${target} todavía no tiene datos. ¿Crear una semana nueva copiando miembros y poniendo puntos a 0?`)) {
      createWeekFromCurrent(target);
      await saveData(state); render();
    } else {
      alert(`No hay datos guardados para la semana ${target}.`);
    }
  });
  document.querySelectorAll('.member-form').forEach(form => form.onsubmit = async e => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const original = fd.get('original_name') || '';
    const member = {name:(fd.get('name') || '').trim(), era:(fd.get('era') || '').trim(), power:Number(fd.get('power') || 0), difficulty:fd.get('difficulty') || 'Gran Maestro I', huntPoints:Number(fd.get('huntPoints') || 0), justified:fd.has('justified'), reason:(fd.get('reason') || '').trim(), color:fd.get('color') || '#3b82f6'};
    if (!member.name) return;
    const idx = state.members.findIndex(m => m.name === original);
    if (idx >= 0) state.members[idx] = member; else state.members.push(member);
    await saveData(state); location.hash = '#ranking'; render();
  });
  document.querySelectorAll('.deleteMember').forEach(btn => btn.onclick = async () => {
    if (!confirm('¿Eliminar miembro?')) return;
    state.members = state.members.filter(m => m.name !== btn.dataset.name);
    await saveData(state); render();
  });
}
function updateNav() {
  const view = getView();
  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('active', a.dataset.view === view));
}
function startCountdown() {
  clearInterval(countdownTimer);
  const el = document.getElementById('countdown');
  if (!el) return;
  function tick(){
    const end = new Date(el.dataset.end + 'T23:59:59').getTime();
    const diff = end - Date.now();
    if (diff <= 0) { el.textContent = '0d 00:00:00'; return; }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    const pad = n => String(n).padStart(2,'0');
    el.textContent = `${d}d ${pad(h)}:${pad(m)}:${pad(s)}`;
  }
  tick(); countdownTimer = setInterval(tick, 1000);
}
function render() {
  renderAdminBox();
  updateNav();
  brandSubtitle.textContent = `Tracker de Caza — ${state?.clanName || 'IMPERIO LATINO'}`;
  renderView();
  bindForms();
  startCountdown();
}
window.addEventListener('hashchange', render);
(async function init(){ state = ensureWeeks(await loadData()); applyWeekSnapshot(state.week); render(); })();