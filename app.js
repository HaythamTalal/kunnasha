'use strict';
/* ═══════════════════════════════════════════
   كنّاشة — الواجهة · تابِعْ وأَنجِزْ
   تعمل من الجهاز أولاً، وتزامن مع الخادم في الخلفية
   ═══════════════════════════════════════════ */
const VERSION = '1.2.1';

/* ── أدوات ── */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mem = {};
const store = {
  get(k, d) { try { const v = localStorage.getItem('kn_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return k in mem ? mem[k] : d; } },
  set(k, v) { try { localStorage.setItem('kn_' + k, JSON.stringify(v)); } catch (e) { mem[k] = v; } },
  del(k) { try { localStorage.removeItem('kn_' + k); } catch (e) { delete mem[k]; } }
};

const DEFAULT_ENTITIES = [
  { id: 'amjad', name: 'مدارس الأمجاد الأهلية', short: 'الأمجاد', color: '#4F6D8A' },
  { id: 'arma', name: 'شركة أرمى العقارية', short: 'أرمى', color: '#5E6E4A' },
  { id: 'quran', name: 'حلقات تحفيظ القرآن', short: 'التحفيظ', color: '#3F7A78' },
  { id: 'furqan', name: 'مدارس فرقان', short: 'فرقان', color: '#A95C43' },
  { id: 'me', name: 'شخصي وعائلي', short: 'شخصي', color: '#6B655C' }
];

const S = {
  server: store.get('server', ''), demo: store.get('demo', false), token: store.get('token', ''),
  tasks: store.get('tasks', {}), nb: store.get('notebooks', {}), items: store.get('items', {}), entities: store.get('entities', DEFAULT_ENTITIES),
  since: store.get('since', ''), queue: store.get('queue', []), settings: store.get('settings', {}),
  bio: store.get('bio', null), prefs: Object.assign({ lock: true, theme: 'auto', calHijri: true, lastEnt: 'amjad' }, store.get('prefs', {})),
  view: 'home', f: { ent: 'all', tab: 'open', q: '' }, cal: { anchor: null, sel: null }, rep: { per: 'month' },
  sync: 'idle', entered: false, draft: null, nbId: null, nbF: { ent: 'all', arch: false }, voice: null
};
S.queue = S.queue.map(q => q.includes(':') ? q : 'tasks:' + q);

/* ── الأيقونات ── */
const P = {
  home: '<path d="M4 10.5L12 4l8 6.5V20h-5v-6H9v6H4z"/>',
  tasks: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 12l3 3 5-6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  cal: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  chart: '<path d="M5 20V10M12 20V4M19 20v-7"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 01-4 0v-.1A1.7 1.7 0 009 19.4a1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 010-4h.1A1.7 1.7 0 004.6 9a1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 014 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 010 4h-.1a1.7 1.7 0 00-1.5 1z"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
  users: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.8-3 3-4.5 5.5-4.5s4.7 1.5 5.5 4.5M16 5.2a3 3 0 010 5.6M17.5 14.8c1.5.6 2.5 2 3 4.2"/>',
  homeheart: '<path d="M4 10.5L12 4l8 6.5V20H4z"/><path d="M12 17s-3-1.8-3-3.6a1.6 1.6 0 013-.8 1.6 1.6 0 013 .8c0 1.8-3 3.6-3 3.6z"/>',
  building: '<path d="M4 20V8l8-4 8 4v12"/><path d="M9 20v-6h6v6"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  repeat: '<path d="M4 12a8 8 0 0113.7-5.6L20 9M20 4v5h-5"/><path d="M20 12a8 8 0 01-13.7 5.6L4 15M4 20v-5h5"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  share: '<path d="M12 3v12M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"/>',
  face: '<path d="M6 15V10a4 4 0 014-4h5M33 6h5a4 4 0 014 4v5M42 33v5a4 4 0 01-4 4h-5M15 42h-5a4 4 0 01-4-4v-5"/><path d="M17 18v3M31 18v3M24 18v8h-2M18 32c3.5 3 8.5 3 12 0"/>',
  chevL: '<path d="M15 6l-6 6 6 6"/>', chevR: '<path d="M9 6l6 6-6 6"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  tg: '<path d="M21 4L3 11l6 2 2 6 3-4 5 4z"/><path d="M9 13l12-9"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  file: '<path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z"/><path d="M14 3v5h5"/>',
  table: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 10h16M4 15h16M10 4v16"/>',
  sync: '<path d="M20 12a8 8 0 01-14 5.3M4 12a8 8 0 0114-5.3"/><path d="M18 3v4h-4M6 21v-4h4"/>',
  bell: '<path d="M6 9a6 6 0 0112 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z"/><path d="M10 20a2 2 0 004 0"/>',
  out: '<path d="M15 4h3a2 2 0 012 2v12a2 2 0 01-2 2h-3M10 16l-4-4 4-4M6 12h10"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/>',
  book: '<path d="M5 5a2 2 0 012-2h12v15H7a2 2 0 00-2 2z"/><path d="M5 20a2 2 0 002 1h12v-3M9 7h6"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21"/>',
  clip: '<path d="M20 11.5l-8.2 8.2a5 5 0 01-7.1-7.1l8.5-8.5a3.4 3.4 0 014.8 4.8l-8.4 8.4a1.8 1.8 0 01-2.6-2.6l7.6-7.6"/>',
  dots: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  pin: '<path d="M9 4h6l-1 6 4 3v2H6v-2l4-3zM12 15v6"/>',
  archive: '<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11h14V8M10 12h4"/>',
  tpl: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  arrow: '<path d="M19 12H5M11 6l-6 6 6 6"/>'
};
const ic = (n, extra = '') => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" ${extra}>${P[n] || ''}</svg>`;
const faceIc = () => `<svg class="ico" viewBox="0 0 48 48" aria-hidden="true">${P.face}</svg>`;

/* ── التواريخ: هجري وميلادي ── */
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => ymd(new Date());
const toDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const addDays = (s, n) => { const d = toDate(s); d.setDate(d.getDate() + n); return ymd(d); };
const diffDays = (a, b) => Math.round((toDate(a) - toDate(b)) / 864e5);
const localYmd = iso => iso ? ymd(new Date(iso)) : '';
const nowIso = () => new Date().toISOString();
const WD = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const WD1 = ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'];
const WDS = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
const GM = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const HM = ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
let HF = null;
try { HF = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric' }); } catch (e) {}
const hc = {};
function hij(s) {
  if (hc[s]) return hc[s];
  let r = null;
  if (HF) {
    try {
      const p = {}; HF.formatToParts(toDate(s)).forEach(x => p[x.type] = x.value);
      r = { d: parseInt(p.day, 10), m: parseInt(p.month, 10), y: parseInt(p.year || p.relatedYear, 10) };
      if (!(r.y > 1400 && r.y < 1600)) r = null;
    } catch (e) { r = null; }
  }
  if (!r) { // حساب جدولي احتياطي
    const [gy, gm, gd] = s.split('-').map(Number);
    const jd = Math.floor(Date.UTC(gy, gm - 1, gd) / 864e5 + 2440588);
    const l0 = jd - 1948440 + 10632, n = Math.floor((l0 - 1) / 10631);
    let l = l0 - 10631 * n + 354;
    const j = Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) + Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
    l = l - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) - Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;
    const m = Math.floor((24 * l) / 709);
    r = { d: l - Math.floor((709 * m) / 24), m, y: 30 * n + j - 30 };
  }
  return (hc[s] = r);
}
const g = s => { const [y, m, d] = s.split('-').map(Number); return { y, m, d }; };
const hLong = s => { const h = hij(s); return `${h.d} ${HM[h.m - 1]} ${h.y} هـ`; };
const gLong = s => { const x = g(s); return `${x.d} ${GM[x.m - 1]} ${x.y} م`; };
const dayFull = s => `${WD[toDate(s).getDay()]} ${hLong(s)} · ${gLong(s)}`;
const dayShort = s => { const h = hij(s); return `${WD[toDate(s).getDay()]} ${h.d} ${HM[h.m - 1]}`; };
const daysWord = n => n === 1 ? 'يوماً' : n === 2 ? 'يومين' : n <= 10 ? `${n} أيام` : `${n} يوماً`;
function fmtTime(hm) {
  if (!hm) return '';
  let [h, m] = hm.split(':').map(Number);
  const s = h < 12 ? 'ص' : 'م'; h = h % 12 || 12;
  return `${h}:${pad(m)} ${s}`;
}
function relDue(t) {
  if (!t.dueDate) return 'بلا موعد';
  const n = diffDays(t.dueDate, today()), tm = t.dueTime ? ' · ' + fmtTime(t.dueTime) : '';
  if (t.status === 'done') return 'أُنجزت ' + (t.completedAt ? dayShort(localYmd(t.completedAt)) : '');
  if (n === 0) return (t.dueTime ? fmtTime(t.dueTime) : 'اليوم');
  if (n === 1) return 'غداً' + tm;
  if (n === -1) return 'متأخرة يوماً';
  if (n < 0) return 'متأخرة ' + daysWord(-n);
  return dayShort(t.dueDate) + tm;
}

/* ── البيانات ── */
const ent = id => S.entities.find(e => e.id === id) || { id, short: '—', name: '—', color: '#6B655C' };
const live = () => Object.values(S.tasks).filter(t => t.deleted !== '1');
const isLate = t => t.status !== 'done' && t.dueDate && t.dueDate < today();
const byDue = (a, b) => ((a.dueDate || '9') + (a.dueTime || '99')).localeCompare((b.dueDate || '9') + (b.dueTime || '99'));
const uid = () => 'T' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
function newTask(o = {}) {
  const n = nowIso();
  return Object.assign({ id: uid(), title: '', notes: '', entity: S.prefs.lastEnt || 'amjad', dueDate: today(), dueTime: '', reminders: 'at',
    priority: 'normal', visibility: 'ent', assignee: '', repeat: 'none', status: 'open', createdAt: n, updatedAt: n, completedAt: '', deleted: '', owner: 'me' }, o);
}
const KINDS = { tasks: 'tasks', notebooks: 'nb', items: 'items' };
const coll = k => S[KINDS[k]];
function persist() { store.set('tasks', S.tasks); store.set('notebooks', S.nb); store.set('items', S.items); store.set('queue', S.queue); }
function saveRec(kind, r) {
  r.updatedAt = nowIso();
  coll(kind)[r.id] = r;
  const key = kind + ':' + r.id;
  if (!S.queue.includes(key)) S.queue.push(key);
  persist();
  scheduleSync();
}
function save(t) { saveRec('tasks', t); }

/* ── الاتصال بالخادم ── */
async function api(action, data = {}, server) {
  if (S.demo && !server) return demoApi(action, data);
  const ctl = new AbortController();
  const tm = setTimeout(() => ctl.abort(), 25000);
  try {
    const r = await fetch(server || S.server, { method: 'POST', redirect: 'follow', signal: ctl.signal,
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(Object.assign({ action, token: S.token }, data)) });
    const j = await r.json();
    if (!j.ok) throw new Error(j.error || 'خطأ غير معروف');
    return j.data;
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('انتهت مهلة الاتصال');
    if (e instanceof TypeError || e instanceof SyntaxError) throw new Error('تعذّر الاتصال بالخادم');
    throw e;
  } finally { clearTimeout(tm); }
}

let syncTimer = null, syncing = false;
function scheduleSync(ms = 700) { if (S.demo || !S.server) return; clearTimeout(syncTimer); syncTimer = setTimeout(sync, ms); }
async function sync() {
  if (S.demo || !S.server || !S.token || syncing) return;
  if (!navigator.onLine) return setSync('offline');
  syncing = true; setSync('busy');
  const changes = { tasks: [], notebooks: [], items: [] }, stamp = {};
  S.queue.forEach(k => { const [kind, id] = k.split(':'); const r = coll(kind) && coll(kind)[id]; if (r) { changes[kind].push(r); stamp[k] = r.updatedAt; } });
  try {
    const r = await api('sync', { since: S.since, changes });
    S.queue = S.queue.filter(k => { if (!(k in stamp)) return true; const [kind, id] = k.split(':'); const x = coll(kind)[id]; return !!x && x.updatedAt !== stamp[k]; });
    let changed = false;
    Object.keys(KINDS).forEach(kind => (r[kind] || []).forEach(t => {
      const c = coll(kind), l = c[t.id];
      if (!l || (!S.queue.includes(kind + ':' + t.id) && (t.updatedAt || '') >= (l.updatedAt || ''))) {
        if (!l || JSON.stringify(l) !== JSON.stringify(t)) changed = true;
        c[t.id] = t;
      }
    }));
    if (r.entities && r.entities.length) { S.entities = r.entities; store.set('entities', S.entities); changed = true; }
    S.since = r.now; store.set('since', S.since); store.set('lastSync', Date.now());
    persist(); setSync('ok');
    if (changed) softRender();
  } catch (e) {
    if (e.message === 'AUTH') { setSync('err'); syncing = false; return reauth(); }
    setSync(navigator.onLine ? 'err' : 'offline');
  } finally {
    syncing = false;
    if (S.queue.length && S.sync === 'ok') scheduleSync(1500);
  }
}
function setSync(s) {
  S.sync = s;
  const d = $('#syncdot');
  if (d) d.style.background = { ok: 'var(--sage)', busy: '#C9A227', err: 'var(--clay)', offline: 'var(--muted)', idle: 'transparent' }[s] || 'transparent';
}
async function reauth() {
  if (S.bio && S.bio.deviceToken) {
    try { const r = await api('bioLogin', S.bio); S.token = r.token; store.set('token', S.token); saveSwCfg(); return sync(); } catch (e) {}
  }
  S.token = ''; store.del('token'); S.entered = false; renderLogin();
}

/* ── وضع التجربة ── */
function demoApi(action, d) {
  const st = Object.assign({ email: 'you@example.com', tgLinked: false, tgHasToken: false, ntfyTopic: 'kunnasha-demo', autoDaily: true, autoWeekly: true, autoMonthly: false }, store.get('demoSettings', {}));
  switch (action) {
    case 'login': case 'bioLogin': return { token: 'demo' };
    case 'registerDevice': return { deviceToken: 'demo-device' };
    case 'getSettings': return Object.assign(st, { entities: S.entities });
    case 'saveSettings': { const n = Object.assign(st, d); delete n.action; delete n.token; store.set('demoSettings', n); if (d.entities) { S.entities = d.entities; store.set('entities', S.entities); } return Object.assign(n, { entities: S.entities }); }
    case 'testNotify': return { telegram: 'وضع التجربة', email: 'وضع التجربة', ntfy: 'وضع التجربة' };
    case 'sendReport': return { sent: 'وضع التجربة' };
    case 'changePassword': return { token: 'demo' };
    default: return {};
  }
}
function demoSeed() {
  const t = today(), D = n => addDays(t, n), now = Date.now();
  const L = [
    ['arma', 'تحصيل دفعات مستأجري برج الياسمين', -2, '', 'urgent'],
    ['amjad', 'تسليم تقرير الحضور الشهري', -1, '', 'high'],
    ['amjad', 'اعتماد جدول الاختبارات النهائية', 0, '09:00', 'urgent'],
    ['arma', 'معاينة أرض حي النرجس مع المقاول', 0, '11:30', 'normal', 'shared', 'أبو خالد'],
    ['quran', 'اختبار حفظ جزء عمّ لطلاب الحلقة الثانية', 0, '16:00'],
    ['furqan', 'مراجعة ميزانية النشاط الطلابي', 0, '20:00', 'high', 'priv'],
    ['quran', 'حفل تكريم الحفّاظ المتميزين', 2, '19:30'],
    ['me', 'ترتيب زيارة الوالدة', 3, '', 'normal', 'home'],
    ['amjad', 'اجتماع مجلس الآباء والمعلمين', 5, '10:00', 'high', 'shared', 'عمر'],
    ['furqan', 'تجديد عقد صيانة المباني', 6, '12:00'],
    ['arma', 'اجتماع المستثمرين الشهري', 9, '13:00', 'normal', 'ent', '', 'monthly'],
    ['quran', 'تسجيل طلاب الحلقات الجديدة', 14, ''],
    ['furqan', 'اعتماد نتائج الطلاب', 16, '11:00'],
    ['me', 'موعد صيانة السيارة', 16, '17:00', 'normal', 'priv']
  ];
  const tasks = {};
  L.forEach(x => { const k = newTask({ entity: x[0], title: x[1], dueDate: D(x[2]), dueTime: x[3], priority: x[4] || 'normal', visibility: x[5] || 'ent', assignee: x[6] || '', repeat: x[7] || 'none', reminders: 'at,day' }); tasks[k.id] = k; });
  const T = {
    amjad: ['اعتماد خطة الفصل الدراسي', 'زيارة صفية للمعلمين', 'اجتماع لجنة التميز', 'مراجعة كشوف الرواتب', 'تحديث بيانات نظام نور'],
    arma: ['توقيع عقد إيجار المعرض', 'تحصيل إيجارات الربع', 'مراجعة عقود الصيانة', 'تسويق الوحدات الجديدة'],
    quran: ['صرف مكافآت معلمي الحلقات', 'اختبار الحفظ الشهري', 'متابعة حضور الطلاب', 'اعتماد خطة الحفظ'],
    furqan: ['اعتماد جدول المناوبة', 'شراء الوسائل التعليمية', 'ورشة تدريب المعلمين', 'اجتماع أولياء الأمور'],
    me: ['تجديد رخصة القيادة', 'حجز موعد الأسنان']
  };
  const keys = ['amjad', 'arma', 'quran', 'furqan', 'amjad', 'quran', 'me', 'arma', 'furqan', 'amjad'];
  for (let i = 0; i < 58; i++) {
    const e = keys[i % keys.length], ago = (i * 41) % 170 + (i % 3);
    const done = new Date(now - ago * 864e5);
    const k = newTask({ entity: e, title: T[e][i % T[e].length], dueDate: ymd(done), status: 'done', completedAt: done.toISOString(),
      createdAt: new Date(done - ((i % 5) + 1) * 864e5).toISOString() });
    tasks[k.id] = k;
  }
  return tasks;
}

/* ── التنقل والعرض ── */
const VIEWS = { home: vHome, tasks: vTasks, calendar: vCalendar, reports: vReports, settings: vSettings, notebooks: () => vNotebooks(), notebook: () => vNotebook() };
function go(v, keep) {
  if (!VIEWS[v]) v = 'home';
  S.view = v;
  try { history.replaceState(null, '', '#' + v); } catch (e) {}
  render();
  if (!keep) window.scrollTo(0, 0);
}
function render() {
  afterRender = () => {};
  $('#view').innerHTML = VIEWS[S.view]();
  renderNav();
  setSync(S.sync);
  afterRender();
}
function softRender() {
  const a = document.activeElement;
  if ($('#sheet').classList.contains('on') || (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName))) return;
  const y = window.scrollY; render(); window.scrollTo(0, y);
}
function renderNav() {
  const n = $('#nav'); n.classList.remove('hidden');
  const item = (v, label, icon) => `<a href="#${v}" data-go="${v}" ${S.view === v ? 'aria-current="page"' : ''}>${ic(icon)}${label}</a>`;
  n.querySelector('.in').innerHTML = item('home', 'الرئيسية', 'home') + item('tasks', 'المهام', 'tasks') +
    `<div><button class="fab" data-act="new" aria-label="إضافة مهمة">${ic('plus')}</button></div>` +
    item('notebooks', 'الكنّاشات', 'book') + item('calendar', 'التقويم', 'cal');
}
let afterRender = () => {};

/* ── الرئيسية ── */
function vHome() {
  const t = today(), all = live(), open = all.filter(x => x.status !== 'done');
  const late = open.filter(isLate).sort(byDue);
  const tod = all.filter(x => x.dueDate === t && (x.status !== 'done' || localYmd(x.completedAt) === t)).sort(byDue);
  const hn = hij(t);
  const inMonth = iso => { const h = hij(localYmd(iso)); return h.m === hn.m && h.y === hn.y; };
  const doneM = all.filter(x => x.status === 'done' && x.completedAt && inMonth(x.completedAt)).length;
  const dueM = open.filter(x => x.dueDate && (x.dueDate <= t || (hij(x.dueDate).m === hn.m && hij(x.dueDate).y === hn.y))).length;
  const rate = doneM + dueM ? Math.round(doneM / (doneM + dueM) * 100) : 0;
  const C = 276.5, hr = new Date().getHours();
  const ents = S.entities.filter(e => e.id !== 'me').map(e => {
    const mine = all.filter(x => x.entity === e.id && x.visibility !== 'priv');
    const o = mine.filter(x => x.status !== 'done').length, d = mine.length - o;
    return { e, o, pct: mine.length ? Math.round(d / mine.length * 100) : 0 };
  });
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(t, i), n = open.filter(x => x.dueDate === d).length;
    return `<button class="day ${i ? '' : 'today'}" data-act="calday" data-d="${d}" aria-label="${dayShort(d)}، ${n} مهام">
      <span>${WD1[toDate(d).getDay()]}</span><b>${g(d).d}</b><span class="hj">${hij(d).d}</span><span class="dots">${'•'.repeat(Math.min(n, 3))}</span></button>`;
  }).join('');
  return `
  <header class="top">
    <div class="brand"><img src="icons/icon-192.png" alt="">كنّاشة</div>
    <div class="row">
      <button class="icon-btn" data-act="search" aria-label="بحث">${ic('search')}</button>
      <button class="icon-btn" data-go="reports" aria-label="التقارير">${ic('chart')}</button>
      <button class="icon-btn" data-go="settings" aria-label="الإعدادات">${ic('gear')}<span id="syncdot" class="sync-dot"></span></button>
    </div>
  </header>
  <section class="greet">
    <h1>${hr < 12 ? 'صباح الخير' : 'مساء الخير'}</h1>
    <p>${WD[toDate(t).getDay()]} ${hLong(t)} · ${gLong(t)}</p>
  </section>
  <div class="card quick">
    <button class="mic-btn" data-act="quicknote" aria-label="ملاحظة صوتية سريعة">${ic('mic')}</button>
    <button class="grow" data-act="quicknote" style="text-align:right"><b style="font-weight:600">ملاحظة سريعة</b><span class="small muted">اضغط وتحدّث… تُحفظ في كنّاشتك فوراً</span></button>
  </div>
  <section class="card summary" aria-label="ملخص">
    <div class="ring">
      <svg viewBox="0 0 104 104" role="img" aria-label="نسبة الإنجاز ${rate}%"><circle cx="52" cy="52" r="44" stroke="var(--track)"/><circle class="bar" cx="52" cy="52" r="44" stroke-dasharray="${(rate / 100 * C).toFixed(1)} ${C}"/></svg>
      <div class="center"><span class="num" style="font-weight:700;font-size:26px">${rate}%</span><span class="small muted" style="font-size:11px">هذا الشهر</span></div>
    </div>
    <div class="stats">
      <div><div class="num">${tod.filter(x => x.status !== 'done').length}</div><div class="small muted">مهام اليوم</div></div>
      <div><div class="num" style="color:var(--clay-ink)">${late.length}</div><div class="small muted">متأخرة</div></div>
      <div><div class="num">${open.length}</div><div class="small muted">مفتوحة</div></div>
      <div><div class="num" style="color:var(--sage-ink)">${doneM}</div><div class="small muted">أُنجزت في ${HM[hn.m - 1]}</div></div>
    </div>
  </section>
  ${late.length ? `<button class="alert" data-act="showlate">${ic('clock', 'style="color:var(--clay-ink)"')}
    <span style="flex:1"><b style="font-weight:600">${late.length === 1 ? 'مهمة متأخرة' : late.length === 2 ? 'مهمتان متأخرتان' : late.length + ' مهام متأخرة'}،</b> أقدمها: ${esc(late[0].title)}</span>${ic('chevL', 'style="color:var(--clay-ink)"')}</button>` : ''}
  <section style="display:flex;flex-direction:column;gap:12px">
    <h2 class="h2">جهاتي</h2>
    <div class="ents">${ents.map(x => `
      <button class="card ent" style="--c:${x.e.color}" data-act="filterent" data-e="${x.e.id}">
        <span class="ribbon"></span><b>${esc(x.e.short)}</b>
        <span class="small muted" style="font-size:12px;line-height:1.4">${esc(x.e.name)}</span>
        <span class="between small"><span>${x.o} مفتوحة</span><span class="num" dir="ltr" style="font-size:14px;unicode-bidi:isolate">${x.pct}%</span></span>
        <span class="bar-track"><i style="width:${x.pct}%"></i></span>
      </button>`).join('')}</div>
  </section>
  ${homeNotebooks()}
  <section style="display:flex;flex-direction:column;gap:12px">
    <div class="between"><h2 class="h2">هذا الأسبوع</h2><span style="font-family:var(--f-ar);color:var(--muted)">${HM[hn.m - 1]} ${hn.y}</span></div>
    <div class="week">${week}</div>
  </section>
  <section style="display:flex;flex-direction:column;gap:10px">
    <div class="between"><h2 class="h2">مهام اليوم</h2><a class="link" href="#tasks" data-go="tasks">عرض الكل</a></div>
    <div class="list">${tod.length ? tod.map(card).join('') : `<div class="empty">لا مهام اليوم… يوم خفيف</div>`}</div>
  </section>`;
}

/* ── بطاقة المهمة ── */
function card(t) {
  const e = ent(t.entity), done = t.status === 'done';
  const vis = t.visibility === 'priv' ? `<span class="row" style="gap:3px">${ic('lock')}خاصة</span>`
    : t.visibility === 'shared' ? `<span class="row" style="gap:3px">${ic('users')}${t.assignee ? 'مع ' + esc(t.assignee) : 'مشتركة'}</span>`
    : t.visibility === 'home' ? `<span class="row" style="gap:3px">${ic('homeheart')}عائلية</span>`
    : t.assignee ? `<span class="row" style="gap:3px">${ic('users')}${esc(t.assignee)}</span>` : '';
  return `<div class="task ${done ? 'done' : ''}" style="--c:${e.color}" data-id="${t.id}">
    <button class="check" data-act="toggle" data-id="${t.id}" aria-label="${done ? 'إلغاء إنجاز' : 'إنجاز'}: ${esc(t.title)}"><span><svg viewBox="0 0 24 24">${P.check}</svg></span></button>
    <button class="t-body" data-act="edit" data-id="${t.id}">
      <span class="t-title">${esc(t.title)}</span>
      <span class="meta"><span class="e"><i></i>${esc(e.short)}</span><span class="${isLate(t) ? 'late' : ''}">${relDue(t)}</span>${vis}${t.repeat && t.repeat !== 'none' ? `<span class="row" style="gap:3px">${ic('repeat')}</span>` : ''}${t.notebookId && S.nb[t.notebookId] && S.view !== 'notebook' ? `<span class="row" style="gap:3px">${ic('book')}${esc(S.nb[t.notebookId].title)}</span>` : ''}</span>
    </button>
    ${t.priority === 'urgent' && !done ? '<span class="ribbon" aria-label="عاجلة"></span>' : ''}
  </div>`;
}

/* ── المهام ── */
function vTasks() {
  const t = today(), f = S.f, q = f.q.trim();
  let all = live().filter(x => f.ent === 'all' || x.entity === f.ent);
  if (q) all = all.filter(x => (x.title + ' ' + x.notes + ' ' + x.assignee).includes(q));
  const open = all.filter(x => x.status !== 'done'), done = all.filter(x => x.status === 'done');
  const chips = [{ id: 'all', short: 'الكل', color: 'var(--ink)' }, ...S.entities].map(e =>
    `<button class="pill" style="--c:${e.color}" data-act="fent" data-e="${e.id}" aria-pressed="${f.ent === e.id}"><span class="dot" style="background:${e.color}"></span>${esc(e.short)}</button>`).join('');
  let groups = [];
  if (f.tab === 'open') {
    const G = [['متأخرة', open.filter(x => x.dueDate && x.dueDate < t), 'var(--clay-ink)'],
      ['اليوم · ' + dayShort(t), open.filter(x => x.dueDate === t), ''],
      ['غداً', open.filter(x => x.dueDate === addDays(t, 1)), ''],
      ['القادمة', open.filter(x => x.dueDate > addDays(t, 1)), ''],
      ['بلا موعد', open.filter(x => !x.dueDate), 'var(--muted)']];
    groups = G.filter(x => x[1].length).map(([title, list, c]) => ({ title, list: list.sort(byDue), c }));
  } else {
    const list = done.sort((a, b) => (b.completedAt || '').localeCompare(a.completedAt || '')).slice(0, 150);
    if (list.length) groups = [{ title: 'المكتملة', list, c: 'var(--sage-ink)' }];
  }
  afterRender = () => { const i = $('#q'); if (i && S.focusSearch) { i.focus(); S.focusSearch = false; } };
  return `
  <header class="between"><h1 class="h1">مهامي</h1><button class="icon-btn" data-go="settings" aria-label="الإعدادات">${ic('gear')}<span id="syncdot" class="sync-dot"></span></button></header>
  <label class="search">${ic('search', 'style="color:var(--muted)"')}<span class="sr">ابحث في المهام</span><input id="q" type="search" placeholder="ابحث في المهام…" value="${esc(f.q)}" data-model="q" autocomplete="off"></label>
  <div class="chips" role="group" aria-label="الجهة">${chips}</div>
  <div class="seg" role="group" aria-label="الحالة">
    <button data-act="ftab" data-v="open" aria-pressed="${f.tab === 'open'}">المفتوحة · ${open.length}</button>
    <button data-act="ftab" data-v="done" aria-pressed="${f.tab === 'done'}">المكتملة · ${done.length}</button>
  </div>
  <div id="tasklist" style="display:flex;flex-direction:column;gap:18px">
  ${groups.length ? groups.map(gr => `<section class="list"><h2 class="group-h" style="color:${gr.c || 'inherit'}"><span>${gr.title}</span><span class="muted" style="font-weight:500">${gr.list.length}</span></h2>${gr.list.map(card).join('')}</section>`).join('')
    : `<div class="empty">${q ? 'لا نتائج لهذا البحث' : f.tab === 'open' ? 'لا مهام مفتوحة… صفحة نظيفة' : 'لم تُنجز مهام بعد'}</div>`}
  </div>`;
}

/* ── التقويم ── */
function monthOf(anchor, hijriMode) {
  let s = anchor, e = anchor;
  if (hijriMode) {
    while (hij(s).d !== 1) s = addDays(s, -1);
    while (hij(addDays(e, 1)).d !== 1) e = addDays(e, 1);
  } else {
    const x = g(anchor);
    s = `${x.y}-${pad(x.m)}-01`;
    e = ymd(new Date(x.y, x.m, 0, 12));
  }
  return { s, e };
}
function vCalendar() {
  const t = today(), H = S.prefs.calHijri;
  const anchor = S.cal.anchor || t, sel = S.cal.sel || t;
  const { s, e } = monthOf(anchor, H);
  const days = []; for (let d = s; d <= e; d = addDays(d, 1)) days.push(d);
  const all = live();
  const byDay = {}; all.forEach(x => { if (x.dueDate) (byDay[x.dueDate] = byDay[x.dueDate] || []).push(x); });
  const hs = hij(s), he = hij(e), gs = g(s), ge = g(e);
  const title = H ? `${HM[hs.m - 1]} ${hs.y} هـ` : `${GM[gs.m - 1]} ${gs.y}`;
  const sub = H ? `${gs.d} ${GM[gs.m - 1]}${gs.y !== ge.y ? ' ' + gs.y : ''} – ${ge.d} ${GM[ge.m - 1]} ${ge.y}`
    : (hs.m === he.m ? `${HM[hs.m - 1]} ${hs.y} هـ` : `${HM[hs.m - 1]} – ${HM[he.m - 1]} ${he.y} هـ`);
  const blanks = toDate(s).getDay();
  const cells = '<span></span>'.repeat(blanks) + days.map(d => {
    const list = (byDay[d] || []).filter(x => x.status !== 'done');
    const main = H ? hij(d).d : g(d).d, sub2 = H ? g(d).d : hij(d).d;
    return `<button class="cell ${d === t ? 'today' : ''} ${d === sel ? 'sel' : ''}" data-act="calsel" data-d="${d}" aria-label="${dayFull(d)}، ${list.length} مهام" aria-pressed="${d === sel}">
      <b>${main}</b><small>${sub2}</small><span class="dots">${list.slice(0, 3).map(x => `<i style="background:${ent(x.entity).color}"></i>`).join('')}</span></button>`;
  }).join('');
  const agenda = (byDay[sel] || []).sort(byDue);
  return `
  <header class="between">
    <h1 class="h1">التقويم</h1>
    <div class="seg" style="width:150px" role="group" aria-label="التقويم الأساسي">
      <button data-act="calmode" data-v="h" aria-pressed="${H}">هجري</button><button data-act="calmode" data-v="g" aria-pressed="${!H}">ميلادي</button>
    </div>
  </header>
  <div class="between">
    <button class="icon-btn" data-act="calnav" data-v="-1" aria-label="الشهر السابق">${ic('chevR')}</button>
    <button data-act="caltoday" style="text-align:center;min-height:44px">
      <div style="font-family:var(--f-ar);font-weight:700;font-size:26px;line-height:1.2">${title}</div>
      <div class="small muted">${sub}</div>
    </button>
    <button class="icon-btn" data-act="calnav" data-v="1" aria-label="الشهر التالي">${ic('chevL')}</button>
  </div>
  <div class="card cal">
    <div class="cal-head">${WDS.map(w => `<span>${w}</span>`).join('')}</div>
    <div class="cal-grid">${cells}</div>
  </div>
  <div class="legend">${S.entities.map(x => `<span><i style="background:${x.color}"></i>${esc(x.short)}</span>`).join('')}</div>
  <section class="list">
    <div class="between"><h2 class="h2" style="font-size:17px">${dayShort(sel)} · ${g(sel).d} ${GM[g(sel).m - 1]}${sel === t ? ' (اليوم)' : ''}</h2>
      <button class="link" data-act="newon" data-d="${sel}">+ مهمة</button></div>
    ${agenda.length ? agenda.map(card).join('') : '<div class="empty" style="padding:16px">يوم خفيف… لا مهام فيه</div>'}
  </section>`;
}

/* ── التقارير ── */
const PERIODS = { week: ['الأسبوع', 7], month: ['الشهر', 30], term: ['الفصل', 120] };
function reportData(per) {
  const t = today(), [label, n] = PERIODS[per], from = addDays(t, -n + 1);
  const all = live().filter(x => x.visibility !== 'priv');
  const doneP = all.filter(x => x.status === 'done' && localYmd(x.completedAt) >= from);
  const open = all.filter(x => x.status !== 'done');
  const late = open.filter(isLate);
  const due = open.filter(x => x.dueDate && x.dueDate <= t).length;
  const rate = doneP.length + due ? Math.round(doneP.length / (doneP.length + due) * 100) : 0;
  const avg = doneP.length ? (doneP.reduce((a, x) => a + Math.max(0, (new Date(x.completedAt) - new Date(x.createdAt)) / 864e5), 0) / doneP.length) : 0;
  const ents = S.entities.map(e => {
    const d = doneP.filter(x => x.entity === e.id).length, o = open.filter(x => x.entity === e.id), l = o.filter(isLate).length;
    return { e, d, o: o.length - l, l, total: d + o.length, pct: d + o.length ? Math.round(d / (d + o.length) * 100) : 0 };
  }).filter(x => x.total);
  return { label, from, t, doneP, open, late, rate, avg, ents };
}
function vReports() {
  const per = S.rep.per, r = reportData(per);
  const max = Math.max(1, ...r.ents.map(x => x.total));
  const hn = hij(r.t);
  const months = Array.from({ length: 6 }, (_, i) => { let m = hn.m - 5 + i, y = hn.y; if (m < 1) { m += 12; y--; } return { m, y, v: 0 }; });
  live().forEach(x => { if (x.status === 'done' && x.completedAt) { const h = hij(localYmd(x.completedAt)); const k = months.find(o => o.m === h.m && o.y === h.y); if (k) k.v++; } });
  const mmax = Math.max(1, ...months.map(m => m.v));
  const st = S.settings;
  const sw = (k, title, sub) => `<button class="switch-row" role="switch" aria-checked="${!!st[k]}" data-act="auto" data-k="${k}">
      <span style="flex:1;display:flex;flex-direction:column;gap:2px"><span style="font-size:15px;font-weight:500">${title}</span><span class="small muted" style="font-size:12px">${sub}</span></span><span class="switch"></span></button>`;
  return `
  <header class="between"><div><h1 class="h1">التقارير</h1><span style="font-family:var(--f-ar);font-size:16px;color:var(--muted)">${per === 'month' ? HM[hn.m - 1] + ' ' + hn.y : 'آخر ' + PERIODS[per][1] + ' يوماً'}</span></div><button class="icon-btn" data-go="home" aria-label="رجوع">${ic('chevL')}</button></header>
  <div class="seg" role="group" aria-label="الفترة">${Object.keys(PERIODS).map(k => `<button data-act="per" data-v="${k}" aria-pressed="${per === k}">${PERIODS[k][0]}</button>`).join('')}</div>
  <div class="kpis">
    <div class="card kpi"><span class="small muted">مهام منجزة</span><span class="num">${r.doneP.length}</span><span class="small muted" style="font-size:12px">خلال ${r.label}</span></div>
    <div class="card kpi"><span class="small muted">نسبة الإنجاز</span><span class="num" style="color:var(--sage-ink)">${r.rate}%</span><span class="small muted" style="font-size:12px">من المهام المستحقة</span></div>
    <div class="card kpi"><span class="small muted">متأخرة الآن</span><span class="num" style="color:var(--clay-ink)">${r.late.length}</span><span class="small muted" style="font-size:12px">تحتاج متابعتك</span></div>
    <div class="card kpi"><span class="small muted">متوسط الإنجاز</span><span class="num">${r.avg.toFixed(1)}</span><span class="small muted" style="font-size:12px">يوم لكل مهمة</span></div>
  </div>
  <section class="card" style="padding:18px;display:flex;flex-direction:column;gap:16px">
    <div class="between" style="flex-wrap:wrap"><h2 class="h2" style="font-size:17px">حسب الجهة</h2>
      <span class="legend" style="font-size:11px"><span><i style="background:var(--sage);border-radius:3px"></i>منجزة</span><span><i style="background:var(--line);border-radius:3px"></i>مفتوحة</span><span><i style="background:var(--clay);border-radius:3px"></i>متأخرة</span></span></div>
    ${r.ents.length ? r.ents.map(x => `<div style="display:flex;flex-direction:column;gap:6px">
      <div class="between small" style="font-size:14px"><b style="color:${x.e.color};font-weight:600">${esc(x.e.short)}</b><span class="muted">${x.d} من ${x.total} · <b class="num" dir="ltr" style="font-size:14px;color:var(--ink);unicode-bidi:isolate">${x.pct}%</b></span></div>
      <div class="stack"><div style="width:${Math.round(x.total / max * 100)}%">
        <span style="flex:${x.d} 1 0;background:var(--sage)"></span><span style="flex:${x.o} 1 0;background:var(--line)"></span><span style="flex:${x.l} 1 0;background:var(--clay)"></span></div></div></div>`).join('')
      : '<div class="muted small">لا بيانات في هذه الفترة</div>'}
  </section>
  <section class="card" style="padding:18px;display:flex;flex-direction:column;gap:12px">
    <h2 class="h2" style="font-size:17px">المهام المنجزة عبر الأشهر</h2>
    <div class="cols" role="img" aria-label="المنجز في آخر ستة أشهر هجرية: ${months.map(m => HM[m.m - 1] + ' ' + m.v).join('، ')}">
      ${months.map((m, i) => `<div><span class="num" style="font-size:13px">${m.v}</span><i style="height:${Math.round(m.v / mmax * 120)}px;${i === 5 ? 'background:var(--sage)' : ''}"></i></div>`).join('')}
    </div>
    <div class="cols-l">${months.map(m => `<span>${HM[m.m - 1]}</span>`).join('')}</div>
  </section>
  <section style="display:flex;flex-direction:column;gap:12px">
    <h2 class="h2" style="font-size:17px">تصدير وإرسال</h2>
    <div class="grid2">
      <button class="tile" data-act="pdf">${ic('file', 'style="color:var(--clay-ink)"')}ملف PDF</button>
      <button class="tile" data-act="csv">${ic('table', 'style="color:var(--sage-ink)"')}ملف Excel</button>
      <button class="tile" data-act="sendrep" data-v="telegram">${ic('tg', 'style="color:#4F6D8A"')}إلى تليجرام</button>
      <button class="tile" data-act="sendrep" data-v="email">${ic('mail')}بالإيميل</button>
    </div>
  </section>
  <section class="card" style="padding:6px 18px">
    <h2 class="h2" style="font-size:17px;margin:12px 0 4px">التقارير التلقائية</h2>
    ${sw('autoDaily', 'الملخص الصباحي', 'كل يوم 7:30 ص · تليجرام والإيميل وntfy')}
    ${sw('autoWeekly', 'التقرير الأسبوعي', 'كل خميس 8:00 م · الإيميل وتليجرام')}
    ${sw('autoMonthly', 'التقرير الشهري', 'آخر يوم من كل شهر هجري')}
  </section>`;
}

/* ── الإعدادات ── */
function vSettings() {
  const st = S.settings, last = store.get('lastSync', 0);
  afterRender = async () => {
    let changed = false;
    if (!S.bioOk) { S.bioOk = await bioAvailable() ? 'yes' : 'no'; changed = true; }
    const ps = await pushStatus(); if (ps !== S.pushSt) { S.pushSt = ps; changed = true; }
    if (changed && S.view === 'settings') softRender();
  };
  const row = (inner) => `<div style="padding:14px 0;border-top:1px solid var(--line2);display:flex;flex-direction:column;gap:10px">${inner}</div>`;
  const sec = (title, body) => `<section class="card" style="padding:4px 18px 8px"><h2 class="h2" style="font-size:17px;margin:14px 0 2px">${title}</h2>${body}</section>`;
  return `
  <header class="between"><h1 class="h1">الإعدادات</h1><button class="icon-btn" data-go="home" aria-label="رجوع">${ic('chevL')}</button></header>
  ${S.demo ? `<div class="alert" style="background:var(--sage-soft)">${ic('bell')}<span style="flex:1">أنت في <b>وضع التجربة</b>: البيانات وهمية ومحفوظة على هذا الجهاز فقط.</span></div>` : ''}
  ${sec('الدخول والأمان', `
    ${row(`<div class="between"><span class="row">${faceIc()}<span><b style="font-weight:600">بصمة الوجه</b><br><span class="small muted">${S.bio ? 'مفعّلة على هذا الجهاز' : S.bioOk === 'no' ? 'غير متاحة في هذا المتصفح' : 'غير مفعّلة'}</span></span></span>
      ${S.bio ? `<button class="pill" data-act="biooff">إيقاف</button>` : `<button class="pill" style="--c:var(--ink)" aria-pressed="true" data-act="bioon" ${S.bioOk === 'no' ? 'disabled' : ''}>تفعيل</button>`}</div>`)}
    ${S.bio ? `<button class="switch-row" role="switch" aria-checked="${S.prefs.lock}" data-act="pref" data-k="lock"><span style="flex:1">اطلب البصمة عند فتح كنّاشة</span><span class="switch"></span></button>` : ''}
    ${row(`<div class="grid2"><button class="btn ghost" data-act="chpw" style="min-height:46px;font-size:14px">تغيير كلمة المرور</button><button class="btn danger" data-act="logout" style="min-height:46px;font-size:14px">${ic('out')}تسجيل الخروج</button></div>`)}
  `)}
  ${sec('التنبيهات', `
    ${row(pushRow())}
    ${row(`<label class="field"><span class="label">${ic('mail')} الإيميل الذي تصله التذكيرات</span><div class="row"><input class="input" id="s-email" type="email" inputmode="email" value="${esc(st.email || '')}" placeholder="name@example.com" dir="ltr"><button class="pill" data-act="savemail">حفظ</button></div></label>`)}
    ${row(`<div class="field"><span class="label">${ic('tg')} تليجرام ${st.tgLinked ? `<b style="color:var(--sage-ink)">· مربوط${st.tgName ? ' مع ' + esc(st.tgName) : ''}</b>` : st.tgHasToken ? '<b style="color:var(--clay-ink)">· بانتظار /start</b>' : ''}</span>
      <div class="row"><input class="input" id="s-tg" type="password" placeholder="${st.tgHasToken ? '•••••• (محفوظ)' : '123456789:AAH…'}" dir="ltr" autocomplete="off"><button class="pill" data-act="savetg">حفظ</button></div>
      <span class="hint">${st.tgLinked ? 'تصلك التذكيرات والملخص على تليجرام، ويمكنك محادثة البوت: اكتب «اليوم» أو «+ مهمة جديدة».'
        : st.tgHasToken ? `الرمز محفوظ. افتح ${st.tgBot ? `<a href="https://t.me/${esc(st.tgBot)}" target="_blank" rel="noopener" style="color:var(--sage-ink);font-weight:600" dir="ltr">@${esc(st.tgBot)}</a>` : 'البوت'} وأرسل له أي رسالة، ثم اضغط «تحقّق».`
        : 'أنشئ بوتاً من @BotFather، الصق رمزه هنا واضغط حفظ، ثم افتح البوت وأرسل له أي رسالة.'}</span>
      ${st.tgHasToken && !st.tgLinked ? `<button class="pill" style="align-self:flex-start" data-act="tgcheck">${ic('sync')}تحقّق من الربط</button>` : ''}</div>`)}
    ${row(`<div class="field"><span class="label">${ic('bell')} إشعارات الجوال (ntfy)</span>
      <div class="row"><code class="input" style="display:flex;align-items:center;font-size:14px;overflow:auto" dir="ltr">${esc(st.ntfyTopic || '—')}</code><button class="pill" data-act="copy" data-v="${esc(st.ntfyTopic || '')}" aria-label="نسخ">${ic('copy')}</button></div>
      <span class="hint">اختياري. إشعارات كنّاشة المباشرة أعلاه تغني عنه.</span>
      <button class="switch-row" role="switch" aria-checked="${!st.ntfyOff}" data-act="ntfytoggle" style="padding:4px 0 0"><span style="flex:1;font-size:14px">الإرسال إلى ntfy</span><span class="switch"></span></button></div>`)}
    ${row(`<button class="btn ghost" data-act="testnotify">${ic('bell')}أرسل تنبيهاً تجريبياً</button>`)}
  `)}
  ${sec('الجهات', `${S.entities.map((e, i) => row(`<div class="row"><span style="width:12px;height:36px;border-radius:4px;background:${e.color};flex-shrink:0"></span>
      <input class="input" style="height:44px;flex:2" data-ent="${i}" data-k="name" value="${esc(e.name)}" aria-label="اسم الجهة">
      <input class="input" style="height:44px;flex:1" data-ent="${i}" data-k="short" value="${esc(e.short)}" aria-label="الاسم المختصر"></div>`)).join('')}
    ${row(`<button class="btn ghost" data-act="saveents">حفظ أسماء الجهات</button>`)}`)}
  ${sec('المظهر', row(`<div class="seg" role="group" aria-label="المظهر">${[['auto', 'تلقائي'], ['light', 'نهاري'], ['dark', 'ليلي']].map(([k, l]) => `<button data-act="theme" data-v="${k}" aria-pressed="${S.prefs.theme === k}">${l}</button>`).join('')}</div>`))}
  ${sec('البيانات والمزامنة', `
    ${row(`<div class="between"><span><b style="font-weight:600">آخر مزامنة</b><br><span class="small muted">${S.demo ? 'وضع التجربة' : last ? new Date(last).toLocaleString('ar-SA-u-nu-latn', { dateStyle: 'medium', timeStyle: 'short' }) : 'لم تتم بعد'}${S.queue.length ? ' · ' + S.queue.length + ' بانتظار الإرسال' : ''}</span></span>
      <button class="pill" data-act="syncnow">${ic('sync')}مزامنة</button></div>`)}
    ${row(`<div class="grid2"><button class="btn ghost" data-act="backup" style="min-height:46px;font-size:14px">نسخة احتياطية</button>
      <button class="btn ghost" data-act="server" style="min-height:46px;font-size:14px">${S.demo ? 'ربط الخادم' : 'رابط الخادم'}</button></div>`)}
  `)}
  <p class="small muted" style="text-align:center;font-family:var(--f-ar);font-size:16px">كنّاشة ${VERSION} · تابِعْ وأَنجِزْ</p>`;
}

/* ── نافذة المهمة (إضافة وتعديل) ── */
const REMS = [['at', 'عند الموعد'], ['hour', 'قبل ساعة'], ['morn', 'صباح اليوم'], ['day', 'قبل يوم']];
const REPEATS = [['none', 'لا تتكرر'], ['daily', 'يومياً'], ['weekly', 'أسبوعياً'], ['monthly', 'شهرياً (ميلادي)'], ['hmonthly', 'شهرياً (هجري)']];
const VIS = [['ent', 'مهمة جهة', 'building', 'تظهر ضمن مهام الجهة في لوحتك وتقاريرها.'],
  ['priv', 'خاصة', 'lock', 'لا يراها غيرك، ولا تدخل في التقارير المرسلة.'],
  ['shared', 'مشتركة', 'users', 'مهمة مع آخرين؛ اكتب أسماءهم في خانة المسؤول وأرسلها لهم بضغطة.'],
  ['home', 'عائلية', 'homeheart', 'تظهر ضمن مساحتك الشخصية مع مهام أهل المنزل.']];

function openEditor(id, preset) {
  const isNew = !id;
  S.draft = isNew ? newTask(preset || {}) : JSON.parse(JSON.stringify(S.tasks[id]));
  S.draft._new = isNew; S.draft._del = false;
  openSheet(editorHtml);
  if (isNew) setTimeout(() => { const i = $('#e-title'); if (i) i.focus(); }, 350);
}
function editorHtml() {
  const d = S.draft, rem = (d.reminders || '').split(',').filter(Boolean);
  const vis = VIS.find(v => v[0] === d.visibility) || VIS[0];
  return `
  <div class="sheet-head"><button data-act="close" class="muted">إلغاء</button><h2 class="h2">${d._new ? 'مهمة جديدة' : 'تعديل المهمة'}</h2><button data-act="savetask" style="font-weight:700;color:var(--sage-ink)">حفظ</button></div>
  <div class="field">
    <label class="label" for="e-title">عنوان المهمة</label>
    <input class="input" id="e-title" data-model="title" value="${esc(d.title)}" placeholder="ماذا تريد أن تُنجز؟" style="font-size:17px;font-weight:500">
    <label class="sr" for="e-notes">ملاحظات</label>
    <div style="position:relative"><textarea class="input" id="e-notes" data-model="notes" rows="2" placeholder="ملاحظات أو تفاصيل (اختياري)" style="padding-left:56px">${esc(d.notes)}</textarea>
      <button class="mic-mini" data-act="e-mic" aria-label="إملاء الملاحظات بالصوت">${ic('mic')}</button></div>
  </div>
  <div class="field"><span class="label">الجهة</span>
    <div class="chips wrap" role="group" aria-label="الجهة">${S.entities.map(e => `<button class="pill" style="--c:${e.color}" data-act="e-ent" data-v="${e.id}" aria-pressed="${d.entity === e.id}"><span class="dot" style="background:${e.color}"></span>${esc(e.short)}</button>`).join('')}</div></div>
  <div class="box">
    <label class="box-row">${ic('cal')}<span class="grow">${d.dueDate ? `<b style="font-weight:600">${WD[toDate(d.dueDate).getDay()]} ${hLong(d.dueDate)}</b><span class="small muted">${gLong(d.dueDate)}</span>` : '<b style="font-weight:600">بلا موعد</b>'}</span>
      <span class="small muted">${d.dueDate ? relWord(d.dueDate) : 'اختر تاريخاً'}</span>
      <input type="date" data-model="dueDate" value="${d.dueDate || ''}" aria-label="التاريخ"></label>
    <label class="box-row">${ic('clock')}<span class="grow"><b style="font-weight:600">${d.dueTime ? fmtTime(d.dueTime) : 'بدون وقت محدد'}</b></span><span class="small muted">${d.dueTime ? '' : 'اختر'}</span>
      <input type="time" data-model="dueTime" value="${d.dueTime || ''}" aria-label="الوقت"></label>
    <label class="box-row">${ic('repeat')}<span class="grow">التكرار</span><span class="small muted">${(REPEATS.find(r => r[0] === d.repeat) || REPEATS[0])[1]}</span>
      <select data-model="repeat" aria-label="التكرار">${REPEATS.map(r => `<option value="${r[0]}" ${d.repeat === r[0] ? 'selected' : ''}>${r[1]}</option>`).join('')}</select></label>
    <label class="box-row">${ic('book')}<span class="grow">الكنّاشة</span><span class="small muted">${d.notebookId && S.nb[d.notebookId] ? esc(S.nb[d.notebookId].title) : 'بلا'}</span>
      <select data-model="notebookId" aria-label="الكنّاشة"><option value="">بلا</option>${openNotebooks().map(n => `<option value="${n.id}" ${d.notebookId === n.id ? 'selected' : ''}>${esc(n.title)}</option>`).join('')}</select></label>
  </div>
  ${d.dueDate ? `<div class="row" style="margin-top:-10px;gap:8px">${[0, 1, 7].map(n => `<button class="pill" style="min-height:34px;font-size:13px" data-act="e-date" data-v="${n}">${n === 0 ? 'اليوم' : n === 1 ? 'غداً' : 'بعد أسبوع'}</button>`).join('')}<button class="pill" style="min-height:34px;font-size:13px" data-act="e-date" data-v="none">بلا موعد</button></div>`
    : `<button class="pill" style="margin-top:-10px;align-self:flex-start" data-act="e-date" data-v="0">تحديد موعد اليوم</button>`}
  <div class="field"><span class="label">ذكّرني</span>
    <div class="chips wrap" role="group" aria-label="التذكير">${REMS.map(r => `<button class="pill" style="--c:var(--sage-ink)" data-act="e-rem" data-v="${r[0]}" aria-pressed="${rem.includes(r[0])}">${rem.includes(r[0]) ? ic('check', 'style="width:14px;height:14px;stroke-width:3"') : ''}${r[1]}</button>`).join('')}</div>
    <span class="hint">يصلك التذكير عبر تليجرام والإيميل وإشعار ntfy${d.dueTime ? '' : ' · بلا وقت محدد يُعتبر الموعد 9:00 ص'}</span></div>
  <div class="field"><span class="label">الأولوية</span>
    <div class="seg" role="group" aria-label="الأولوية">${[['normal', 'عادية'], ['high', 'مهمة'], ['urgent', 'عاجلة']].map(([k, l]) => `<button data-act="e-pri" data-v="${k}" aria-pressed="${d.priority === k}">${k === 'urgent' ? '<span class="ribbon" style="width:9px;height:15px"></span>' : ''}${l}</button>`).join('')}</div></div>
  <div class="field"><span class="label">من يرى هذه المهمة؟</span>
    <div class="grid2" role="radiogroup" aria-label="من يرى المهمة">${VIS.map(v => `<button class="choice" role="radio" aria-checked="${d.visibility === v[0]}" data-act="e-vis" data-v="${v[0]}"><span class="ib">${ic(v[2])}</span>${v[1]}</button>`).join('')}</div>
    <span class="hint" style="font-size:13px">${vis[3]}</span></div>
  <div class="field"><label class="label" for="e-who">المسؤول عن التنفيذ (اختياري)</label>
    <div class="row"><input class="input" id="e-who" data-model="assignee" value="${esc(d.assignee)}" placeholder="مثال: عمر">
      <button class="icon-btn" data-act="sharetask" aria-label="إرسال المهمة">${ic('share')}</button></div>
    <span class="hint">زر الإرسال يفتح المشاركة لترسل المهمة عبر واتساب أو تليجرام أو غيرهما.</span></div>
  <button class="btn" data-act="savetask">${ic('check')}${d._new ? 'أضف إلى الكنّاشة' : 'حفظ التعديلات'}</button>
  ${d._new ? '' : `<div class="grid2">
    <button class="btn ghost" data-act="e-toggle">${d.status === 'done' ? 'إعادة فتحها' : ic('check') + 'تمّت'}</button>
    <button class="btn danger" data-act="e-del">${ic('trash')}${d._del ? 'اضغط للتأكيد' : 'حذف'}</button></div>
    <p class="hint" style="text-align:center;margin:0">أُنشئت ${dayShort(localYmd(d.createdAt))}${d.completedAt ? ' · أُنجزت ' + dayShort(localYmd(d.completedAt)) : ''}</p>`}`;
}
function relWord(s) {
  const n = diffDays(s, today());
  return n === 0 ? 'اليوم' : n === 1 ? 'غداً' : n === -1 ? 'أمس' : n > 0 ? 'بعد ' + daysWord(n).replace('يوماً', 'يوم') : 'قبل ' + daysWord(-n).replace('يوماً', 'يوم');
}
function refreshSheet() {
  const b = $('#sheet .body'), y = b.scrollTop;
  b.innerHTML = sheetFn();
  b.scrollTop = y;
}
let sheetFn = () => '';
function openSheet(fn) {
  sheetFn = fn;
  $('#sheet .body').innerHTML = fn();
  $('#sheet .body').scrollTop = 0;
  $('#scrim').classList.add('on'); $('#sheet').classList.add('on');
  document.body.style.overflow = 'hidden';
}
function closeSheet() {
  stopVoice(); S.voice = null;
  $('#scrim').classList.remove('on'); $('#sheet').classList.remove('on');
  document.body.style.overflow = '';
  S.draft = null;
  const a = document.activeElement; if (a) a.blur();
}

function nextDate(t) {
  const base = t.dueDate || today();
  if (t.repeat === 'daily') return addDays(base, 1);
  if (t.repeat === 'weekly') return addDays(base, 7);
  if (t.repeat === 'monthly') { const x = g(base); const d = new Date(x.y, x.m, Math.min(x.d, new Date(x.y, x.m + 1, 0).getDate()), 12); return ymd(d); }
  if (t.repeat === 'hmonthly') { const h = hij(base); let d = addDays(base, 26); for (let i = 0; i < 8; i++) { const k = hij(d); if (k.m !== h.m && k.d >= Math.min(h.d, 29)) return d; d = addDays(d, 1); } return d; }
  return null;
}
function toggleTask(id, fromSheet) {
  const t = S.tasks[id]; if (!t) return;
  const prev = JSON.parse(JSON.stringify(t));
  let spawned = null;
  if (t.status === 'done') { t.status = 'open'; t.completedAt = ''; }
  else {
    t.status = 'done'; t.completedAt = nowIso();
    const nd = t.repeat && t.repeat !== 'none' ? nextDate(t) : null;
    if (nd && !t.spawned) {
      spawned = newTask(Object.assign({}, t, { id: uid(), status: 'open', completedAt: '', dueDate: nd, createdAt: nowIso(), spawned: '' }));
      t.spawned = '1';
      save(spawned);
    }
  }
  save(t);
  const el = document.querySelector(`.task[data-id="${id}"]`);
  if (el) el.classList.toggle('done', t.status === 'done');
  if (t.status === 'done') {
    toast(spawned ? `تمّت ✓ · التالية ${dayShort(spawned.dueDate)}` : 'تمّت ✓ أحسنت', 'تراجع', () => {
      S.tasks[id] = prev; save(prev);
      if (spawned) { spawned.deleted = '1'; save(spawned); }
      softRender();
    });
  }
  setTimeout(softRender, fromSheet ? 0 : 650);
}

/* ── التنبيه السريع ── */
let toastTimer;
function toast(msg, label, fn, ms = 3600) {
  const el = $('#toast');
  el.innerHTML = `<span>${esc(msg)}</span>${label ? `<button>${esc(label)}</button>` : ''}`;
  if (label) el.querySelector('button').onclick = () => { el.classList.remove('on'); fn && fn(); };
  el.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('on'), ms);
}

/* ── البصمة (Face ID / Touch ID) ── */
const b64u = {
  enc: buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
  dec: s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return Uint8Array.from(atob(s), c => c.charCodeAt(0)); }
};
async function bioAvailable() {
  try { return !!(window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()); } catch (e) { return false; }
}
const deviceLabel = () => /iPhone/.test(navigator.userAgent) ? 'آيفون' : /iPad/.test(navigator.userAgent) ? 'آيباد' : /Android/.test(navigator.userAgent) ? 'أندرويد' : /Mac/.test(navigator.userAgent) ? 'ماك' : 'جهاز';
async function bioRegister() {
  const cred = await navigator.credentials.create({ publicKey: {
    challenge: crypto.getRandomValues(new Uint8Array(32)), rp: { name: 'كنّاشة' },
    user: { id: crypto.getRandomValues(new Uint8Array(16)), name: 'kunnasha', displayName: 'صاحب كنّاشة' },
    pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
    authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' },
    timeout: 60000, attestation: 'none' } });
  const credentialId = b64u.enc(cred.rawId);
  const r = await api('registerDevice', { credentialId, label: deviceLabel() });
  S.bio = { credentialId, deviceToken: r.deviceToken }; store.set('bio', S.bio);
}
async function bioVerify() {
  await navigator.credentials.get({ publicKey: {
    challenge: crypto.getRandomValues(new Uint8Array(32)),
    allowCredentials: [{ type: 'public-key', id: b64u.dec(S.bio.credentialId), transports: ['internal', 'hybrid'] }],
    userVerification: 'required', timeout: 60000 } });
}
async function unlockWithBio(btn) {
  try {
    if (btn) btn.disabled = true;
    await bioVerify();
    if (!S.token) { const r = await api('bioLogin', S.bio); S.token = r.token; store.set('token', S.token); }
    enter();
  } catch (e) {
    toast(e.name === 'NotAllowedError' ? 'لم تكتمل البصمة، حاول مرة أخرى' : e.message);
    if (btn) btn.disabled = false;
  }
}

/* ── شاشات البوابة: الإعداد، الدخول، القفل ── */
function gate(inner) {
  $('#nav').classList.add('hidden');
  $('#view').innerHTML = '';
  $('#view').style.padding = '0';
  $('#view').innerHTML = `<div class="gate"><span class="ribbon"></span><img class="logo" src="icons/logo.png" alt="كنّاشة"><p class="tag">تابِعْ… وأَنجِزْ</p><div style="flex:1;min-height:40px"></div>${inner}</div>`;
}
function renderSetup() {
  gate(`<form class="card gate-card" id="f-setup">
    <h2 class="h2">أهلاً بك في كنّاشة</h2>
    <label class="field"><span class="label">رابط الخادم (من Apps Script)</span>
      <input class="input" id="srv" type="url" dir="ltr" placeholder="https://script.google.com/macros/s/…/exec" required></label>
    <button class="btn" type="submit">اتصال</button>
    <span class="hint">تجده بعد نشر المشروع كتطبيق ويب. التفاصيل في دليل التشغيل.</span>
  </form>
  <button class="link" style="margin-top:14px" data-act="demo">جرّب كنّاشة ببيانات تجريبية</button>`);
}
function renderLogin() {
  const pw = `<form class="card gate-card" id="f-login">
    <label class="field"><span class="h2" style="font-size:16px">كلمة المرور</span>
      <input class="input" id="pw" type="password" autocomplete="current-password" placeholder="••••••••" required style="font-size:18px"></label>
    <button class="btn" type="submit">دخول</button>
    ${S.demo ? '<span class="hint">وضع التجربة: أي كلمة مرور تعمل.</span>' : ''}
  </form>`;
  if (S.bio && !S.showPw) {
    gate(`<div style="display:flex;flex-direction:column;align-items:center;gap:18px">
      <button class="face" data-act="bio" aria-label="الدخول ببصمة الوجه">${faceIc()}</button>
      <div style="text-align:center"><div class="h2">الدخول ببصمة الوجه</div><div class="small muted" style="margin-top:4px">اضغط ثم انظر إلى جوالك</div></div>
      <button class="link" data-act="showpw">الدخول بكلمة المرور</button></div>`);
  } else gate(pw + (S.bio ? `<button class="link" style="margin-top:12px" data-act="hidepw">العودة إلى بصمة الوجه</button>` : ''));
  appendStatus();
}
function renderLock() {
  S.showPw = false;
  renderLogin();
}
function appendStatus() {
  const n = Object.keys(S.tasks).length;
  if (!n) return;
  const last = store.get('lastSync', 0);
  $('.gate').insertAdjacentHTML('beforeend', `<p class="small muted row" style="margin:24px 0 0;gap:6px">${ic('check', 'style="width:14px;height:14px;color:var(--sage)"')}نسختك محفوظة على الجهاز${last ? ' · آخر مزامنة ' + ago(last) : ''}</p>`);
}
const ago = ms => { const m = Math.round((Date.now() - ms) / 6e4); return m < 1 ? 'الآن' : m < 60 ? `قبل ${m} دقيقة` : m < 1440 ? `قبل ${Math.round(m / 60)} ساعة` : `قبل ${Math.round(m / 1440)} يوم`; };

function enter() {
  $('#view').style.padding = '';
  S.showPw = false;
  if (!S.entered) {
    S.entered = true;
    sync(); loadSettings();
    setInterval(() => { if (document.visibilityState === 'visible') sync(); }, 60000);
  }
  S.unlocked = true;
  saveSwCfg();
  const h = (location.hash || '').slice(1);
  go(h === 'notebook' && !S.nbId ? 'notebooks' : h || 'home');
}
async function loadSettings() {
  try {
    const s = await api('getSettings');
    if (s.entities && s.entities.length) { S.entities = s.entities; store.set('entities', S.entities); delete s.entities; }
    S.settings = s; store.set('settings', s);
    const here = location.origin + location.pathname;
    if (!S.demo && /^https:/.test(here) && s.appUrl !== here) api('saveSettings', { appUrl: here }).catch(() => {});
    if (S.view === 'settings' || S.view === 'reports') softRender();
  } catch (e) {}
}

/* ── الأحداث ── */
const ACT = {
  new: () => S.view === 'notebook' && S.nb[S.nbId] ? openEditor(null, { notebookId: S.nbId, entity: S.nb[S.nbId].entity }) : openEditor(null),
  newon: el => openEditor(null, { dueDate: el.dataset.d }),
  edit: el => openEditor(el.dataset.id),
  toggle: el => toggleTask(el.dataset.id),
  search: () => { S.focusSearch = true; go('tasks'); },
  showlate: () => { S.f = { ent: 'all', tab: 'open', q: '' }; go('tasks'); },
  filterent: el => { S.f = { ent: el.dataset.e, tab: 'open', q: '' }; go('tasks'); },
  fent: el => { S.f.ent = el.dataset.e; render(); },
  ftab: el => { S.f.tab = el.dataset.v; render(); },
  calday: el => { S.cal = { anchor: el.dataset.d, sel: el.dataset.d }; go('calendar'); },
  calsel: el => { S.cal.sel = el.dataset.d; render(); },
  calmode: el => { S.prefs.calHijri = el.dataset.v === 'h'; store.set('prefs', S.prefs); render(); },
  calnav: el => { const { s, e } = monthOf(S.cal.anchor || today(), S.prefs.calHijri); S.cal.anchor = +el.dataset.v > 0 ? addDays(e, 1) : addDays(s, -1); render(); },
  caltoday: () => { S.cal = { anchor: today(), sel: today() }; render(); },
  per: el => { S.rep.per = el.dataset.v; render(); },
  close: closeSheet,
  'e-ent': el => { S.draft.entity = el.dataset.v; refreshSheet(); },
  'e-pri': el => { S.draft.priority = el.dataset.v; refreshSheet(); },
  'e-vis': el => { S.draft.visibility = el.dataset.v; refreshSheet(); },
  'e-date': el => { const v = el.dataset.v; S.draft.dueDate = v === 'none' ? '' : addDays(today(), +v); if (v === 'none') S.draft.dueTime = ''; refreshSheet(); },
  'e-rem': el => { const r = new Set((S.draft.reminders || '').split(',').filter(Boolean)); r.has(el.dataset.v) ? r.delete(el.dataset.v) : r.add(el.dataset.v); S.draft.reminders = [...r].join(','); refreshSheet(); },
  'e-toggle': () => { const id = S.draft.id; closeSheet(); toggleTask(id, true); },
  'e-del': () => {
    if (!S.draft._del) { S.draft._del = true; return refreshSheet(); }
    const t = S.tasks[S.draft.id]; const prev = JSON.parse(JSON.stringify(t));
    t.deleted = '1'; save(t); closeSheet(); softRender();
    toast('حُذفت المهمة', 'تراجع', () => { S.tasks[prev.id] = prev; save(prev); softRender(); });
  },
  savetask: () => {
    const d = S.draft;
    if (!d.title.trim()) { toast('اكتب عنوان المهمة أولاً'); $('#e-title').focus(); return; }
    const isNew = d._new; delete d._new; delete d._del;
    d.title = d.title.trim();
    S.prefs.lastEnt = d.entity; store.set('prefs', S.prefs);
    save(d); closeSheet();
    toast(isNew ? 'أُضيفت إلى الكنّاشة ✓' : 'حُفظت التعديلات ✓');
    softRender();
  },
  sharetask: async () => {
    const d = S.draft;
    const text = `📌 ${d.title}\nالجهة: ${ent(d.entity).name}${d.dueDate ? '\nالموعد: ' + dayShort(d.dueDate) + ' · ' + gLong(d.dueDate) + (d.dueTime ? ' · ' + fmtTime(d.dueTime) : '') : ''}${d.notes ? '\n' + d.notes : ''}${d.assignee ? '\nالمسؤول: ' + d.assignee : ''}\n— من كنّاشة`;
    try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); toast('نُسخ نص المهمة'); } } catch (e) {}
  },
  bio: el => unlockWithBio(el),
  showpw: () => { S.showPw = true; renderLogin(); },
  hidepw: () => { S.showPw = false; renderLogin(); },
  demo: () => {
    S.demo = true; store.set('demo', true);
    if (!Object.keys(S.tasks).length) { S.tasks = demoSeed(); demoSeedNotebooks(); persist(); }
    S.token = 'demo'; store.set('token', 'demo');
    enter(); toast('مرحباً بك في وضع التجربة');
  },
  bioon: async () => {
    try { await bioRegister(); toast('تم تفعيل بصمة الوجه ✓'); render(); }
    catch (e) { toast(e.name === 'NotAllowedError' ? 'أُلغي التفعيل' : 'تعذّر التفعيل: ' + e.message); }
  },
  biooff: async () => {
    const id = S.bio && S.bio.credentialId;
    S.bio = null; store.del('bio'); render();
    if (id && !S.demo) api('removeDevice', { credentialId: id }).catch(() => {});
    toast('أُوقفت بصمة الوجه على هذا الجهاز');
  },
  pref: el => { S.prefs[el.dataset.k] = !S.prefs[el.dataset.k]; store.set('prefs', S.prefs); render(); },
  theme: el => { S.prefs.theme = el.dataset.v; store.set('prefs', S.prefs); applyTheme(); render(); },
  auto: async el => {
    const k = el.dataset.k, v = !S.settings[k];
    S.settings[k] = v; store.set('settings', S.settings); el.setAttribute('aria-checked', v);
    try { await api('saveSettings', { [k]: v }); } catch (e) { S.settings[k] = !v; el.setAttribute('aria-checked', !v); toast(e.message); }
  },
  savemail: () => saveSetting({ email: $('#s-email').value.trim() }, 'حُفظ الإيميل ✓'),
  savetg: () => {
    const v = $('#s-tg').value.replace(/[\s\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '');
    if (!v) return toast('الصق رمز البوت أولاً');
    if (!/^\d{6,12}:[\w-]{30,40}$/.test(v)) return toast('شكل الرمز غير صحيح: أرقام ثم : ثم 35 خانة من حروف وأرقام', null, null, 6000);
    toast('جارٍ التحقق من الرمز…', null, null, 15000);
    saveSetting({ tgToken: v }, 'الرمز صحيح ✓ افتح البوت وأرسل له أي رسالة');
  },
  tgcheck: async el => {
    el.disabled = true;
    try { const s = await api('tgCheck'); delete s.entities; S.settings = Object.assign(S.settings, s); store.set('settings', S.settings); render(); toast(s.tgLinked ? 'تم الربط ✓' : 'لم تصل رسالة بعد، أرسل للبوت أي رسالة ثم حاول'); }
    catch (e) { toast(e.message); el.disabled = false; }
  },
  saveents: () => {
    const list = S.entities.map(e => Object.assign({}, e));
    document.querySelectorAll('[data-ent]').forEach(i => { list[+i.dataset.ent][i.dataset.k] = i.value.trim() || list[+i.dataset.ent][i.dataset.k]; });
    S.entities = list; store.set('entities', list);
    saveSetting({ entities: list }, 'حُفظت أسماء الجهات ✓');
  },
  copy: async el => { try { await navigator.clipboard.writeText(el.dataset.v); toast('نُسخ ✓'); } catch (e) { toast(el.dataset.v); } },
  testnotify: async el => {
    el.disabled = true;
    try { const r = await api('testNotify'); toast(Object.entries(r).map(([k, v]) => (({ push: 'إشعار الجوال', telegram: 'تليجرام', email: 'الإيميل', ntfy: 'ntfy' }[k] || k) + ': ' + v)).join(' · '), null, null, 6000); }
    catch (e) { toast(e.message); }
    el.disabled = false;
  },
  syncnow: async () => { if (S.demo) return toast('وضع التجربة لا يتصل بالخادم'); toast('جارٍ المزامنة…'); await sync(); toast(S.sync === 'ok' ? 'تمت المزامنة ✓' : 'تعذّرت المزامنة، تحقق من الاتصال'); render(); },
  backup: () => download(`kunnasha-backup-${today()}.json`, JSON.stringify({ version: VERSION, at: nowIso(), entities: S.entities, tasks: S.tasks, notebooks: S.nb, items: S.items }, null, 1), 'application/json'),
  server: () => openSheet(() => `
    <div class="sheet-head"><button data-act="close" class="muted">إغلاق</button><h2 class="h2">رابط الخادم</h2><span style="width:40px"></span></div>
    <form id="f-server" class="field"><label class="label" for="srv2">رابط تطبيق الويب من Apps Script</label>
      <input class="input" id="srv2" type="url" dir="ltr" value="${esc(S.demo ? '' : S.server)}" placeholder="https://script.google.com/macros/s/…/exec" required>
      <button class="btn" type="submit">حفظ والاتصال</button>
      ${S.demo ? '<span class="hint">عند الربط تُحذف بيانات التجربة وتبدأ بمنصتك الحقيقية.</span>' : ''}</form>`),
  chpw: () => openSheet(() => `
    <div class="sheet-head"><button data-act="close" class="muted">إغلاق</button><h2 class="h2">تغيير كلمة المرور</h2><span style="width:40px"></span></div>
    <form id="f-chpw" class="field">
      <label class="label" for="pw-old">كلمة المرور الحالية</label><input class="input" id="pw-old" type="password" autocomplete="current-password" required>
      <label class="label" for="pw-new">كلمة المرور الجديدة (8 أحرف على الأقل)</label><input class="input" id="pw-new" type="password" autocomplete="new-password" minlength="8" required>
      <button class="btn" type="submit">حفظ</button></form>`),
  logout: async () => {
    if (!confirmTwice('logout')) return toast('اضغط مرة أخرى لتسجيل الخروج');
    try { if (!S.demo) await api('logout'); } catch (e) {}
    if (S.demo) { ['demo', 'tasks', 'notebooks', 'items', 'queue', 'demoSettings'].forEach(store.del); S.demo = false; S.tasks = {}; S.nb = {}; S.items = {}; S.queue = []; }
    S.token = ''; store.del('token'); S.entered = false; closeSheet();
    S.demo || !S.server ? renderSetup() : renderLogin();
  },
  pdf: () => { buildPrint(); setTimeout(() => window.print(), 60); },
  csv: async () => {
    const r = reportData(S.rep.per);
    const rows = [['العنوان', 'الجهة', 'الحالة', 'الأولوية', 'التاريخ الهجري', 'التاريخ الميلادي', 'الوقت', 'المسؤول', 'تاريخ الإنجاز', 'ملاحظات']];
    const list = live().filter(x => x.visibility !== 'priv' && (x.status !== 'done' || localYmd(x.completedAt) >= r.from)).sort(byDue);
    list.forEach(x => rows.push([x.title, ent(x.entity).name, x.status === 'done' ? 'منجزة' : isLate(x) ? 'متأخرة' : 'مفتوحة',
      { normal: 'عادية', high: 'مهمة', urgent: 'عاجلة' }[x.priority] || '', x.dueDate ? hLong(x.dueDate) : '', x.dueDate || '', x.dueTime || '', x.assignee || '', localYmd(x.completedAt), x.notes || '']));
    const csv = '﻿' + rows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\r\n');
    download(`kunnasha-${S.rep.per}-${today()}.csv`, csv, 'text/csv');
  },
  sendrep: async el => {
    el.disabled = true;
    try { await api('sendReport', { period: S.rep.per, channel: el.dataset.v }); toast(el.dataset.v === 'email' ? 'أُرسل التقرير إلى إيميلك ✓' : 'أُرسل التقرير إلى تليجرام ✓'); }
    catch (e) { toast(e.message); }
    el.disabled = false;
  }
};
const twice = {};
function confirmTwice(k) { const n = Date.now(); if (twice[k] && n - twice[k] < 3000) { delete twice[k]; return true; } twice[k] = n; return false; }
async function saveSetting(obj, msg) {
  try { const s = await api('saveSettings', obj); if (s.entities) delete s.entities; S.settings = Object.assign(S.settings, s); store.set('settings', S.settings); toast(msg); render(); }
  catch (e) { toast(e.message); }
}
async function download(name, content, type) {
  const file = new File([content], name, { type });
  try { if (navigator.canShare && navigator.canShare({ files: [file] }) && /iPhone|iPad|Android/.test(navigator.userAgent)) { await navigator.share({ files: [file] }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
function buildPrint() {
  const r = reportData(S.rep.per);
  $('#print').innerHTML = `<div dir="rtl">
    <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #22211E;padding-bottom:10px">
      <div><h1>تقرير ${r.label} — كنّاشة</h1><div style="color:#6B655C">${dayFull(r.t)}</div></div><img src="icons/icon-192.png" style="width:56px;height:56px;border-radius:12px"></div>
    <table><tr><th>منجزة</th><th>نسبة الإنجاز</th><th>متأخرة</th><th>مفتوحة</th><th>متوسط الإنجاز</th></tr>
      <tr><td>${r.doneP.length}</td><td>${r.rate}%</td><td>${r.late.length}</td><td>${r.open.length}</td><td>${r.avg.toFixed(1)} يوم</td></tr></table>
    <h3 style="margin-top:22px">حسب الجهة</h3>
    <table><tr><th>الجهة</th><th>منجزة</th><th>مفتوحة</th><th>متأخرة</th><th>الإنجاز</th></tr>
      ${r.ents.map(x => `<tr><td style="color:${x.e.color};font-weight:700">${esc(x.e.name)}</td><td>${x.d}</td><td>${x.o}</td><td>${x.l}</td><td>${x.pct}%</td></tr>`).join('')}</table>
    <h3 style="margin-top:22px">المهام المتأخرة والمفتوحة</h3>
    <table><tr><th>المهمة</th><th>الجهة</th><th>الموعد</th><th>الحالة</th></tr>
      ${r.open.sort(byDue).slice(0, 60).map(x => `<tr><td>${esc(x.title)}</td><td>${esc(ent(x.entity).short)}</td><td>${x.dueDate ? dayShort(x.dueDate) : '—'}</td><td>${isLate(x) ? 'متأخرة' : 'مفتوحة'}</td></tr>`).join('')}</table>
    <p style="color:#6B655C;margin-top:20px;font-size:10pt">أُعدّ في ${dayFull(today())} · المهام الخاصة لا تظهر في التقارير</p></div>`;
}

document.addEventListener('click', e => {
  const gEl = e.target.closest('[data-go]');
  if (gEl) { e.preventDefault(); if (S.view === gEl.dataset.go && gEl.closest('#nav')) return window.scrollTo({ top: 0, behavior: 'smooth' }); return go(gEl.dataset.go); }
  const el = e.target.closest('[data-act]');
  if (el && ACT[el.dataset.act]) { e.preventDefault(); ACT[el.dataset.act](el, e); }
});
$('#scrim').addEventListener('click', closeSheet);
document.addEventListener('input', e => {
  const m = e.target.dataset && e.target.dataset.model;
  if (!m) return;
  if (m === 'q') { S.f.q = e.target.value; const pos = e.target.selectionStart; render(); const i = $('#q'); if (i) { i.focus(); try { i.setSelectionRange(pos, pos); } catch (x) {} } return; }
  if (m === 'vtext' && S.voice) { S.voice.text = e.target.value; S.voice.interim = ''; return; }
  if (m.startsWith('nb.') && S.nbDraft) { S.nbDraft[m.slice(3)] = e.target.value; return; }
  if (S.draft) S.draft[m] = e.target.value;
});
document.addEventListener('change', e => {
  const m = e.target.dataset && e.target.dataset.model;
  if (S.draft && ['dueDate', 'dueTime', 'repeat', 'notebookId'].includes(m)) { S.draft[m] = e.target.value; refreshSheet(); }
});
document.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target, btn = f.querySelector('button[type=submit]');
  if (f.id === 'f-step') {
    const inp = $('#step'), text = inp.value.trim(); if (!text) return;
    const ord = Math.max(-1, ...nbItems(S.nbId).filter(i => i.type === 'check').map(i => +i.order || 0)) + 1;
    saveRec('items', newItem({ notebookId: S.nbId, type: 'check', text, order: String(ord) }));
    render(); const ni = $('#step'); if (ni) ni.focus();
    return;
  }
  const busy = on => { if (btn) { btn.disabled = on; btn.textContent = on ? 'لحظة…' : btn.dataset.l || btn.textContent; } };
  if (btn && !btn.dataset.l) btn.dataset.l = btn.textContent;
  try {
    busy(true);
    if (f.id === 'f-setup' || f.id === 'f-server') {
      const url = (f.querySelector('input').value || '').trim();
      if (!/^https:\/\/script\.google(usercontent)?\.com\//.test(url)) throw new Error('الرابط يجب أن يبدأ بـ https://script.google.com');
      const r = await api('ping', {}, url);
      if (!r || !r.app) throw new Error('هذا الرابط لا يبدو خادم كنّاشة');
      if (S.demo) { ['demo', 'tasks', 'notebooks', 'items', 'queue', 'since', 'demoSettings'].forEach(store.del); S.demo = false; S.tasks = {}; S.nb = {}; S.items = {}; S.queue = []; S.since = ''; }
      S.server = url; store.set('server', url);
      S.token = ''; store.del('token'); S.entered = false; closeSheet();
      if (!r.ready) toast('اتصلنا ✓ لكن لم تُعيَّن كلمة المرور بعد من الشيت', null, null, 6000);
      renderLogin();
    } else if (f.id === 'f-login') {
      const r = await api('login', { password: $('#pw').value, device: deviceLabel() });
      S.token = r.token; store.set('token', S.token);
      enter();
      if (!S.bio && await bioAvailable()) setTimeout(offerBio, 600);
    } else if (f.id === 'f-chpw') {
      const r = await api('changePassword', { oldPassword: $('#pw-old').value, newPassword: $('#pw-new').value });
      S.token = r.token; store.set('token', S.token); saveSwCfg(); closeSheet(); toast('تم تغيير كلمة المرور ✓');
    }
  } catch (err) { toast(err.message, null, null, 5000); }
  finally { busy(false); }
});
function offerBio() {
  openSheet(() => `<div style="display:flex;flex-direction:column;align-items:center;gap:16px;text-align:center;padding:10px 0 6px">
    <span class="face" style="width:88px;height:88px;border-radius:28px">${faceIc()}</span>
    <h2 class="h2">ادخل بنظرة واحدة</h2>
    <p class="muted" style="margin:0;line-height:1.7">فعّل بصمة الوجه لتفتح كنّاشة دون كتابة كلمة المرور كل مرة.</p>
    <button class="btn" data-act="bioon-sheet">تفعيل بصمة الوجه</button>
    <button class="link" data-act="close">لاحقاً</button></div>`);
}
ACT['bioon-sheet'] = async () => { closeSheet(); await ACT.bioon(); };

/* ── المظهر، الخلفية، العامل الخدمي ── */
function applyTheme() {
  const dark = S.prefs.theme === 'dark' || (S.prefs.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
}
matchMedia('(prefers-color-scheme: dark)').addEventListener && matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') { hiddenAt = Date.now(); return; }
  if (!S.entered) return;
  if (S.bio && S.prefs.lock && hiddenAt && Date.now() - hiddenAt > 5 * 60e3) { S.unlocked = false; closeSheet(); renderLock(); return; }
  sync();
});
window.addEventListener('online', () => scheduleSync(300));
window.addEventListener('offline', () => setSync('offline'));
window.addEventListener('hashchange', () => { const v = location.hash.slice(1); if (S.unlocked && v !== S.view && VIEWS[v]) go(v); });

/* ═══════════ الكنّاشات ═══════════ */
function newNb(o = {}) {
  const n = nowIso();
  const r = Object.assign({ id: 'N' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), title: '', entity: S.prefs.lastEnt || 'amjad',
    status: 'open', pinned: '', isTemplate: '', templateId: '', repeat: 'none', repeatDay: '', notes: '', createdAt: n, updatedAt: n, deleted: '' }, o);
  if (o.createdAt && !o.updatedAt) r.updatedAt = o.createdAt;
  return r;
}
function newItem(o = {}) {
  const n = nowIso();
  const r = Object.assign({ id: 'I' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), notebookId: '', type: 'note', text: '', done: '',
    fileId: '', fileUrl: '', fileName: '', mime: '', thumb: '', source: '', order: '', createdAt: n, updatedAt: n, deleted: '' }, o);
  if (o.createdAt && !o.updatedAt) r.updatedAt = o.createdAt;
  return r;
}
const nbItems = id => Object.values(S.items).filter(i => i.notebookId === id && i.deleted !== '1');
const byOrder = (a, b) => (+a.order || 0) - (+b.order || 0) || (a.createdAt || '').localeCompare(b.createdAt || '');
function lastActivity(n) { return nbItems(n.id).reduce((m, i) => i.updatedAt > m ? i.updatedAt : m, n.updatedAt || n.createdAt || ''); }
function openNotebooks() {
  return Object.values(S.nb).filter(n => n.deleted !== '1' && n.isTemplate !== '1' && n.status !== 'archived')
    .sort((a, b) => (b.pinned === '1') - (a.pinned === '1') || lastActivity(b).localeCompare(lastActivity(a)));
}
const templates = () => Object.values(S.nb).filter(n => n.deleted !== '1' && n.isTemplate === '1').sort((a, b) => a.title.localeCompare(b.title, 'ar'));
function ensureInbox() {
  if (!S.nb['NB-inbox'] || S.nb['NB-inbox'].deleted === '1') saveRec('notebooks', newNb({ id: 'NB-inbox', title: 'ملاحظات سريعة', entity: 'me', pinned: '1' }));
}
function nbStats(n) {
  const it = nbItems(n.id), ch = it.filter(i => i.type === 'check');
  return { checks: ch.length, done: ch.filter(i => i.done === '1').length, notes: it.filter(i => i.type === 'note').length,
    files: it.filter(i => i.type === 'file').length, tasks: live().filter(t => t.notebookId === n.id && t.status !== 'done').length };
}
function fillPattern(s, d = today()) {
  const x = g(d), h = hij(d);
  return String(s).replace(/\{شهر\}/g, GM[x.m - 1]).replace(/\{شهر_هجري\}/g, HM[h.m - 1]).replace(/\{سنة\}/g, x.y).replace(/\{سنة_هجرية\}/g, h.y);
}
const repLabel = n => n.repeat === 'monthly' ? `كل شهر ميلادي · يوم ${n.repeatDay || 1}` : n.repeat === 'hmonthly' ? `كل شهر هجري · يوم ${n.repeatDay || 1}` : 'يدوي';
const timeOf = iso => { const d = new Date(iso); return fmtTime(pad(d.getHours()) + ':' + pad(d.getMinutes())); };

function nbCard(n, compact) {
  const e = ent(n.entity), st = nbStats(n), act = lastActivity(n);
  return `<button class="card nb ${compact ? 'compact' : ''}" style="--c:${e.color}" data-act="nb-open" data-id="${n.id}">
    <span class="spine"></span>${n.pinned === '1' ? '<span class="ribbon"></span>' : ''}
    <span class="nb-title">${esc(n.title)}</span>
    <span class="meta"><span class="e"><i></i>${esc(e.short)}</span><span>${act ? ago(new Date(act).getTime()) : ''}</span></span>
    ${st.checks ? `<span class="between small" style="font-size:12px"><span class="muted">${st.done} من ${st.checks} خطوات</span></span><span class="bar-track"><i style="width:${Math.round(st.done / st.checks * 100)}%"></i></span>` : ''}
    ${compact ? '' : `<span class="nb-counts">${st.notes ? `<span>${ic('mic')}${st.notes} ملاحظة</span>` : ''}${st.tasks ? `<span>${ic('tasks')}${st.tasks} مهمة</span>` : ''}${st.files ? `<span>${ic('clip')}${st.files}</span>` : ''}</span>`}
  </button>`;
}
function homeNotebooks() {
  const list = openNotebooks().slice(0, 6);
  return `<section style="display:flex;flex-direction:column;gap:12px">
    <div class="between"><h2 class="h2">كنّاشاتي</h2><a class="link" href="#notebooks" data-go="notebooks">${list.length ? 'الكل' : ''}</a></div>
    ${list.length ? `<div class="chips nb-strip">${list.map(n => nbCard(n, true)).join('')}</div>`
      : `<button class="card quick" data-act="nb-new" style="justify-content:center;font-weight:600">${ic('book')}ابدأ أول كنّاشة لموضوع يشغلك</button>`}
  </section>`;
}

function vNotebooks() {
  const F = S.nbF;
  const all = Object.values(S.nb).filter(n => n.deleted !== '1' && n.isTemplate !== '1' && (F.ent === 'all' || n.entity === F.ent));
  const open = all.filter(n => n.status !== 'archived').sort((a, b) => (b.pinned === '1') - (a.pinned === '1') || lastActivity(b).localeCompare(lastActivity(a)));
  const arch = all.filter(n => n.status === 'archived').sort((a, b) => lastActivity(b).localeCompare(lastActivity(a)));
  const tpls = templates();
  const chips = [{ id: 'all', short: 'الكل', color: 'var(--ink)' }, ...S.entities].map(e =>
    `<button class="pill" style="--c:${e.color}" data-act="nb-fent" data-e="${e.id}" aria-pressed="${F.ent === e.id}"><span class="dot" style="background:${e.color}"></span>${esc(e.short)}</button>`).join('');
  return `
  <header class="between"><div><h1 class="h1">الكنّاشات</h1><span class="small muted">كل ما يخص موضوعاً واحداً في مكان واحد</span></div>
    <button class="icon-btn" data-act="nb-new" aria-label="كنّاشة جديدة">${ic('plus')}</button></header>
  <div class="chips" role="group" aria-label="الجهة">${chips}</div>
  <div class="list">${open.length ? open.map(n => nbCard(n)).join('') : `<div class="empty">لا كنّاشات بعد…<br><button class="btn" style="margin-top:14px" data-act="nb-new">${ic('plus')}كنّاشة جديدة</button></div>`}</div>
  <section class="list">
    <div class="between"><h2 class="h2">القوالب</h2><button class="link" data-act="tpl-new">+ قالب</button></div>
    ${tpls.length ? tpls.map(t => `<button class="card tpl-row" style="--c:${ent(t.entity).color}" data-act="tpl-open" data-id="${t.id}">
        <span class="ib">${ic('tpl')}</span><span class="grow"><b>${esc(t.title)}</b><span class="small muted">${repLabel(t)} · ${nbItems(t.id).filter(i => i.type === 'check').length} خطوات</span></span>${ic('chevL', 'style="color:var(--muted)"')}</button>`).join('')
      : '<p class="hint" style="margin:0">القالب كنّاشة جاهزة بخطواتها تتكرر كل شهر، مثل «معالجة رواتب {شهر}». أنشئ قالباً أو احفظ أي كنّاشة كقالب.</p>'}
  </section>
  ${arch.length ? `<button class="link" data-act="nb-arch-t" style="align-self:flex-start">${ic('archive')} المؤرشفة · ${arch.length} ${F.arch ? '▲' : '▼'}</button>
    ${F.arch ? `<div class="list">${arch.map(n => nbCard(n)).join('')}</div>` : ''}` : ''}`;
}

function vNotebook() {
  const n = S.nb[S.nbId];
  if (!n || n.deleted === '1') { setTimeout(() => go('notebooks'), 0); return ''; }
  const e = ent(n.entity), it = nbItems(n.id);
  const checks = it.filter(i => i.type === 'check').sort(byOrder);
  const notes = it.filter(i => i.type === 'note').sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  const files = it.filter(i => i.type === 'file').sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  const tasks = live().filter(t => t.notebookId === n.id).sort((a, b) => (a.status === 'done') - (b.status === 'done') || byDue(a, b));
  const done = checks.filter(c => c.done === '1').length;
  const tpl = n.templateId && S.nb[n.templateId];
  return `
  <header class="between">
    <button class="icon-btn" data-go="notebooks" aria-label="رجوع إلى الكنّاشات">${ic('chevR')}</button>
    <div class="row">
      <button class="icon-btn" data-act="nb-pin" aria-pressed="${n.pinned === '1'}" aria-label="${n.pinned === '1' ? 'إلغاء التثبيت' : 'تثبيت'}" style="${n.pinned === '1' ? 'background:var(--ink);color:var(--paper)' : ''}">${ic('pin')}</button>
      <button class="icon-btn" data-act="nb-edit" aria-label="خيارات الكنّاشة">${ic('dots')}</button>
    </div>
  </header>
  <section class="nb-head" style="--c:${e.color}">
    <span class="ribbon"></span>
    <span class="e-label">${esc(e.name)}</span>
    <h1>${esc(n.title)}</h1>
    <span class="small muted">بدأت ${dayShort(localYmd(n.createdAt))}${tpl ? ' · من قالب متكرر' : ''}</span>
    ${checks.length ? `<div class="row" style="margin-top:6px"><span class="bar-track" style="flex:1;height:8px"><i style="width:${Math.round(done / checks.length * 100)}%"></i></span><span class="small"><b class="num" style="font-size:14px">${done}/${checks.length}</b></span></div>` : ''}
  </section>
  ${n.status === 'archived' ? `<div class="alert" style="background:var(--track)">${ic('archive')}<span style="flex:1">هذه الكنّاشة مؤرشفة</span><button class="pill" data-act="nb-arch">استعادة</button></div>` : ''}
  <div class="card composer">
    <label class="sr" for="nb-note">ملاحظة جديدة</label>
    <textarea id="nb-note" rows="2" placeholder="اكتب ملاحظة…"></textarea>
    <div class="between">
      <div class="row">
        <button class="mic-btn" data-act="nb-mic" aria-label="ملاحظة بالصوت">${ic('mic')}</button>
        <label class="icon-btn" aria-label="إرفاق صورة أو ملف">${ic('clip')}<input type="file" data-file="nb" multiple accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx,.csv,.txt" class="sr"></label>
      </div>
      <button class="pill" style="--c:var(--ink)" aria-pressed="true" data-act="nb-addnote">${ic('check', 'style="width:16px;height:16px"')}حفظ</button>
    </div>
  </div>
  <section class="list">
    <h2 class="group-h"><span>قائمة التحقق</span><span class="muted" style="font-weight:500">${checks.length ? done + ' من ' + checks.length : ''}</span></h2>
    ${checks.map(c => `<div class="chk ${c.done === '1' ? 'done' : ''}" data-iid="${c.id}">
      <button class="check" data-act="chk" data-id="${c.id}" aria-label="${c.done === '1' ? 'إلغاء' : 'إنجاز'}: ${esc(c.text)}"><span><svg viewBox="0 0 24 24">${P.check}</svg></span></button>
      <span class="grow">${esc(c.text)}</span>
      <button class="x" data-act="item-del" data-id="${c.id}" aria-label="حذف الخطوة">${ic('x')}</button></div>`).join('')}
    <form id="f-step" class="row"><label class="sr" for="step">خطوة جديدة</label><input class="input" id="step" placeholder="أضف خطوة…" style="height:46px" autocomplete="off"><button class="icon-btn" type="submit" aria-label="إضافة الخطوة">${ic('plus')}</button></form>
  </section>
  <section class="list">
    <div class="between"><h2 class="group-h" style="margin:0">المهام</h2><button class="link" data-act="new">+ مهمة في هذه الكنّاشة</button></div>
    ${tasks.length ? tasks.map(card).join('') : '<p class="hint" style="margin:0">المهام هنا لها مواعيد وتذكيرات، وتظهر أيضاً في قائمة مهامك.</p>'}
  </section>
  ${files.length ? `<section class="list"><h2 class="group-h"><span>المرفقات</span><span class="muted" style="font-weight:500">${files.length}</span></h2>
    <div class="att">${files.map(f => { const inner = f.thumb ? `<img src="${esc(f.thumb)}" alt="${esc(f.fileName)}">` : `<span class="fi">${ic('file')}<small>${esc(f.fileName)}</small></span>`;
      return `<div class="att-i">${f.fileUrl ? `<a href="${esc(f.fileUrl)}" target="_blank" rel="noopener" aria-label="فتح ${esc(f.fileName)}">${inner}</a>` : inner}<button class="x" data-act="item-del" data-id="${f.id}" aria-label="حذف المرفق">${ic('x')}</button></div>`; }).join('')}</div></section>` : ''}
  <section class="list">
    <h2 class="group-h"><span>الملاحظات</span><span class="muted" style="font-weight:500">${notes.length || ''}</span></h2>
    ${notes.length ? notes.map(x => `<article class="note">
      <p>${esc(x.text)}</p>
      <div class="between"><span class="meta">${x.source === 'voice' ? `<span class="row" style="gap:3px">${ic('mic')}صوتية</span>` : x.source === 'telegram' ? `<span class="row" style="gap:3px">${ic('tg')}تليجرام</span>` : ''}<span>${dayShort(localYmd(x.createdAt))} · ${timeOf(x.createdAt)}</span></span>
        <span class="row" style="gap:2px"><button class="x" data-act="note-task" data-id="${x.id}" aria-label="تحويل إلى مهمة">${ic('tasks')}</button><button class="x" data-act="item-del" data-id="${x.id}" aria-label="حذف الملاحظة">${ic('x')}</button></span></div>
    </article>`).join('') : '<div class="empty" style="padding:14px">لا ملاحظات بعد… اكتب أو تحدّث</div>'}
  </section>`;
}

/* ── نافذة الكنّاشة (إنشاء، تعديل، قالب) ── */
function openNbEditor(id, preset) {
  const isNew = !id;
  S.nbDraft = isNew ? newNb(preset || {}) : JSON.parse(JSON.stringify(S.nb[id]));
  S.nbDraft._new = isNew; S.nbDraft._del = false;
  if (S.nbDraft.isTemplate === '1' && S.nbDraft.steps === undefined)
    S.nbDraft.steps = isNew ? '' : nbItems(id).filter(i => i.type === 'check').sort(byOrder).map(i => i.text).join('\n');
  openSheet(S.nbDraft.isTemplate === '1' ? tplHtml : nbEdHtml);
}
function entChips(sel, act) {
  return `<div class="chips wrap" role="group" aria-label="الجهة">${S.entities.map(e => `<button class="pill" style="--c:${e.color}" data-act="${act}" data-v="${e.id}" aria-pressed="${sel === e.id}"><span class="dot" style="background:${e.color}"></span>${esc(e.short)}</button>`).join('')}</div>`;
}
function nbEdHtml() {
  const d = S.nbDraft, tpls = templates();
  return `
  <div class="sheet-head"><button data-act="close" class="muted">إلغاء</button><h2 class="h2">${d._new ? 'كنّاشة جديدة' : 'الكنّاشة'}</h2><button data-act="nb-save" style="font-weight:700;color:var(--sage-ink)">حفظ</button></div>
  ${d._new && tpls.length ? `<div class="field"><span class="label">ابدأ من قالب</span>${tpls.map(t => `<button class="card tpl-row" style="--c:${ent(t.entity).color}" data-act="tpl-run" data-id="${t.id}"><span class="ib">${ic('tpl')}</span><span class="grow"><b>${esc(fillPattern(t.title))}</b><span class="small muted">${nbItems(t.id).filter(i => i.type === 'check').length} خطوات جاهزة</span></span>${ic('chevL')}</button>`).join('')}<span class="hint" style="text-align:center">أو ابدأ كنّاشة فارغة:</span></div>` : ''}
  <label class="field"><span class="label">عنوان الكنّاشة</span><input class="input" id="nb-title" data-model="nb.title" value="${esc(d.title)}" placeholder="مثال: معالجة رواتب ديسمبر" style="font-size:17px;font-weight:500"></label>
  <div class="field"><span class="label">الجهة</span>${entChips(d.entity, 'nb-ent')}</div>
  ${d._new ? `<label class="field"><span class="label">خطوات قائمة التحقق (اختياري)</span><textarea class="input" data-model="nb.steps" rows="4" placeholder="كل خطوة في سطر">${esc(d.steps || '')}</textarea></label>` : ''}
  <button class="btn" data-act="nb-save">${ic('check')}${d._new ? 'افتح الكنّاشة' : 'حفظ'}</button>
  ${d._new ? '' : `<div class="grid2">
    <button class="btn ghost" data-act="nb-astpl">${ic('tpl')}حفظ كقالب</button>
    <button class="btn ghost" data-act="nb-arch">${ic('archive')}${d.status === 'archived' ? 'استعادة' : 'أرشفة'}</button></div>
    <button class="btn danger" data-act="nb-del">${ic('trash')}${d._del ? 'اضغط مرة أخرى لحذف الكنّاشة وكل ما فيها' : 'حذف الكنّاشة'}</button>`}`;
}
function tplHtml() {
  const d = S.nbDraft;
  return `
  <div class="sheet-head"><button data-act="close" class="muted">إغلاق</button><h2 class="h2">${d._new ? 'قالب جديد' : 'القالب'}</h2><button data-act="tpl-save" style="font-weight:700;color:var(--sage-ink)">حفظ</button></div>
  <label class="field"><span class="label">عنوان الكنّاشة التي تُفتح منه</span><input class="input" data-model="nb.title" value="${esc(d.title)}" placeholder="معالجة رواتب {شهر}" style="font-size:17px;font-weight:500">
    <span class="hint">اكتب <b dir="ltr">{شهر}</b> أو <b dir="ltr">{شهر_هجري}</b> أو <b dir="ltr">{سنة}</b> فتُستبدل تلقائياً. مثال: «معالجة رواتب {شهر}» ← «معالجة رواتب ${GM[g(today()).m - 1]}»</span></label>
  <div class="field"><span class="label">الجهة</span>${entChips(d.entity, 'nb-ent')}</div>
  <label class="field"><span class="label">الخطوات (كل خطوة في سطر)</span><textarea class="input" data-model="nb.steps" rows="6" placeholder="استلام كشوف الحضور&#10;مراجعة الخصومات&#10;اعتماد المدير">${esc(d.steps || '')}</textarea></label>
  <div class="field"><span class="label">التكرار التلقائي</span>
    <div class="seg" role="group" aria-label="التكرار">${[['none', 'يدوي'], ['monthly', 'شهري ميلادي'], ['hmonthly', 'شهري هجري']].map(([k, l]) => `<button data-act="tpl-rep" data-v="${k}" aria-pressed="${(d.repeat || 'none') === k}">${l}</button>`).join('')}</div>
    ${d.repeat && d.repeat !== 'none' ? `<label class="row" style="margin-top:6px"><span>في يوم</span><input class="input" type="number" inputmode="numeric" min="1" max="${d.repeat === 'hmonthly' ? 29 : 28}" data-model="nb.repeatDay" value="${esc(d.repeatDay || '1')}" style="width:90px;height:46px;text-align:center"><span>من كل شهر</span></label>
      <span class="hint">تُفتح الكنّاشة تلقائياً صباح ذلك اليوم، ويصلك خبرها مع الملخص الصباحي.</span>` : ''}
  </div>
  <button class="btn" data-act="tpl-save">${ic('check')}حفظ القالب</button>
  ${d._new ? '' : `<button class="btn ghost" data-act="tpl-run" data-id="${d.id}">${ic('book')}افتح كنّاشة منه الآن</button>
  <button class="btn danger" data-act="tpl-del">${ic('trash')}${d._del ? 'اضغط مرة أخرى للحذف' : 'حذف القالب'}</button>`}`;
}
function setSteps(nbId, text) {
  const lines = String(text || '').split('\n').map(x => x.trim()).filter(Boolean);
  const cur = nbItems(nbId).filter(i => i.type === 'check').sort(byOrder);
  if (cur.map(i => i.text).join('\n') === lines.join('\n')) return;
  cur.forEach(i => { i.deleted = '1'; saveRec('items', i); });
  lines.forEach((t, k) => saveRec('items', newItem({ notebookId: nbId, type: 'check', text: t, order: String(k) })));
}
function instantiate(tpl) {
  const n = newNb({ title: fillPattern(tpl.title), entity: tpl.entity, pinned: '1', templateId: tpl.id, notes: tpl.notes });
  saveRec('notebooks', n);
  nbItems(tpl.id).filter(i => i.type === 'check').sort(byOrder).forEach((c, k) => saveRec('items', newItem({ notebookId: n.id, type: 'check', text: c.text, order: String(k) })));
  return n;
}

/* ── المرفقات ── */
const b64 = blob => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(blob); });
function drawImg(im, max) {
  const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
  const c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
  c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c;
}
function imgProcess(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => { const thumb = drawImg(im, 240).toDataURL('image/jpeg', .7); drawImg(im, 1600).toBlob(b => { URL.revokeObjectURL(url); res({ blob: b || file, thumb }); }, 'image/jpeg', .82); };
    im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('صورة غير مدعومة')); };
    im.src = url;
  });
}
async function uploadFiles(files) {
  const n = S.nb[S.nbId]; if (!n) return;
  for (const f of files) {
    if (f.size > 15e6) { toast('«' + f.name + '» أكبر من 15 ميجا'); continue; }
    const isImg = /^image\//.test(f.type);
    let blob = f, thumb = '';
    if (isImg) { try { const r = await imgProcess(f); blob = r.blob; thumb = r.thumb; } catch (e) {} }
    const name = isImg ? f.name.replace(/\.\w+$/, '') + '.jpg' : f.name;
    const it = newItem({ notebookId: n.id, type: 'file', fileName: name, mime: isImg ? 'image/jpeg' : (f.type || 'application/octet-stream'), thumb });
    if (S.demo) { saveRec('items', it); toast('أُرفق ✓ (في وضع التجربة لا يُرفع إلى Drive)'); continue; }
    if (!navigator.onLine) { toast('رفع المرفقات يحتاج اتصالاً بالإنترنت'); break; }
    toast('جارٍ رفع «' + name + '»…', null, null, 60000);
    try {
      const r = await api('upload', { name, mime: it.mime, data: await b64(blob) });
      it.fileId = r.fileId; it.fileUrl = r.fileUrl; saveRec('items', it); toast('أُرفق في Drive ✓');
    } catch (e) { toast('تعذّر الرفع: ' + e.message, null, null, 5000); }
  }
  if (S.view === 'notebook') { const y = window.scrollY; render(); window.scrollTo(0, y); }
}

/* ── الإملاء الصوتي ── */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let recog = null;
function openVoice(opts) {
  S.voice = { text: '', interim: '', on: false, err: '', dest: opts.dest || 'NB-inbox', opts };
  openSheet(voiceHtml);
  startVoice();
}
function voiceStatus() {
  const v = S.voice; if (!v) return '';
  if (v.on) return 'أستمع إليك… تحدّث بهدوء';
  if (v.err === 'not-allowed') return 'لم يُسمح بالمايك. اسمح به من الإعدادات، أو استخدم مايك لوحة المفاتيح';
  if (v.err === 'nosr' || v.err === 'service-not-allowed') return 'اضغط في الخانة ثم زر المايك في لوحة المفاتيح وتحدّث';
  if (v.err === 'no-speech') return 'لم أسمع شيئاً… اضغط المايك وحاول مرة أخرى';
  if (v.err) return 'توقف الاستماع، اضغط المايك للمتابعة';
  return v.text ? 'اضغط المايك لإكمال الحديث' : 'اضغط المايك وتحدّث';
}
function voiceHtml() {
  const v = S.voice; if (!v) return '';
  const dests = v.opts.allowDest ? [{ id: 'NB-inbox', title: 'ملاحظات سريعة', entity: 'me' }, ...openNotebooks().filter(n => n.id !== 'NB-inbox').slice(0, 8)] : [];
  return `
  <div class="sheet-head"><button data-act="v-cancel" class="muted">إلغاء</button><h2 class="h2">${esc(v.opts.title || 'ملاحظة صوتية')}</h2><button data-act="v-save" style="font-weight:700;color:var(--sage-ink)">حفظ</button></div>
  <div class="voice"><button class="voice-mic ${v.on ? 'on' : ''}" data-act="v-toggle" aria-label="${v.on ? 'إيقاف الاستماع' : 'ابدأ الاستماع'}">${ic('mic')}</button><p id="v-status" class="muted" role="status">${voiceStatus()}</p></div>
  <label class="sr" for="v-text">نص الملاحظة</label>
  <textarea class="input" id="v-text" data-model="vtext" rows="5" placeholder="سيظهر كلامك هنا… ويمكنك التعديل عليه">${esc(v.text + v.interim)}</textarea>
  ${dests.length ? `<div class="field"><span class="label">احفظها في</span><div class="chips wrap">${dests.map(n => `<button class="pill" style="--c:${ent(n.entity).color}" data-act="v-dest" data-id="${n.id}" aria-pressed="${v.dest === n.id}">${ic('book', 'style="width:15px;height:15px"')}${esc(n.title)}</button>`).join('')}</div></div>` : ''}
  <div class="${v.opts.onDone ? '' : 'grid2'}"><button class="btn" data-act="v-save">${ic('check')}${v.opts.onDone ? 'إضافة إلى الملاحظات' : 'حفظ الملاحظة'}</button>${v.opts.onDone ? '' : `<button class="btn ghost" data-act="v-task">${ic('tasks')}اجعلها مهمة</button>`}</div>`;
}
function updVoice() {
  const v = S.voice; if (!v) return;
  const t = $('#v-text'); if (t) t.value = v.text + v.interim;
  const st = $('#v-status'); if (st) st.textContent = voiceStatus();
  const b = $('.voice-mic'); if (b) { b.classList.toggle('on', v.on); b.setAttribute('aria-label', v.on ? 'إيقاف الاستماع' : 'ابدأ الاستماع'); }
}
function startVoice() {
  const v = S.voice; if (!v) return;
  const kb = () => setTimeout(() => { const t = $('#v-text'); if (t) t.focus(); }, 350);
  if (!SR) { v.err = 'nosr'; updVoice(); return kb(); }
  try {
    recog = new SR(); recog.lang = 'ar-SA'; recog.continuous = true; recog.interimResults = true;
    recog.onresult = e => {
      let fin = '', int = '';
      for (let i = e.resultIndex; i < e.results.length; i++) { const r = e.results[i]; if (r.isFinal) fin += r[0].transcript; else int += r[0].transcript; }
      if (fin) v.text = (v.text ? v.text.replace(/\s*$/, ' ') : '') + fin.trim() + ' ';
      v.interim = int; updVoice();
    };
    recog.onerror = e => { v.err = e.error; v.on = false; updVoice(); if (e.error === 'service-not-allowed' || e.error === 'not-allowed') kb(); };
    recog.onend = () => { v.on = false; v.text += v.interim; v.interim = ''; updVoice(); };
    recog.start(); v.on = true; v.err = ''; updVoice();
  } catch (e) { v.err = 'nosr'; v.on = false; updVoice(); kb(); }
}
function stopVoice() {
  if (recog) { try { recog.onend = null; recog.stop(); } catch (e) {} recog = null; }
  if (S.voice) { S.voice.on = false; S.voice.text += S.voice.interim; S.voice.interim = ''; }
}

/* ── أحداث الكنّاشات ── */
Object.assign(ACT, {
  quicknote: () => openVoice({ allowDest: true, dest: 'NB-inbox', title: 'ملاحظة سريعة' }),
  'e-mic': () => {
    const saved = S.draft, back = () => { S.draft = saved; S.voice = null; openSheet(editorHtml); };
    openVoice({ title: 'إملاء الملاحظات', onDone: text => { saved.notes = (saved.notes ? saved.notes.trim() + '\n' : '') + text; back(); }, onCancel: back });
  },
  'v-toggle': () => { if (S.voice && S.voice.on) { stopVoice(); updVoice(); } else startVoice(); },
  'v-dest': el => { S.voice.dest = el.dataset.id; const y = $('#sheet .body').scrollTop; refreshSheet(); $('#sheet .body').scrollTop = y; },
  'v-cancel': () => { const o = S.voice && S.voice.opts; if (o && o.onCancel) { stopVoice(); o.onCancel(); } else closeSheet(); },
  'v-save': () => {
    const v = S.voice; if (!v) return;
    stopVoice();
    const text = (v.text || '').trim();
    if (!text) return toast('لم يُسجَّل شيء بعد');
    if (v.opts.onDone) return v.opts.onDone(text);
    const dest = S.nb[v.dest] ? v.dest : 'NB-inbox';
    if (dest === 'NB-inbox') ensureInbox();
    saveRec('items', newItem({ notebookId: dest, type: 'note', text, source: 'voice' }));
    closeSheet(); S.voice = null;
    toast('حُفظت في «' + S.nb[dest].title + '» ✓', S.view === 'notebook' && S.nbId === dest ? null : 'فتح', () => { S.nbId = dest; go('notebook'); });
    softRender();
  },
  'v-task': () => {
    const v = S.voice; if (!v) return; stopVoice();
    const text = (v.text || '').trim(); if (!text) return toast('لم يُسجَّل شيء بعد');
    const nb = v.dest && v.dest !== 'NB-inbox' && S.nb[v.dest];
    S.voice = null;
    openEditor(null, Object.assign({ title: text.length > 140 ? text.slice(0, 140) + '…' : text, notes: text.length > 140 ? text : '' }, nb ? { notebookId: nb.id, entity: nb.entity } : {}));
  },
  'nb-open': el => { S.nbId = el.dataset.id; go('notebook'); },
  'nb-fent': el => { S.nbF.ent = el.dataset.e; render(); },
  'nb-arch-t': () => { S.nbF.arch = !S.nbF.arch; render(); },
  'nb-new': () => openNbEditor(null, S.view === 'notebooks' && S.nbF.ent !== 'all' ? { entity: S.nbF.ent } : {}),
  'nb-edit': () => openNbEditor(S.nbId),
  'nb-ent': el => { S.nbDraft.entity = el.dataset.v; refreshSheet(); },
  'nb-save': () => {
    const d = S.nbDraft; if (!d.title.trim()) { toast('اكتب عنوان الكنّاشة'); return; }
    const isNew = d._new, steps = d.steps;
    ['_new', '_del', 'steps'].forEach(k => delete d[k]);
    d.title = d.title.trim(); saveRec('notebooks', d);
    if (isNew && steps) setSteps(d.id, steps);
    closeSheet(); S.nbDraft = null;
    if (isNew) { S.nbId = d.id; go('notebook'); toast('فُتحت الكنّاشة ✓'); } else { softRender(); toast('حُفظت ✓'); }
  },
  'nb-pin': () => { const n = S.nb[S.nbId]; n.pinned = n.pinned === '1' ? '' : '1'; saveRec('notebooks', n); render(); toast(n.pinned ? 'ثُبّتت في الأعلى' : 'أُلغي التثبيت'); },
  'nb-arch': () => {
    const n = S.nb[(S.nbDraft && S.nbDraft.id) || S.nbId]; if (!n) return;
    n.status = n.status === 'archived' ? 'open' : 'archived'; saveRec('notebooks', n); closeSheet(); S.nbDraft = null;
    toast(n.status === 'archived' ? 'أُرشفت الكنّاشة' : 'استُعيدت الكنّاشة ✓');
    n.status === 'archived' ? go('notebooks') : render();
  },
  'nb-del': () => {
    if (!S.nbDraft._del) { S.nbDraft._del = true; return refreshSheet(); }
    const n = S.nb[S.nbDraft.id]; n.deleted = '1'; saveRec('notebooks', n);
    nbItems(n.id).forEach(i => { i.deleted = '1'; saveRec('items', i); });
    live().filter(t => t.notebookId === n.id).forEach(t => { t.notebookId = ''; save(t); });
    closeSheet(); S.nbDraft = null; go('notebooks'); toast('حُذفت الكنّاشة');
  },
  'nb-astpl': () => {
    const n = S.nb[S.nbId], x = g(today()), h = hij(today());
    const title = n.title.replace(GM[x.m - 1], '{شهر}').replace(HM[h.m - 1], '{شهر_هجري}');
    const steps = nbItems(n.id).filter(i => i.type === 'check').sort(byOrder).map(i => i.text).join('\n');
    S.nbDraft = Object.assign(newNb({ isTemplate: '1', title, entity: n.entity, repeat: 'monthly', repeatDay: String(Math.min(x.d, 28)) }), { _new: true, steps });
    openSheet(tplHtml);
  },
  'tpl-new': () => { openNbEditor(null, { isTemplate: '1', repeat: 'none' }); },
  'tpl-open': el => openNbEditor(el.dataset.id),
  'tpl-rep': el => { S.nbDraft.repeat = el.dataset.v; if (el.dataset.v !== 'none' && !S.nbDraft.repeatDay) S.nbDraft.repeatDay = '1'; refreshSheet(); },
  'tpl-save': () => {
    const d = S.nbDraft; if (!d.title.trim()) return toast('اكتب عنوان القالب');
    const steps = d.steps;
    ['_new', '_del', 'steps'].forEach(k => delete d[k]);
    d.title = d.title.trim(); d.isTemplate = '1';
    d.repeatDay = String(Math.max(1, Math.min(d.repeat === 'hmonthly' ? 29 : 28, parseInt(d.repeatDay, 10) || 1)));
    saveRec('notebooks', d); setSteps(d.id, steps);
    closeSheet(); S.nbDraft = null; if (S.view !== 'notebooks') go('notebooks'); else render();
    toast('حُفظ القالب ✓' + (d.repeat !== 'none' ? ' · ' + repLabel(d) : ''));
  },
  'tpl-del': () => {
    if (!S.nbDraft._del) { S.nbDraft._del = true; return refreshSheet(); }
    const n = S.nb[S.nbDraft.id]; if (n) { n.deleted = '1'; saveRec('notebooks', n); }
    closeSheet(); S.nbDraft = null; render(); toast('حُذف القالب');
  },
  'tpl-run': el => {
    const t = S.nb[el.dataset.id]; if (!t) return;
    const n = instantiate(t); closeSheet(); S.nbDraft = null; S.nbId = n.id; go('notebook'); toast('فُتحت «' + n.title + '» ✓');
  },
  'nb-mic': () => openVoice({ dest: S.nbId, title: 'ملاحظة صوتية' }),
  'nb-addnote': () => {
    const t = $('#nb-note'), text = t ? t.value.trim() : '';
    if (!text) { toast('اكتب الملاحظة أولاً، أو اضغط المايك'); if (t) t.focus(); return; }
    saveRec('items', newItem({ notebookId: S.nbId, type: 'note', text })); render(); toast('حُفظت الملاحظة ✓');
  },
  chk: el => {
    const i = S.items[el.dataset.id]; if (!i) return;
    i.done = i.done === '1' ? '' : '1'; saveRec('items', i);
    const row = el.closest('.chk'); if (row) row.classList.toggle('done', i.done === '1');
    const n = S.nb[i.notebookId], all = nbItems(i.notebookId).filter(x => x.type === 'check');
    if (i.done === '1' && all.length && all.every(x => x.done === '1')) toast('اكتملت كل الخطوات ✓ أحسنت', n && n.status !== 'archived' ? 'أرشفة' : null, () => { n.status = 'archived'; saveRec('notebooks', n); go('notebooks'); });
    setTimeout(softRender, 350);
  },
  'item-del': el => {
    const i = S.items[el.dataset.id]; if (!i) return;
    if (!confirmTwice('del' + i.id)) return toast(i.type === 'file' ? 'اضغط مرة أخرى لحذف المرفق' : 'اضغط مرة أخرى للحذف');
    const prev = JSON.parse(JSON.stringify(i));
    i.deleted = '1'; saveRec('items', i); render();
    if (i.type !== 'file') toast('حُذفت', 'تراجع', () => { S.items[prev.id] = prev; saveRec('items', prev); render(); });
    else toast('حُذف المرفق');
  },
  'note-task': el => {
    const i = S.items[el.dataset.id], n = S.nb[S.nbId]; if (!i) return;
    openEditor(null, { title: i.text.length > 140 ? i.text.slice(0, 140) + '…' : i.text, notes: i.text.length > 140 ? i.text : '', notebookId: n ? n.id : '', entity: n ? n.entity : undefined });
  }
});
document.addEventListener('change', e => {
  if (e.target.dataset && e.target.dataset.file) { const fs = [...e.target.files]; e.target.value = ''; if (fs.length) uploadFiles(fs); }
});

/* ── بيانات تجريبية للكنّاشات ── */
function demoSeedNotebooks() {
  const t = today(), hrs = h => new Date(Date.now() - h * 36e5).toISOString();
  const mk = o => { const n = newNb(o); S.nb[n.id] = n; return n; };
  const it = (n, o) => { const i = newItem(Object.assign({ notebookId: n.id }, o)); S.items[i.id] = i; return i; };
  const steps = ['استلام كشوف الحضور من الإدارات', 'مراجعة الغياب والخصومات', 'احتساب الإضافي والمكافآت', 'اعتماد المدير المالي', 'رفع ملف الرواتب للبنك', 'إشعار الموظفين بالإيداع'];
  const tpl = mk({ title: 'معالجة رواتب {شهر}', entity: 'amjad', isTemplate: '1', repeat: 'monthly', repeatDay: '20', createdAt: hrs(900) });
  steps.forEach((s, i) => it(tpl, { type: 'check', text: s, order: String(i), createdAt: hrs(900) }));
  const pay = mk({ title: 'معالجة رواتب ' + GM[g(t).m - 1], entity: 'amjad', pinned: '1', templateId: tpl.id, createdAt: hrs(80) });
  steps.forEach((s, i) => it(pay, { type: 'check', text: s, order: String(i), done: i < 2 ? '1' : '', createdAt: hrs(80) }));
  it(pay, { type: 'note', text: 'ثلاثة معلمين لديهم غياب بعذر طبي، لا يُخصم منهم بعد مراجعة التقارير.', source: 'voice', createdAt: hrs(30) });
  it(pay, { type: 'note', text: 'مكافآت حفل التكريم تُصرف مع راتب هذا الشهر.', createdAt: hrs(6) });
  it(pay, { type: 'note', text: 'آخر موعد لرفع الملف للبنك يوم 24.', source: 'telegram', createdAt: hrs(2) });
  const tk = newTask({ title: 'اعتماد مسير الرواتب مع المدير المالي', entity: 'amjad', dueDate: addDays(t, 3), dueTime: '10:00', notebookId: pay.id, priority: 'high', reminders: 'at,day' });
  S.tasks[tk.id] = tk;
  const m = mk({ title: 'صيانة برج الياسمين', entity: 'arma', createdAt: hrs(200) });
  ['حصر الأعطال في الوحدات', 'عروض أسعار من ثلاثة مقاولين', 'اعتماد العرض الأنسب'].forEach((s, i) => it(m, { type: 'check', text: s, order: String(i), done: i === 0 ? '1' : '', createdAt: hrs(200) }));
  it(m, { type: 'note', text: 'تسريب في سقف الوحدة 12 بالدور الرابع، الأولوية له.', source: 'voice', createdAt: hrs(50) });
  const q = mk({ title: 'حفل الحفّاظ المتميزين', entity: 'quran', createdAt: hrs(120) });
  ['حجز القاعة', 'طباعة الشهادات', 'دعوة أولياء الأمور'].forEach((s, i) => it(q, { type: 'check', text: s, order: String(i), done: i < 1 ? '1' : '', createdAt: hrs(120) }));
  const inbox = mk({ id: 'NB-inbox', title: 'ملاحظات سريعة', entity: 'me', pinned: '1', createdAt: hrs(300) });
  it(inbox, { type: 'note', text: 'فكرة: مسابقة شهرية لأفضل فصل في الانضباط.', source: 'voice', createdAt: hrs(20) });
  it(inbox, { type: 'note', text: 'الاتصال بالبنك بخصوص تحديث صلاحيات الحساب.', source: 'telegram', createdAt: hrs(4) });
}


/* ═══════════ إشعارات الجوال المباشرة ═══════════ */
const isStandalone = () => window.navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent);
async function saveSwCfg() {
  try {
    if (!('caches' in window) || S.demo) return;
    const c = await caches.open('kunnasha-cfg'), old = await c.match('cfg');
    let o = {}; if (old) { try { o = await old.json(); } catch (e) {} }
    o.server = S.server; o.token = S.token;
    await c.put('cfg', new Response(JSON.stringify(o), { headers: { 'Content-Type': 'application/json' } }));
  } catch (e) {}
}
async function pushStatus() {
  if (S.demo) return 'demo';
  const ok = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  if (!ok) return isIOS() && !isStandalone() ? 'install' : 'unsupported';
  if (Notification.permission === 'denied') return 'denied';
  try { const reg = await navigator.serviceWorker.getRegistration(); const sub = reg && await reg.pushManager.getSubscription(); return sub ? 'on' : 'off'; }
  catch (e) { return 'off'; }
}
function pushRow() {
  const st = S.pushSt || 'off';
  const msg = {
    on: '<b style="color:var(--sage-ink)">مفعّلة على هذا الجهاز ✓</b>',
    off: 'تصلك التذكيرات من كنّاشة نفسها كأي تطبيق، دون تطبيق إضافي.',
    install: 'تعمل بعد تثبيت كنّاشة: من Safari اضغط مشاركة ⬆️ ← «إضافة إلى الشاشة الرئيسية»، ثم افتحها من أيقونتها وارجع هنا.',
    denied: 'الإشعارات مرفوضة. فعّلها من: الإعدادات ← الإشعارات ← كنّاشة، ثم ارجع هنا.',
    unsupported: 'هذا المتصفح لا يدعم الإشعارات. على آيفون يلزم iOS 16.4 أو أحدث، والتشغيل من أيقونة الشاشة الرئيسية.',
    demo: 'تعمل في منصتك الحقيقية بعد ربط الخادم وتثبيتها على الشاشة الرئيسية.'
  }[st];
  return `<div class="field"><div class="between"><span class="row">${ic('bell')}<b style="font-weight:600">إشعارات كنّاشة على الجوال</b></span>
    ${st === 'on' ? `<button class="pill" data-act="pushoff">إيقاف</button>` : st === 'off' ? `<button class="pill" style="--c:var(--ink)" aria-pressed="true" data-act="pushon">تفعيل</button>` : ''}</div>
    <span class="hint">${msg}</span>
    ${st === 'on' ? `<button class="link" data-act="pushtest" style="align-self:flex-start;padding:0">أرسل إشعاراً تجريبياً</button>` : ''}</div>`;
}
Object.assign(ACT, {
  pushon: async el => {
    el.disabled = true;
    try {
      if (Notification.permission !== 'granted') {
        const perm = await Notification.requestPermission();
        if (perm !== 'granted') throw new Error(perm === 'denied' ? 'رُفض الإذن، فعّله من إعدادات الجوال' : 'لم يُمنح الإذن');
      }
      const reg = await navigator.serviceWorker.ready;
      const { publicKey } = await api('pushKey');
      const oldSub = await reg.pushManager.getSubscription();
      if (oldSub) { try { await oldSub.unsubscribe(); } catch (e) {} }
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u.dec(publicKey) });
      await api('pushSubscribe', { sub: sub.toJSON(), device: deviceLabel() });
      await saveSwCfg();
      S.pushSt = 'on'; render();
      toast('تم التفعيل ✓ سيصلك إشعار تجريبي خلال لحظات', null, null, 5000);
      api('pushTest').catch(() => {});
    } catch (e) { toast(e.message || 'تعذّر التفعيل', null, null, 6000); el.disabled = false; S.pushSt = await pushStatus(); }
  },
  pushoff: async () => {
    try {
      const reg = await navigator.serviceWorker.getRegistration(), sub = reg && await reg.pushManager.getSubscription();
      if (sub) { api('pushUnsubscribe', { endpoint: sub.endpoint }).catch(() => {}); await sub.unsubscribe(); }
    } catch (e) {}
    S.pushSt = 'off'; render(); toast('أُوقفت إشعارات هذا الجهاز');
  },
  pushtest: async () => { try { const r = await api('pushTest'); toast('أُرسل: ' + r.push); } catch (e) { toast(e.message); } },
  ntfytoggle: () => saveSetting({ ntfyOff: !S.settings.ntfyOff }, S.settings.ntfyOff ? 'عاد الإرسال إلى ntfy' : 'أُوقف الإرسال إلى ntfy')
});

/* ── الانطلاق ── */
(function boot() {
  applyTheme();
  if (S.demo && !Object.keys(S.nb).length) { demoSeedNotebooks(); persist(); }
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  if (!S.server && !S.demo) return renderSetup();
  if (!S.token) return renderLogin();
  if (S.bio && S.prefs.lock) return renderLock();
  enter();
})();
