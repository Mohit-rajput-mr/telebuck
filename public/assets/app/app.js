/* Telebuck business-app engine: config-driven ERP / CRM / internal tools / mobile apps */
(() => {
'use strict';
const C = window.APP, W = window.WS || {};
/* local currency (shared with main site: localStorage tb-cur, else timezone/language) */
const LC = (() => { const T = { USD: ['$', 1, 'en-US'], INR: ['₹', 30, 'en-IN'], GBP: ['£', .8, 'en-GB'], EUR: ['€', .92, 'de-DE'], AED: ['AED ', 3.67, 'en-US'], AUD: ['A$', 1.5, 'en-AU'], CAD: ['C$', 1.36, 'en-CA'], SGD: ['S$', 1.35, 'en-SG'] };
  let k = ''; try { k = localStorage.getItem('tb-cur') || ''; } catch (e) {}
  if (!T[k]) { let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {} const lg = (navigator.language || '').toUpperCase();
    k = /Kolkata|Calcutta/.test(tz) || lg.endsWith('-IN') ? 'INR' : /London|Belfast|Guernsey|Jersey|Isle_of_Man/.test(tz) || lg.endsWith('-GB') ? 'GBP' : /Dubai|Muscat/.test(tz) || lg.endsWith('-AE') ? 'AED' : /^Australia\//.test(tz) ? 'AUD' : /Singapore/.test(tz) ? 'SGD' : /Toronto|Vancouver|Edmonton|Winnipeg|Halifax|Regina|St_Johns|Montreal/.test(tz) ? 'CAD' : /^Europe\//.test(tz) ? 'EUR' : 'USD'; }
  const [sym, rate, loc] = T[k];
  const cv = v => { if (k === 'USD' || !v) return v; const x = v * rate, st = x >= 100000 ? 1000 : x >= 10000 ? 100 : x >= 1000 ? 50 : x >= 100 ? (k === 'INR' ? 10 : 5) : 1; return Math.round(x / st) * st; };
  return { k, sym, loc, cv };
})();
const KEY = 'tba:' + C.slug + ':v6' + (LC.k === 'USD' ? '' : ':' + LC.k);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CUR = LC.sym;
const money = n => (n < 0 ? '-' : '') + CUR + Math.abs(Number(n) || 0).toLocaleString(LC.loc, { maximumFractionDigits: 0 });
const short = n => LC.k === 'INR' ? (Math.abs(n) >= 1e7 ? (n / 1e7).toFixed(1) + 'Cr' : Math.abs(n) >= 1e5 ? (n / 1e5).toFixed(1) + 'L' : Math.abs(n) >= 1e4 ? (n / 1e3).toFixed(1) + 'k' : Math.round(n).toLocaleString('en-IN')) : Math.abs(n) >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : Math.abs(n) >= 1e4 ? (n / 1e3).toFixed(1) + 'k' : Math.round(n).toLocaleString('en-US');
const day = 864e5, NOW = Date.now(), TODAY = new Date().toISOString().slice(0, 10);
const iso = t => new Date(t).toISOString().slice(0, 10);
const fmtD = s => s ? new Date(s + 'T00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' }) : '—';

let seed = [...C.slug].reduce((a, c) => (a * 33 + c.charCodeAt(0)) >>> 0, 11);
const rnd = () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pick = a => a[Math.floor(rnd() * a.length)];
const ri = (a, b) => Math.floor(a + rnd() * (b - a + 1));
const FN = ['Olivia','Liam','Emma','Noah','Ava','Ethan','Sophia','Mason','Isabella','Lucas','Mia','Arjun','Priya','Rohan','Ananya','Kabir','Zara','Leo','Aria','Omar','Nina','Kai','Maya','Ivan','Chloe','Diego','Sara','Yuki','Hana','Felix','Aisha','Marco','Elena','Tom','Grace','Ravi'];
const LN = ['Carter','Patel','Nguyen','Smith','Sharma','Kim','Rossi','Müller','Garcia','Khan','Brown','Silva','Singh','Lopez','Wilson','Mehta','Chen','Dubois','Novak','Reyes','Okafor','Haddad','Larsen','Ito'];
const CO = ['Northwind','Globex','Initech','Umbrella Retail','Stark Supply','Wayne Logistics','Acme Corp','Vandelay Imports','Hooli','Pied Piper','Soylent Foods','Cyberdyne','Tyrell Systems','Wonka Industries','Oceanic Air','Massive Dynamic','Blue Sun','Monarch Build','Aperture Labs','Gringotts Finance','Duff Beverages','Oscorp','Nakatomi Trading','Sterling Cooper','Prestige Worldwide','Bluth Homes','Dunder Paper','Kruger Steel','Zenith Health','Lumen Energy'];
const CITY = ['New York','London','Dubai','Mumbai','Singapore','Berlin','Toronto','Sydney','Austin','Paris','Delhi','Tokyo','Lagos','São Paulo','Amsterdam','Chicago'];
const TEAM = C.team || ['Alex Morgan', 'Priya Sharma', 'Daniel Kim', 'Sofia Rossi', 'James Okafor', 'Lena Novak'];
const COL = ['#6366f1','#0ea5e9','#10b981','#f59e0b','#ef4444','#8b5cf6','#ec4899','#14b8a6','#f97316','#64748b'];
const initials = s => String(s).split(/\s+/).map(x => x[0]).slice(0, 2).join('').toUpperCase();
const colorOf = s => COL[[...String(s)].reduce((a, c) => a + c.charCodeAt(0), 0) % COL.length];

/* ---------- schema & data ---------- */
const E = C.ent; // {key:{l,s,n,f:[[k,label,type,x]], t (title field)}}
Object.entries(E).forEach(([k, e]) => { e.key = k; e.fields = e.f.map(([fk, l, t, x]) => ({ k: fk, l, t, x })); e.t = e.t || e.fields.find(f => ['name', 'co', 'text', 'pick'].includes(f.t))?.k || e.fields[0].k; e.st = e.fields.find(f => f.t === 'st'); e.dt = e.fields.find(f => f.t === 'date'); e.mn = e.fields.find(f => f.t === 'money'); });
function gen(f, rec, i, e) {
  const x = f.x;
  switch (f.t) {
    case 'id': return (x || '#') + String(1000 + i + 1);
    case 'name': return pick(FN) + ' ' + pick(LN);
    case 'co': return pick(CO) + (rnd() > .7 ? ' ' + pick(['Ltd', 'Inc', 'Group', 'LLC']) : '');
    case 'email': { const n = rec[e.fields.find(z => z.t === 'name')?.k] || rec[e.fields.find(z => z.t === 'co')?.k] || 'contact'; return String(n).toLowerCase().replace(/[^a-z]+/g, '.').replace(/^\.|\.$/g, '') + '@' + pick(['gmail.com', 'outlook.com', 'company.com', 'mail.co']); }
    case 'phone': return '+1 ' + ri(200, 989) + ' ' + ri(100, 999) + ' ' + ri(1000, 9999);
    case 'money': { const [a, b] = x || [100, 5000]; const v = a + Math.pow(rnd(), 1.6) * (b - a); return LC.cv(Math.round(v / (b > 5000 ? 10 : 1)) * (b > 5000 ? 10 : 1)); }
    case 'int': { const [a, b] = x || [1, 100]; return ri(a, b); }
    case 'pct': return ri(x?.[0] ?? 0, x?.[1] ?? 100);
    case 'date': { const [a, b] = x || [-120, 0]; return iso(NOW + ri(a, b) * day); }
    case 'st': case 'sel': case 'pick': case 'text': return pick(x);
    case 'ref': { const r = DB[x]; return r && r.length ? r[Math.floor(rnd() * r.length)][E[x].t] : '—'; }
    case 'user': return pick(TEAM);
    case 'city': return pick(CITY);
    case 'bool': return rnd() > .4 ? 'Yes' : 'No';
    case 'sku': return (x || 'SKU') + '-' + ri(1000, 9999);
    case 'note': return pick(x || ['Follow up next week', 'Awaiting approval', 'Priority client', 'Sent revised proposal', '—']);
    default: return '';
  }
}
let DB;
function seedAll() {
  DB = {};
  Object.values(E).forEach(e => {
    DB[e.key] = [];
    const tf = e.fields.find(f => f.k === e.t), catalog = tf && tf.t === 'pick' && Array.isArray(tf.x) && !e.rows && !e.fields.some(f => f.t === 'id' || f.t === 'date');
    const N = catalog ? Math.min(e.n || 30, tf.x.length) : (e.n || 30);
    for (let i = 0; i < N; i++) { const r = { _id: e.key + i }; e.fields.forEach(f => r[f.k] = gen(f, r, i, e)); if (catalog) r[e.t] = tf.x[i]; if (e.map) for (const fk in e.map) { const v = e.map[fk][r[e.t]]; if (v != null) r[fk] = v; } if (e.im && e.im[r[e.t]]) r.img = e.im[r[e.t]]; if (e.rows && e.rows[i]) { Object.assign(r, e.rows[i]); e.fields.forEach(f => { if (f.t === 'money' && e.rows[i][f.k] != null) r[f.k] = LC.cv(e.rows[i][f.k]); }); } if (e.im && e.im[r[e.t]]) r.img = e.im[r[e.t]]; DB[e.key].push(r); }
    if (e.dt) DB[e.key].sort((a, b) => (b[e.dt.k] > a[e.dt.k] ? 1 : -1));
  });
  Object.values(E).forEach(e => e.fields.filter(f => f.t === 'ref').forEach(f => DB[e.key].forEach((r, i) => { if (r[f.k] === '—') r[f.k] = gen(f, r, i, e); })));
  DB._log = []; DB._set = { company: C.company, accent: C.theme.ac, dark: !!C.dark };
}
try { DB = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
if (!DB || !DB._set) { seedAll(); save(); }
function save() { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) {} }
function log(msg) { DB._log.unshift({ m: msg, t: Date.now() }); DB._log = DB._log.slice(0, 40); }
function applyTheme() { document.documentElement.style.setProperty('--ac', DB._set.accent); document.body.classList.toggle('dk', !!DB._set.dark); if (C.themes) { const t = C.themes[DB._set.dark ? 1 : 0]; Object.entries(t).forEach(([k, v]) => document.documentElement.style.setProperty('--' + k, v)); if (DB._set.accent !== C.theme.ac) document.documentElement.style.setProperty('--ac', DB._set.accent); } }

/* ---------- icons ---------- */
const P = {
  dash: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  box: '<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8M12 13v8"/>', cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l3 12h11l2-8H6"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c1-4 4-6 7-6s6 2 7 6M16 4a3.5 3.5 0 010 7M22 20c-.6-2.7-2-4.5-4-5.4"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4-7 8-7s7 2.5 8 7"/>',
  truck: '<path d="M2 6h12v10H2zM14 10h4l4 4v2h-8"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>', factory: '<path d="M2 21V10l6 4V10l6 4V4h4l2 17z"/>',
  money: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 12h.01M18 12h.01"/>', file: '<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h6M9 17h6"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  kanban: '<rect x="3" y="3" width="5" height="18" rx="1"/><rect x="10" y="3" width="5" height="12" rx="1"/><rect x="17" y="3" width="4" height="8" rx="1"/>', pos: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 10h8M8 14h2M14 14h2M8 18h2M14 18h2"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>', bed: '<path d="M2 18V6M2 14h20v4M22 14v-3a3 3 0 00-3-3H11v6"/><circle cx="6.5" cy="10.5" r="2"/>',
  ticket: '<path d="M3 8a2 2 0 002-2h14a2 2 0 002 2v2a2 2 0 000 4v2a2 2 0 01-2 2H5a2 2 0 01-2-2v-2a2 2 0 000-4z"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  phone: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 005 5L15 12l5 2v4a2 2 0 01-2 2A16 16 0 013 5a2 2 0 012-2z"/>', star: '<path d="M12 3l2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.4 6.5 20.3l1-6.2L3 9.7l6.2-.9z"/>',
  heart: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 9c0 6-8 11-8 11z"/>', home: '<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>', car: '<path d="M3 13l2-6h14l2 6v5H3zM3 13h18"/><circle cx="7" cy="16" r="1"/><circle cx="17" cy="16" r="1"/>',
  book: '<path d="M4 4h7a3 3 0 013 3v13a2 2 0 00-2-2H4zM20 4h-5a3 3 0 00-3 3"/>', layers: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>', target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>', wrench: '<path d="M14 6a4 4 0 015 5l-9 9-4-4 9-9a4 4 0 01-1-1z"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>', bell: '<path d="M6 16V11a6 6 0 0112 0v5l2 2H4l2-2z"/><path d="M10 21h4"/>', plus: '<path d="M12 5v14M5 12h14"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  folder: '<path d="M3 6a2 2 0 012-2h4l2 2h8a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>', pin: '<path d="M12 21s-7-6-7-12a7 7 0 0114 0c0 6-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>', chat: '<path d="M4 5h16v11H8l-4 4z"/>',
  megaphone: '<path d="M3 11v2a1 1 0 001 1h2l5 4V6L6 10H4a1 1 0 00-1 1zM16 8a5 5 0 010 8"/>', fork: '<path d="M7 3v8a3 3 0 006 0V3M10 11v10M17 3c-2 0-3 2-3 5s1 4 3 4v9"/>', check: '<path d="M4 12l5 5L20 6"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  wallet: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M16 15h2"/>', bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3"/>'
};
const ic = (n, a = '') => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" ${a}>${P[n] || P.dash}</svg>`;

/* ---------- formatting ---------- */
function stIdx(f, v) { const i = (f.x || []).indexOf(v); return i < 0 ? 6 : (f.c ? f.c[i] : [0, 1, 2, 3, 4, 5, 6][i] ?? 6); }
function cell(f, v, e) {
  if (v === undefined || v === '') return '<span style="color:var(--mu)">—</span>';
  switch (f.t) {
    case 'money': return money(v);
    case 'int': return Number(v).toLocaleString('en-US');
    case 'pct': return `<div style="display:flex;align-items:center;gap:8px"><div class="pr"><i style="width:${v}%"></i></div>${v}%</div>`;
    case 'date': return fmtD(v);
    case 'st': return `<span class="s s${stClass(e, f, v)}">${esc(v)}</span>`;
    case 'name': case 'user': return `<span class="who"><i style="background:${colorOf(v)}">${initials(v)}</i>${esc(v)}</span>`;
    default: return esc(v);
  }
}
const STC = ['s0', 's1', 's2', 's3', 's4', 's5', 's6'];
function stClass(e, f, v) { const opts = f.x || []; const i = opts.indexOf(v); if (i < 0) return 6; const last = opts.length - 1; if (/lost|cancel|reject|overdue|churn|fail|closed lost|blocked|critical|out of|declined|expired|absent|inactive|unpaid|high/i.test(v)) return 4; if (/won|paid|done|complete|deliver|active|approved|resolved|in stock|present|available|signed|hired|closed won|clean|healthy|enrolled|passed|occupied/i.test(v)) return 3; return [0, 1, 2, 5, 1, 2][i % 6]; }
const isNum = f => ['money', 'int', 'pct'].includes(f.t);

/* ---------- shell ---------- */
const M = C.mods; // [k,label,icon,type,opts]
let cur = { m: M[0][0], q: '', f: 'All', sort: null, page: 0, view: null, sel: new Set(), month: new Date().getMonth(), year: new Date().getFullYear() };
let posCart = [];
const mod = () => M.find(m => m[0] === cur.m) || M[0];
const isMobile = C.layout === 'mobile';
document.body.insertAdjacentHTML('beforeend', `<div id="root"></div><div class="toast"></div><div class="tbbar"><a class="lg" href="/work/"><img src="/assets/brand/mark.svg" alt="" width="16" height="16"><span class="hm">Telebuck</span></a><span class="t on">${esc(C.kind)} demo</span><a href="/work/?f=${encodeURIComponent(C.kind)}" class="hm">More samples</a></div>`);
let tt;
const toast = m => { const t = $('.toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2200); };

/* ---------- per-app workspace: every app ships its own shell, home screen and sign-in (ws.js) ---------- */
let offs = [], signed = !/signin/.test(location.hash);
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
const img = (id, w = 400, h) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}${h ? '&h=' + h : ''}&q=62`;
const H = {
  $, $$, C, E, M, P, ic, esc, money, short, cell, fmtD, monthly, groupSum, calcKpi, fmtK: (...a) => fmtK(...a), spark: (...a) => spark(...a), donut, hbars, stClass, initials, colorOf, pick, day, NOW, TODAY, iso, TEAM, img, reduce, toast: m => toast(m), CUR,
  get DB() { return DB; }, get cur() { return cur; }, get m() { return mod(); }, get co() { return DB._set.company; }, get dark() { return DB._set.dark; },
  me: C.user, av: (w = 80) => img(C.avatar || '1500648767791-00dcc994a43e', w, w),
  h: k => { let a = 7; for (const c of String(k)) a = Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0; a ^= a >>> 15; a = Math.imul(a, 2246822519) >>> 0; a ^= a >>> 13; return (a >>> 0) % 1000 / 1000; },
  line: (...a) => lineSVG(...a), cols: (...a) => colSVG(...a), table: (...a) => tableHTML(...a), badge: m => badge(m[0], m[4]),
  links: (f, a = '') => M.map((m, i) => `<a href="#${m[0]}" data-n ${a} title="${esc(m[1])}" class="${m[0] === cur.m ? 'on' : ''}">${f(m, i)}</a>`).join(''),
  body: '<div class="bd" id="bd"></div>', tt: '<h1 data-ttl></h1>',
  find: (c = '', t = 'Search or jump to…') => `<button class="ks ${c}" data-ck>${ic('search', 'width=15')}<span>${t}</span><kbd>⌘K</kbd></button>`,
  bell: () => `<div style="position:relative"><button class="ib" data-nt aria-label="Notifications">${ic('bell')}<span class="dot"></span></button></div>`,
  mode: () => `<button class="ib" data-dk aria-label="Toggle dark mode">${DB._set.dark ? '☀' : '☾'}</button>`,
  who: (c = '') => `<button class="me ${c}" data-out title="${esc(C.user[0])}: sign out"><img class="av" src="${img(C.avatar || '1500648767791-00dcc994a43e', 80, 80)}" alt=""></button>`,
  every: (f, ms) => { if (reduce) return; const t = setInterval(() => document.hidden || f(), ms); offs.push(() => clearInterval(t)); },
  loop: f => { if (reduce) return f(0); let go = 1, t0 = performance.now(); const k = t => { if (!go) return; document.hidden || f((t - t0) / 1000); requestAnimationFrame(k); }; requestAnimationFrame(k); offs.push(() => go = 0); },
  set: (ek, id, k, v) => { const r = DB[ek].find(x => x._id === id); if (!r) return; r[k] = v; log(`${E[ek].s} “${r[E[ek].t]}”: ${E[ek].fields.find(f => f.k === k)?.l || k} → ${v}`); save(); },
  save: () => save(), draw: () => draw(), log: m => log(m), open: (a, b) => drawer(a, b), add: (a, d) => { openForm(a); if (d) setTimeout(() => Object.entries(d).forEach(([k, v]) => { const i = $(`.md [name="${k}"]`); if (i) i.value = v; }), 10); },
  dnd: (el, item, zone, cb) => { let id = null; $$(item, el).forEach(i => { i.draggable = true; i.ondragstart = e => { id = i.dataset.id; e.dataTransfer.setData('text', id); }; }); $$(zone, el).forEach(z => { z.ondragover = e => { e.preventDefault(); z.classList.add('ov'); }; z.ondragleave = () => z.classList.remove('ov'); z.ondrop = e => { e.preventDefault(); z.classList.remove('ov'); cb(e.dataTransfer.getData('text') || id, z.dataset); }; }); },
  stage: (model, mode = 'turn', o = {}) => `<div class="st3" data-3d="${esc(JSON.stringify({ model, mode, ...o }))}"><img class="po" src="/assets/3d/p/${model}.webp?v=${C.v3}" alt="" decoding="async"></div>`
};
let t3p; const t3 = () => t3p ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/assets/3d/t3.js?v=' + C.v3; s.onload = ok; s.onerror = no; document.head.append(s); });
function mount3(root) { if (!reduce) $$('[data-3d]', root).forEach(el => { if (el.dataset.on) return; el.dataset.on = 1; const o = JSON.parse(el.dataset['3d']), cs = getComputedStyle(el), v = n => cs.getPropertyValue(n).trim();
  t3().then(() => el.isConnected && TB3.mount(el, { url: `/assets/3d/m/${o.model}.glb?v=${C.v3}`, bg: v('--bg'), fg: v('--fg'), ac: v('--ac'), ac2: v('--ac2') || v('--ac'), ...o })).then(a => a && el.classList.add('live')).catch(() => {}); }); }
function enter() { signed = true; if (location.hash === '#signin') history.replaceState(null, '', location.pathname); full(); toast('Welcome, ' + C.user[0].split(' ')[0]); }
function leave() { signed = false; full(); }

function shell() {
  if (W.shell) return W.shell(H);
  const m = mod();
  const nav = M.map(([k, l, i, t, o], n) => `${o?.h ? `<h6>${esc(o.h)}</h6>` : ''}<a href="#${k}" class="${k === m[0] ? 'on' : ''}" title="${esc(l)}">${ic(i)}<span>${esc(l)}</span>${badge(k, o)}</a>`).join('');
  const brand = `<div class="lg"><i>${esc(C.short)}</i><span>${esc(C.name)}<small>${esc(DB._set.company)}</small></span></div>`;
  const top = `<div class="top"><button class="ib mb" data-mb>${ic('menu')}</button><h1>${esc(m[1])}<small>${esc(m[4]?.sub || '')}</small></h1><button class="ks" data-ck>${ic('search', 'width=15')}<span>Search or jump to…</span><kbd>⌘K</kbd></button><div style="position:relative"><button class="ib" data-nt>${ic('bell')}<span class="dot"></span></button></div><button class="ib" data-dk title="Toggle dark mode">${DB._set.dark ? '☀' : '☾'}</button><img class="av" src="https://images.unsplash.com/photo-${C.avatar || '1500648767791-00dcc994a43e'}?w=80&h=80&fit=crop&q=70" alt="" title="${esc(C.user[0])} · ${esc(C.user[1])}"></div>`;
  if (C.layout === 'topnav') return `<div class="app l-topnav"><div class="tn">${brand.replace('class="lg"', 'class="lg"')}${M.map(([k, l, i]) => `<a href="#${k}" class="${k === m[0] ? 'on' : ''}">${ic(i)}${esc(l)}</a>`).join('')}</div><div class="mn">${top}<div class="bd" id="bd"></div></div></div>`;
  return `<div class="app l-${C.layout}"><aside class="sb">${brand}${nav}<div class="wk"><b>${esc(C.user[0])}</b>${esc(C.user[1])}</div></aside><div class="mn">${top}<div class="bd" id="bd"></div></div></div>`;
}
function badge(k, o) { if (!o?.e || !E[o.e]?.st) return ''; const f = E[o.e].st; const n = DB[o.e].filter(r => r[f.k] === f.x[0]).length; return n && o.badge !== false ? `<em>${n}</em>` : ''; }

/* ---------- charts ---------- */
function monthly(ent, valField, dateField, months = 8) {
  const out = []; const d = new Date(); d.setDate(1);
  for (let i = months - 1; i >= 0; i--) { const dd = new Date(d.getFullYear(), d.getMonth() - i, 1); out.push({ l: dd.toLocaleDateString('en-US', { month: 'short' }), y: dd.getFullYear(), m: dd.getMonth(), v: 0 }); }
  DB[ent].forEach(r => { const dt = r[dateField]; if (!dt) return; const x = new Date(dt + 'T00:00'); const b = out.find(o => o.y === x.getFullYear() && o.m === x.getMonth()); if (b) b.v += valField ? (+r[valField] || 0) : 1; });
  // demo records only reach back a few weeks: give the older months a believable history
  const full = out.filter(o => o.v), avg = full.length ? Math.max(...full.map(o => o.v)) : 0;
  out.forEach((o, i) => { if (!o.v || (i < out.length - 1 && o.v < avg * .3)) o.v = Math.round(avg * (.34 + .034 * i + H.h(ent + valField + o.l) * .3)); });
  return out;
}
const chart = (pts, h) => { const w = 720, mx = Math.max(...pts.map(p => p.v), 1) * 1.12, n = pts.length, st = w / n, X = i => st * i + st / 2, Y = v => h - 28 - v / mx * (h - 50), lab = pts.map((p, i) => `<text x="${X(i)}" y="${h - 6}" text-anchor="middle">${p.l}</text>`).join(''), k = W.ch;
  const steps = `M0 ${Y(pts[0].v)}${pts.map((p, i) => `V${Y(p.v)}H${st * (i + 1)}`).join('')}`;
  const g = k === 3 ? `<path d="${steps}V${h - 28}H0Z" fill="var(--ac)" fill-opacity=".16"/><path d="${steps}" fill="none" stroke="var(--ac)" stroke-width="3"/>`
    : k === 4 ? pts.map((p, i) => `<path d="M${X(i)} ${h - 28}V${Y(p.v)}" stroke="var(--ac)" stroke-width="3"/><circle cx="${X(i)}" cy="${Y(p.v)}" r="${i === n - 1 ? 13 : 9}" fill="${i === n - 1 ? 'var(--ac)' : 'var(--ac2)'}"/>`).join('')
    : k === 5 ? pts.map((p, i) => Array.from({ length: Math.max(1, Math.round(p.v / mx * 13)) }, (_, j) => `<rect x="${X(i) - st * .34}" y="${h - 28 - (j + 1) * (h - 50) / 13}" width="${st * .68}" height="${(h - 50) / 13 - 3}" fill="${i === n - 1 ? 'var(--ac)' : 'var(--ac2)'}" fill-opacity="${.45 + j * .045}"/>`).join('')).join('')
    : `<path d="M${pts.map((p, i) => X(i) + ' ' + Y(p.v)).join('L')}" fill="none" stroke="var(--fg)" stroke-width="1.5"/>${pts.map((p, i) => `<circle cx="${X(i)}" cy="${Y(p.v)}" r="4" fill="var(--ac)"/><text x="${X(i)}" y="${Y(p.v) - 12}" text-anchor="middle" style="fill:var(--fg)">${short(p.v)}</text>`).join('')}`;
  return `<svg class="chart" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet" style="height:auto">${g}<path d="M0 ${h - 28}H${w}" stroke="var(--line)"/>${lab}</svg>`; };
const breakdown = (rows, k) => { const tot = rows.reduce((a, r) => a + r[1], 0) || 1, c = i => ['var(--ac)', 'var(--ac2)', 'var(--mu)', 'color-mix(in srgb,var(--ac) 45%,var(--pn))', 'color-mix(in srgb,var(--ac2) 45%,var(--pn))', 'var(--line)'][i % 6], lg = `<div class="lgr">${rows.map((r, i) => `<span><b style="font-weight:500"><i style="background:${c(i)}"></i>${esc(r[0])}</b><b>${Math.round(r[1] / tot * 100)}%</b></span>`).join('')}</div>`;
  if (k === 2) return `<div class="sgb">${rows.map((r, i) => `<i style="width:${r[1] / tot * 100}%;background:${c(i)}"></i>`).join('')}</div>` + lg;
  if (k === 3) { const u = []; rows.forEach((r, i) => { for (let j = 0; j < Math.round(r[1] / tot * 100); j++) u.push(i); }); return `<div class="wfl">${u.slice(0, 100).map(i => `<i style="background:${c(i)}"></i>`).join('')}</div>` + lg; }
  return hbars(rows); };
function lineSVG(pts, h = 230) {
  if (W.ch === 2) return colSVG(pts, h); if (W.ch > 2) return chart(pts, h);
  const w = 720, vals = pts.map(p => p.v), max = Math.max(...vals, 1) * 1.15, step = w / Math.max(1, pts.length - 1);
  const xy = vals.map((v, i) => [i * step, h - 26 - v / max * (h - 46)]);
  const d = xy.map((p, i) => { if (!i) return `M${p[0]},${p[1]}`; const pr = xy[i - 1], cx = (pr[0] + p[0]) / 2; return `C${cx},${pr[1]} ${cx},${p[1]} ${p[0]},${p[1]}`; }).join(' ');
  return `<svg class="chart" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><defs><linearGradient id="g${h}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--ac)" stop-opacity=".3"/><stop offset="1" stop-color="var(--ac)" stop-opacity="0"/></linearGradient></defs>${[0, 1, 2, 3].map(i => `<line x1="0" x2="${w}" y1="${20 + i * (h - 46) / 3}" y2="${20 + i * (h - 46) / 3}" stroke="var(--line)" stroke-dasharray="3 4"/>`).join('')}<path d="${d} L${w},${h - 26} L0,${h - 26}Z" fill="url(#g${h})"/><path d="${d}" fill="none" stroke="var(--ac)" stroke-width="2.5" vector-effect="non-scaling-stroke"/>${xy.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="var(--pn)" stroke="var(--ac)" stroke-width="2" vector-effect="non-scaling-stroke"/><text x="${Math.min(w - 20, Math.max(0, p[0] - 10))}" y="${h - 6}">${pts[i].l}</text>`).join('')}</svg>`;
}
function colSVG(pts, h = 230) {
  if (W.ch > 2) return chart(pts, h);
  const w = 720, max = Math.max(...pts.map(p => p.v), 1) * 1.1, bw = w / pts.length;
  return `<svg class="chart" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${pts.map((p, i) => { const bh = p.v / max * (h - 46); return `<rect x="${i * bw + bw * .22}" y="${h - 26 - bh}" width="${bw * .56}" height="${bh}" rx="6" fill="${i === pts.length - 1 ? 'var(--ac)' : 'color-mix(in srgb,var(--fg) 16%,transparent)'}"/><text x="${i * bw + bw * .3}" y="${h - 6}">${p.l}</text>`; }).join('')}</svg>`;
}
const spark = vals => { const max = Math.max(...vals, 1), min = Math.min(...vals); return `<svg class="sp" viewBox="0 0 90 34" preserveAspectRatio="none"><path d="${vals.map((v, i) => (i ? 'L' : 'M') + (i * 90 / (vals.length - 1)).toFixed(1) + ' ' + (32 - (v - min) / (max - min || 1) * 28).toFixed(1)).join(' ')}" fill="none" stroke="var(--ac)" stroke-width="2"/></svg>`; };
function donut(rows) { if (W.dn > 1) return breakdown(rows, W.dn); const tot = rows.reduce((a, r) => a + r[1], 0) || 1; let a0 = 0; return `<div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap"><svg viewBox="0 0 42 42" width="140" height="140">${rows.map((r, i) => { const p = r[1] / tot * 100; const s = `<circle cx="21" cy="21" r="15.9" fill="none" stroke="${i ? COL[(i + 1) % COL.length] : 'var(--ac)'}" stroke-width="5.5" stroke-dasharray="${p} ${100 - p}" stroke-dashoffset="${25 - a0}"/>`; a0 += p; return s; }).join('')}<text x="21" y="22.5" text-anchor="middle" font-size="6" font-weight="700" fill="currentColor">${short(tot)}</text></svg><div style="display:grid;gap:7px;font-size:12.5px;flex:1;min-width:120px">${rows.map((r, i) => `<span style="display:flex;justify-content:space-between;gap:8px;text-transform:capitalize"><span><i style="display:inline-block;width:9px;height:9px;border-radius:3px;background:${i ? COL[(i + 1) % COL.length] : 'var(--ac)'};margin-right:7px"></i>${esc(r[0])}</span><b>${short(r[1])}</b></span>`).join('')}</div></div>`; }
function hbars(rows, fmt = short) { const max = Math.max(...rows.map(r => r[1]), 1); return `<div style="display:grid;gap:11px">${rows.map(r => `<div><div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:4px"><span>${esc(r[0])}</span><b>${fmt(r[1])}</b></div><div class="pr"><i style="width:${r[1] / max * 100}%"></i></div></div>`).join('')}</div>`; }
function groupSum(ent, gf, sf) { const o = {}; DB[ent].forEach(r => { const k = r[gf] ?? '—'; o[k] = (o[k] || 0) + (sf ? +r[sf] || 0 : 1); }); return Object.entries(o).sort((a, b) => b[1] - a[1]); }
function calcKpi([label, ent, how, where]) { let rows = DB[ent] || []; if (where) rows = rows.filter(r => Object.entries(where).every(([k, v]) => Array.isArray(v) ? v.includes(r[k]) : r[k] === v)); if (how === 'count') return rows.length; const [op, f] = how.split(':'); const vals = rows.map(r => +r[f] || 0); if (op === 'sum') return vals.reduce((a, b) => a + b, 0); if (op === 'avg') return vals.reduce((a, b) => a + b, 0) / Math.max(1, vals.length); return 0; }
const fmtK = (k, v) => k[4] === 'money' ? CUR + short(v) : k[4] === 'pct' ? Math.round(v) + '%' : short(v);

/* ---------- views ---------- */
const V = {};
V.dash = o => {
  if (W.home) return W.home(H);
  const d = C.dash, k = d.kpis.map((x, i) => `<div class="k"><span>${esc(x[0])}</span><b>${fmtK(x, calcKpi(x))}</b><small class="${i === 3 ? 'dn' : ''}">${i === 3 ? '▼ ' : '▲ '}${(3 + (i * 7.3) % 19).toFixed(1)}%</small>${spark([3, 5, 4, 7, 6, 8, 7, 9, 8, 11].map((v, j) => v + ((i * 3 + j * 5) % 4)))}</div>`).join('');
  const [le, lf, ld, ll] = d.line; const series = monthly(le, lf, ld);
  const recentE = E[d.recent];
  return `<div class="kp">${k}</div>
  <div class="g2"><div class="pn"><h3>${esc(ll || 'Trend')} <span class="ch"><button class="on">8M</button><button>1Y</button></span></h3>${d.cols ? colSVG(series) : lineSVG(series)}</div><div class="pn"><h3>${esc(d.donut[2] || 'Breakdown')}</h3>${donut(groupSum(d.donut[0], d.donut[1], d.donut[3]).slice(0, 5))}</div></div>
  <div class="g2"><div class="pn"><h3>Recent ${esc(recentE.l.toLowerCase())} <a class="bt gh xs" href="#${M.find(m => m[4]?.e === d.recent)?.[0] || ''}">View all</a></h3>${tableHTML(recentE, DB[d.recent].slice(0, 6), true)}</div><div class="pn"><h3>${esc(d.bars[3] || 'Top')}</h3>${hbars(groupSum(d.bars[0], d.bars[1], d.bars[2]).slice(0, 6), d.bars[2] && E[d.bars[0]].fields.find(f => f.k === d.bars[2])?.t === 'money' ? v => CUR + short(v) : short)}<h3 style="margin-top:22px">Activity</h3><div class="tml">${(DB._log.length ? DB._log.slice(0, 4).map(l => [l.m, new Date(l.t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })]) : (d.feed || [['System synced', 'just now'], ['Nightly backup complete', '2h ago'], ['3 new records imported', 'yesterday']])).map(([a, b]) => `<div>${esc(a)}<small>${esc(b)}</small></div>`).join('')}</div></div></div>`;
};
function filtered(e, o = {}) {
  let rows = DB[e.key];
  if (o.where) rows = rows.filter(r => Object.entries(o.where).every(([k, v]) => r[k] === v));
  if (cur.f !== 'All' && e.st) rows = rows.filter(r => r[e.st.k] === cur.f);
  if (cur.q) { const q = cur.q.toLowerCase(); rows = rows.filter(r => e.fields.some(f => String(r[f.k]).toLowerCase().includes(q))); }
  if (cur.sort) { const [k, dir] = cur.sort; const f = e.fields.find(x => x.k === k); rows = [...rows].sort((a, b) => (isNum(f) ? (+a[k] - +b[k]) : String(a[k]).localeCompare(String(b[k]))) * dir); }
  return rows;
}
function tableHTML(e, rows, mini) {
  const cols = e.fields.filter(f => !f.x?.hide && f.t !== 'note').slice(0, mini ? 4 : 8);
  return `<div class="tw"><table><thead><tr>${mini ? '' : '<th style="width:30px"><input type="checkbox" class="cb" data-all></th>'}${cols.map(f => `<th class="${isNum(f) ? 'n' : ''}" data-s="${f.k}">${esc(f.l)}${cur.sort && cur.sort[0] === f.k ? (cur.sort[1] > 0 ? ' ↑' : ' ↓') : ''}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr data-r="${e.key}:${r._id}" class="${cur.sel.has(r._id) ? 'sel' : ''}">${mini ? '' : `<td><input type="checkbox" class="cb" data-cb="${r._id}" ${cur.sel.has(r._id) ? 'checked' : ''}></td>`}${cols.map(f => `<td class="${isNum(f) ? 'n' : ''}">${r.img && f.k === e.t ? `<span class="who"><img class="tim" src="https://images.unsplash.com/photo-${r.img}?auto=format&fit=crop&w=80&h=80&q=55" alt="" loading="lazy">${esc(r[f.k])}</span>` : cell(f, r[f.k], e)}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="12" class="emp">No ${esc(e.l.toLowerCase())} found</td></tr>`}</tbody></table></div>`;
}
V.table = o => {
  const e = E[o.e]; const views = o.views || ['table'];
  const view = cur.view && views.includes(cur.view) ? cur.view : views[0];
  const rows = filtered(e, o); const PS = 12, pages = Math.ceil(rows.length / PS); cur.page = Math.min(cur.page, Math.max(0, pages - 1));
  const stats = o.kpis ? `<div class="kp">${o.kpis.map(x => `<div class="k"><span>${esc(x[0])}</span><b>${fmtK(x, calcKpi(x))}</b></div>`).join('')}</div>` : '';
  const chips = e.st ? `<div class="ch">${['All', ...e.st.x].map(s => `<button class="${cur.f === s ? 'on' : ''}" data-f="${esc(s)}">${esc(s)}<i>${s === 'All' ? DB[e.key].length : DB[e.key].filter(r => r[e.st.k] === s).length}</i></button>`).join('')}</div>` : '';
  const bar = `<div class="tb"><input class="in" placeholder="Search ${esc(e.l.toLowerCase())}…" data-q value="${esc(cur.q)}">${views.length > 1 ? `<div class="vw">${views.map(v => `<button class="${v === view ? 'on' : ''}" data-v="${v}">${v[0].toUpperCase() + v.slice(1)}</button>`).join('')}</div>` : ''}<span style="flex:1"></span>${cur.sel.size ? `<button class="bt rd xs" data-bulkdel>Delete ${cur.sel.size}</button>` : ''}<button class="bt gh" data-csv="${e.key}">Export</button><button class="bt ac" data-new="${e.key}">${ic('plus')} New ${esc(e.s.toLowerCase())}</button></div>`;
  let body;
  if (view === 'kanban') body = kanbanHTML(e, rows);
  else if (view === 'calendar') body = calHTML(e, rows);
  else if (view === 'cards') body = `<div class="tl" style="grid-template-columns:repeat(auto-fill,minmax(230px,1fr))">${rows.slice(0, 48).map(r => `<button data-r="${e.key}:${r._id}" style="--c:${e.st ? 'var(--ac)' : 'var(--line)'}"><span class="who">${r.img ? `<img class="tim" src="https://images.unsplash.com/photo-${r.img}?auto=format&fit=crop&w=80&h=80&q=55" alt="" loading="lazy">` : `<i style="background:${colorOf(r[e.t])}">${initials(r[e.t])}</i>`}<b style="font-size:14px">${esc(r[e.t])}</b></span>${e.fields.filter(f => f.k !== e.t).slice(0, 4).map(f => `<small>${esc(f.l)}: <span style="color:var(--fg)">${f.t === 'st' ? cell(f, r[f.k], e) : f.t === 'money' ? money(r[f.k]) : f.t === 'date' ? fmtD(r[f.k]) : esc(r[f.k])}</span></small>`).join('')}</button>`).join('')}</div>`;
  else body = tableHTML(e, rows.slice(cur.page * PS, cur.page * PS + PS)) + `<div class="pg"><span>Showing ${rows.length ? cur.page * PS + 1 : 0}–${Math.min(rows.length, cur.page * PS + PS)} of ${rows.length}</span><div><button class="bt gh xs" data-pg="-1" ${cur.page ? '' : 'disabled'}>‹ Prev</button><button class="bt gh xs" data-pg="1" ${cur.page < pages - 1 ? '' : 'disabled'}>Next ›</button></div></div>`;
  return salesHead(e, o) + stats + `<div class="pn">${bar}${view === 'table' || view === 'cards' ? chips : ''}${chips && (view === 'table' || view === 'cards') ? '<div style="height:12px"></div>' : ''}${body}</div>`;
};
function salesHead(e, o) {
  const mf = e.fields.find(f => f.t === 'money'), df = e.fields.find(f => f.t === 'date');
  if (!mf || !df || o.noChart || !/sale|check|order|invoice|payment|revenue|deal|booking|billing|fee|transaction|expense|claim/i.test(e.key + ' ' + e.l)) return '';
  const rows = DB[e.key], tot = rows.reduce((a, r) => a + (+r[mf.k] || 0), 0), n = rows.length || 1;
  const pts = monthly(e.key, mf.k, df.k, 8), last = pts[pts.length - 1].v, prev = pts[pts.length - 2].v || 1, ch = ((last - prev) / prev * 100);
  const sf = e.fields.find(f => f.t === 'sel' && f.k !== df.k) || e.st;
  const grp = {}; if (sf) rows.forEach(r => { const k = r[sf.k] || '—'; grp[k] = (grp[k] || 0) + (+r[mf.k] || 0); });
  const kp = [[`Total ${mf.l.toLowerCase()}`, money(tot)], ['This month', money(last), ch], [`Avg per ${e.s.toLowerCase()}`, money(tot / n)], [e.l, rows.length.toLocaleString(LC.loc)]];
  return `<div class="kp sk">${kp.map((k, i) => `<div class="k"><span>${esc(k[0])}</span><b>${k[1]}</b>${k[2] != null ? `<small class="${k[2] >= 0 ? 'up' : 'dn'}">${k[2] >= 0 ? '▲' : '▼'} ${Math.abs(k[2]).toFixed(1)}% vs last month</small>` : ''}</div>`).join('')}</div>
  <div class="g2" style="margin-bottom:16px"><div class="pn"><h3>${esc(mf.l)} trend <small>last 8 months</small></h3>${lineSVG(pts)}</div>
  ${sf ? `<div class="pn"><h3>By ${esc(sf.l.toLowerCase())}</h3>${donut(Object.entries(grp).sort((a, b) => b[1] - a[1]).slice(0, 5))}</div>` : ''}</div>`;
}
function kanbanHTML(e, rows) {
  const f = e.st; const money = e.mn;
  return `<div class="kb">${f.x.map(s => { const rs = rows.filter(r => r[f.k] === s); return `<div class="kc"><h4><span><span class="s s${stClass(e, f, s)}">${esc(s)}</span></span><small>${rs.length}${money ? ' · ' + CUR + short(rs.reduce((a, r) => a + (+r[money.k] || 0), 0)) : ''}</small></h4><div class="dz" data-dz="${esc(s)}">${rs.slice(0, 40).map(r => `<div class="kd" draggable="true" data-r="${e.key}:${r._id}" data-id="${r._id}"><b>${esc(r[e.t])}</b><p>${esc(e.fields.filter(x => !['st', 'money', 'date'].includes(x.t) && x.k !== e.t).slice(0, 1).map(x => r[x.k]).join(''))}</p><div class="ft">${money ? `<b>${money ? CUR + short(r[money.k]) : ''}</b>` : '<span></span>'}${e.dt ? `<span style="color:var(--mu)">${fmtD(r[e.dt.k])}</span>` : ''}</div></div>`).join('')}</div></div>`; }).join('')}</div>`;
}
function calHTML(e, rows) {
  const y = cur.year, m = cur.month, first = new Date(y, m, 1), start = (first.getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
  let cells = ''; for (let i = 0; i < 42; i++) { const dn = i - start + 1; const dt = new Date(y, m, dn); const ds = iso(dt.getTime() - dt.getTimezoneOffset() * 6e4); const evs = rows.filter(r => r[e.dt.k] === ds); cells += `<div class="${dn < 1 || dn > days ? 'o' : ''} ${ds === TODAY ? 't' : ''}" data-day="${ds}"><b>${dt.getDate()}</b>${evs.slice(0, 3).map(r => `<span class="ev" data-r="${e.key}:${r._id}">${esc(r[e.t])}</span>`).join('')}${evs.length > 3 ? `<small style="color:var(--mu)">+${evs.length - 3} more</small>` : ''}</div>`; if (i >= 34 && dn >= days) break; }
  return `<div class="tb"><button class="bt gh xs" data-mo="-1">‹</button><b style="min-width:140px;text-align:center">${first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</b><button class="bt gh xs" data-mo="1">›</button><button class="bt gh xs" data-mo="0">Today</button></div><div class="cl">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<div class="h">${d}</div>`).join('')}${cells}</div>`;
}
V.kanban = o => { return V.table({ ...o, views: ['kanban', 'table'] }); };
V.calendar = o => { return V.table({ ...o, views: ['calendar', 'table'] }); };
V.gantt = o => { const e = E[o.e]; const [sf, ef] = o.dates; const rows = DB[e.key].slice(0, 14); const t0 = NOW - 60 * day, span = 180 * day; const pf = e.fields.find(f => f.t === 'pct');
  return `<div class="pn"><h3>Timeline <small>${new Date(t0).toLocaleDateString('en-US', { month: 'short' })} – ${new Date(t0 + span).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</small></h3><div class="tw"><div class="gt" style="min-width:760px">${rows.map(r => { const s = new Date(r[sf] + 'T00:00') - t0, en = new Date(r[ef] + 'T00:00') - t0; const L = Math.max(0, s / span * 100), W = Math.max(3, Math.min(100 - L, (en - s) / span * 100)); return `<div data-r="${e.key}:${r._id}" style="cursor:pointer"><b>${esc(r[e.t])}</b></div><div class="bar"><i style="left:${L}%;width:${W}%">${pf ? `<b style="width:${r[pf.k]}%"></b><span style="position:relative">${r[pf.k]}%</span>` : ''}</i></div>`; }).join('')}</div></div></div>` + V.table({ ...o, views: ['table'] }); };
V.tiles = o => { const e = E[o.e], f = e.st; const cols = { 0: '#f59e0b', 1: '#3b82f6', 2: '#8b5cf6', 3: '#22c55e', 4: '#ef4444', 5: '#0ea5e9', 6: '#94a3b8' };
  return `<div class="kp">${f.x.map(s => `<div class="k"><span style="text-transform:capitalize">${esc(s)}</span><b>${DB[e.key].filter(r => r[f.k] === s).length}</b></div>`).join('')}</div><div class="pn"><h3>${esc(e.l)} <small>Click a tile to cycle status · right-click for details</small></h3><div class="tl">${DB[e.key].map(r => `<button data-cyc="${e.key}:${r._id}" style="--c:${cols[stClass(e, f, r[f.k])]}"><b>${esc(r[e.t])}</b><small>${esc(o.sub ? r[o.sub] : '')}</small><span class="s s${stClass(e, f, r[f.k])}" style="justify-self:start">${esc(r[f.k])}</span></button>`).join('')}</div></div>`; };
V.pos = o => { const pe = E[o.prod]; const cats = ['All', ...new Set(DB[o.prod].map(r => r[o.cat]))]; const list = DB[o.prod].filter(r => (cur.f === 'All' || r[o.cat] === cur.f) && (!cur.q || String(r[pe.t]).toLowerCase().includes(cur.q.toLowerCase()))); const tot = posCart.reduce((a, c) => a + c.p * c.q, 0), tax = tot * (o.tax ?? .08);
  return `<div class="pos"><div><div class="tb"><input class="in" placeholder="Search or scan barcode…" data-q value="${esc(cur.q)}"><div class="ch">${cats.map(c => `<button class="${cur.f === c ? 'on' : ''}" data-f="${esc(c)}">${esc(c)}</button>`).join('')}</div></div><div class="pg2">${list.map(r => `<button class="pi" data-add="${r._id}" ${o.stock && r[o.stock] <= 0 ? 'disabled style="opacity:.45"' : ''}><div class="ph">${r.img ? `<img src="https://images.unsplash.com/photo-${r.img}?auto=format&fit=crop&w=360&h=270&q=60" alt="" loading="lazy" decoding="async">` : initials(r[pe.t])}</div><b>${esc(r[pe.t])}</b><span style="display:flex;justify-content:space-between"><b>${money(r[o.price])}</b>${o.stock ? `<small>${r[o.stock]} left</small>` : ''}</span></button>`).join('')}</div></div>
  <div class="pn cart"><h3>Current ${esc(o.label || 'sale')} <button class="bt gh xs" data-clr>Clear</button></h3>${o.ctx ? `<div class="fm" style="grid-template-columns:1fr;margin-bottom:8px"><select id="ctx">${o.ctx.map(c => `<option>${esc(c)}</option>`).join('')}</select></div>` : ''}${posCart.map(c => `<div class="ln"><div style="flex:1;min-width:0"><b style="font-size:13px">${esc(c.n)}</b><br><small style="color:var(--mu)">${money(c.p)}</small></div><div class="qt"><button data-qd="${c.id}">−</button><span style="min-width:22px;text-align:center">${c.q}</span><button data-qi="${c.id}">+</button></div><b style="min-width:64px;text-align:right">${money(c.p * c.q)}</b></div>`).join('') || '<p class="emp">Tap items to add</p>'}
  <div style="display:grid;gap:6px;margin-top:14px;font-size:13.5px"><div style="display:flex;justify-content:space-between"><span>Subtotal</span><span>${money(tot)}</span></div><div style="display:flex;justify-content:space-between;color:var(--mu)"><span>Tax</span><span>${money(tax)}</span></div><div style="display:flex;justify-content:space-between;font-size:20px;font-weight:700;margin-top:6px"><span>Total</span><span>${money(tot + tax)}</span></div></div>
  <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:14px">${['Card', 'UPI', 'Cash'].map(p => `<button class="bt ${p === 'Card' ? 'ac' : 'gh'}" style="justify-content:center" data-pay="${p}" ${posCart.length ? '' : 'disabled'}>${p}</button>`).join('')}</div></div></div>`; };
V.invoice = o => { const e = E[o.e]; const cust = DB[o.cust]; const prods = DB[o.prod]; const pe = E[o.prod];
  return `<div class="g11"><div class="pn"><h3>Create invoice</h3><form class="fm" data-inv><label class="w">Bill to<select name="c">${cust.map(c => `<option>${esc(c[E[o.cust].t])}</option>`).join('')}</select></label><label>Issue date<input type="date" name="d" value="${TODAY}"></label><label>Due date<input type="date" name="due" value="${iso(NOW + 30 * day)}"></label>
  ${[0, 1, 2].map(i => `<label>${i ? '' : 'Line items'}<select name="p${i}"><option value="">—</option>${prods.slice(0, 30).map(p => `<option value="${p._id}" ${i === 0 && p === prods[0] ? 'selected' : ''}>${esc(p[pe.t])} — ${money(p[o.price])}</option>`).join('')}</select></label><label>${i ? '' : 'Qty'}<input type="number" name="q${i}" value="${i ? 0 : 2}" min="0"></label>`).join('')}
  <label>Tax %<input type="number" name="tax" value="10"></label><label>Discount %<input type="number" name="disc" value="0"></label><label class="w">Notes<textarea name="n">Thank you for your business. Payment via bank transfer within 30 days.</textarea></label><div class="w mf" style="justify-content:flex-start"><button type="button" class="bt gh" data-prev>Preview</button><button class="bt ac">Save & send</button></div></form></div><div id="invp"></div></div>` + V.table({ ...o, views: ['table'] }); };
function invPreview() { const o = mod()[4], f = $('[data-inv]'); if (!f) return; const d = Object.fromEntries(new FormData(f)); const prods = DB[o.prod]; const pe = E[o.prod];
  const lines = [0, 1, 2].map(i => { const p = prods.find(x => x._id === d['p' + i]); return p && +d['q' + i] ? { n: p[pe.t], q: +d['q' + i], u: +p[o.price] } : null; }).filter(Boolean);
  const sub = lines.reduce((a, l) => a + l.q * l.u, 0), disc = sub * (+d.disc || 0) / 100, tax = (sub - disc) * (+d.tax || 0) / 100;
  $('#invp').innerHTML = `<div class="inv"><div style="display:flex;justify-content:space-between;align-items:flex-start"><div><h2>Invoice</h2><small style="color:#666">#INV-${2000 + DB[o.e].length + 1}</small></div><div style="text-align:right"><b>${esc(DB._set.company)}</b><br><small style="color:#666">billing@${C.slug}.com</small></div></div><div style="display:flex;justify-content:space-between;margin:26px 0;font-size:13px"><div><small style="color:#666">Bill to</small><br><b>${esc(d.c)}</b></div><div><small style="color:#666">Issued</small><br>${fmtD(d.d)}</div><div><small style="color:#666">Due</small><br>${fmtD(d.due)}</div></div><table><thead><tr><th>Item</th><th class="n">Qty</th><th class="n">Rate</th><th class="n">Amount</th></tr></thead><tbody>${lines.map(l => `<tr><td>${esc(l.n)}</td><td class="n">${l.q}</td><td class="n">${money(l.u)}</td><td class="n">${money(l.q * l.u)}</td></tr>`).join('')}</tbody></table><div style="margin-left:auto;width:220px;margin-top:16px;display:grid;gap:6px;font-size:13.5px"><div style="display:flex;justify-content:space-between"><span>Subtotal</span>${money(sub)}</div><div style="display:flex;justify-content:space-between"><span>Discount</span>-${money(disc)}</div><div style="display:flex;justify-content:space-between"><span>Tax</span>${money(tax)}</div><div style="display:flex;justify-content:space-between;font-weight:800;font-size:18px;border-top:2px solid #111;padding-top:8px"><span>Total</span>${money(sub - disc + tax)}</div></div><p style="margin-top:26px;font-size:12px;color:#666">${esc(d.n)}</p><button class="bt gh xs noprint" style="margin-top:14px;color:#111;border-color:#ddd" onclick="print()">Print / PDF</button></div>`;
  return { total: sub - disc + tax, d }; }
V.report = o => { const e = E[o.e], ce = e.dt ? e : Object.values(E).find(x => x.dt && x.mn) || Object.values(E).find(x => x.dt) || e; return `<div class="kp">${(o.kpis || C.dash.kpis).map(x => `<div class="k"><span>${esc(x[0])}</span><b>${fmtK(x, calcKpi(x))}</b></div>`).join('')}</div><div class="pn"><h3>${esc(o.title || 'Monthly performance')} <button class="bt gh xs" data-csv="${e.key}">Export CSV</button></h3>${colSVG(monthly(ce.key, ce.mn?.k, ce.dt?.k, 12))}</div><div class="g3">${(o.groups || []).map(([gf, sf, t]) => `<div class="pn"><h3>${esc(t)}</h3>${sf ? hbars(groupSum(e.key, gf, sf).slice(0, 7), v => E[e.key].fields.find(f => f.k === sf)?.t === 'money' ? CUR + short(v) : short(v)) : donut(groupSum(e.key, gf).slice(0, 6))}</div>`).join('')}</div>`; };
V.settings = () => `<div class="g11"><div class="pn"><h3>Workspace</h3><form class="fm" data-set><label class="w">Company name<input name="company" value="${esc(DB._set.company)}"></label><label>Brand colour<input type="color" name="accent" value="${esc(DB._set.accent)}" style="padding:3px;width:70px"></label><label>Appearance<select name="dark"><option value="0">Light</option><option value="1" ${DB._set.dark ? 'selected' : ''}>Dark</option></select></label><label>Currency<select><option>${CUR} (default)</option></select></label><label>Fiscal year<select><option>Jan – Dec</option><option>Apr – Mar</option></select></label><div class="w mf" style="justify-content:flex-start"><button class="bt ac">Save changes</button></div></form></div>
  <div class="pn"><h3>Users & roles</h3><div class="ls">${TEAM.map((t, i) => `<div><span class="who"><i style="background:${colorOf(t)}">${initials(t)}</i></span><div class="g"><b>${esc(t)}</b><small>${['Admin', 'Manager', 'Editor', 'Viewer', 'Editor', 'Viewer'][i % 6]}</small></div><span class="s s3">active</span></div>`).join('')}</div><h3 style="margin-top:20px">Demo data</h3><p style="color:var(--mu);margin-bottom:12px">Everything is stored in your browser. Add, edit, drag and delete freely.</p><button class="bt rd" data-reset>Reset demo data</button></div></div>`;

/* ---------- mobile ---------- */
function mobileShell() {
  if (W.shell) return W.shell(H);
  const tabs = M.slice(0, 5); const m = mod();
  return `<div class="l-mobile-host"><div class="mhost-row"><div class="phone"><div class="ntch"></div><div class="scr"><div class="sbar"><span>9:41</span><span>●●● 100%</span></div><div class="pb" id="bd"></div><nav class="tabs">${tabs.map(([k, l, i]) => `<a href="#${k}" class="${k === m[0] ? 'on' : ''}">${ic(i)}${esc(l)}</a>`).join('')}</nav></div></div>
  <div class="side-info"><p style="opacity:.6;text-transform:uppercase;letter-spacing:.2em;font-size:12px">Telebuck · Mobile app sample</p><h1>${esc(C.name)}</h1><p>${esc(C.tagline)}</p><ul>${(C.features || []).map(f => `<li>${esc(f)}</li>`).join('')}</ul><p style="font-size:13px">Tap around, every screen works. Data saves on this device.</p></div></div></div>`;
}
const MV = {
  dash: () => { if (W.home) return W.home(H); const d = C.dash; const k0 = d.kpis[0]; return `<div style="display:flex;justify-content:space-between;align-items:center"><div><small style="color:var(--mu)">Good ${new Date().getHours() < 12 ? 'morning' : 'evening'},</small><h2>${esc(C.user[0].split(' ')[0])}</h2></div><img class="av" src="https://images.unsplash.com/photo-${C.avatar || '1500648767791-00dcc994a43e'}?w=80&h=80&fit=crop&q=70" alt=""></div><div class="hero2"><small style="opacity:.8">${esc(k0[0])}</small><b>${fmtK(k0, calcKpi(k0))}</b><small style="opacity:.8">▲ 12.4% this month</small></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">${d.kpis.slice(1, 3).map(x => `<div class="mcard" style="display:block"><small style="color:var(--mu)">${esc(x[0])}</small><b style="display:block;font-size:20px">${fmtK(x, calcKpi(x))}</b></div>`).join('')}</div><div class="pn" style="border-radius:20px;padding:12px">${lineSVG(monthly(d.line[0], d.line[1], d.line[2], 6), 160)}</div><h3 style="font-size:16px">${esc(E[d.recent].l)}</h3>${mlist(E[d.recent], DB[d.recent].slice(0, 5))}`; },
  table: o => { const e = E[o.e]; const rows = filtered(e, o); return `<div style="display:flex;justify-content:space-between;align-items:center"><h2>${esc(mod()[1])}</h2><button class="bt ac xs" data-new="${e.key}">${ic('plus')}</button></div><input class="in" style="width:100%" placeholder="Search…" data-q value="${esc(cur.q)}">${e.st ? `<div class="ch" style="flex-wrap:nowrap;overflow-x:auto">${['All', ...e.st.x].map(s => `<button class="${cur.f === s ? 'on' : ''}" data-f="${esc(s)}">${esc(s)}</button>`).join('')}</div>` : ''}${mlist(e, rows.slice(0, 40))}`; },
  settings: () => `<h2>Profile</h2><div class="mcard"><img class="av" style="width:54px;height:54px" src="https://images.unsplash.com/photo-${C.avatar || '1500648767791-00dcc994a43e'}?w=120&h=120&fit=crop&q=70"><div><b>${esc(C.user[0])}</b><br><small style="color:var(--mu)">${esc(C.user[1])}</small></div></div>${['Notifications', 'Payment methods', 'Privacy & security', 'Help centre'].map(x => `<div class="mcard" style="justify-content:space-between"><b style="font-size:14px">${x}</b><span>›</span></div>`).join('')}<button class="bt gh" style="width:100%;justify-content:center" data-dk>Toggle dark mode</button><button class="bt rd" style="width:100%;justify-content:center" data-reset>Reset demo data</button>`
};
const mlist = (e, rows) => `<div style="display:grid;gap:10px">${rows.map(r => `<div class="mcard" data-r="${e.key}:${r._id}" style="cursor:pointer"><div class="ph">${r.img ? `<img src="https://images.unsplash.com/photo-${r.img}?auto=format&fit=crop&w=120&h=120&q=55" alt="" loading="lazy">` : initials(r[e.t])}</div><div style="flex:1;min-width:0"><b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(r[e.t])}</b><small style="color:var(--mu)">${esc(e.fields.filter(f => !['st', 'money'].includes(f.t) && f.k !== e.t && f.t !== 'id').slice(0, 1).map(f => f.t === 'date' ? fmtD(r[f.k]) : r[f.k]).join(''))}</small></div><div style="text-align:right">${e.mn ? `<b style="display:block">${money(r[e.mn.k])}</b>` : ''}${e.st ? cell(e.st, r[e.st.k], e) : ''}</div></div>`).join('') || '<p class="emp">Nothing here yet</p>'}</div>`;

/* ---------- forms, drawer, cmdk ---------- */
function input(f, v) {
  const n = `name="${f.k}"`;
  if (['st', 'sel'].includes(f.t)) return `<select ${n}>${f.x.map(o => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
  if (f.t === 'ref') return `<select ${n}>${DB[f.x].map(r => r[E[f.x].t]).filter((x, i, a) => a.indexOf(x) === i).slice(0, 80).map(o => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
  if (f.t === 'user') return `<select ${n}>${TEAM.map(o => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
  if (f.t === 'date') return `<input type="date" ${n} value="${esc(v || TODAY)}">`;
  if (isNum(f)) return `<input type="number" ${n} value="${esc(v ?? 0)}" ${f.t === 'pct' ? 'min="0" max="100"' : ''}>`;
  if (f.t === 'note') return `<textarea ${n}>${esc(v || '')}</textarea>`;
  return `<input ${n} value="${esc(v || '')}" ${f.t === 'email' ? 'type="email"' : ''} ${f.k === E_FORM?.t ? 'required' : ''}>`;
}
let E_FORM = null;
const host = () => (isMobile && $('.phone .scr')) || document.body; // phone apps keep their panels inside the phone
function openForm(ek, id) {
  const e = E[ek]; E_FORM = e; const r = id ? DB[ek].find(x => x._id === id) : null;
  const blank = {}; if (!r) e.fields.forEach(f => blank[f.k] = f.t === 'id' ? gen(f, {}, DB[ek].length, e) : f.t === 'st' ? f.x[0] : f.t === 'date' ? TODAY : '');
  const v = r || blank;
  modal(`<h2>${r ? 'Edit' : 'New'} ${esc(e.s.toLowerCase())}</h2><form class="fm" data-form>${e.fields.map(f => `<label class="${f.t === 'note' ? 'w' : ''}">${esc(f.l)}${input(f, v[f.k])}</label>`).join('')}<div class="w mf">${r ? '<button type="button" class="bt rd" data-del style="margin-right:auto">Delete</button>' : ''}<button type="button" class="bt gh" data-x>Cancel</button><button class="bt ac">${r ? 'Save changes' : 'Create'}</button></div></form>`, m => {
    $('[data-form]', m).onsubmit = ev => { ev.preventDefault(); const d = Object.fromEntries(new FormData(ev.target)); e.fields.forEach(f => { if (isNum(f)) d[f.k] = +d[f.k] || 0; }); if (r) { Object.assign(r, d); log(`${e.s} “${r[e.t]}” updated`); } else { const n = { _id: ek + Date.now(), ...d }; DB[ek].unshift(n); log(`New ${e.s.toLowerCase()} “${n[e.t]}” created`); } save(); close(); toast(r ? 'Saved' : e.s + ' created'); draw(); };
    const del = $('[data-del]', m); if (del) del.onclick = () => { DB[ek] = DB[ek].filter(x => x._id !== id); log(`${e.s} “${r[e.t]}” deleted`); save(); close(); toast('Deleted'); draw(); };
  });
}
function drawer(ek, id) {
  const e = E[ek], r = DB[ek].find(x => x._id === id); if (!r) return;
  const rel = Object.values(E).filter(o => o.fields.some(f => f.t === 'ref' && f.x === ek)).map(o => { const f = o.fields.find(f => f.t === 'ref' && f.x === ek); return [o, DB[o.key].filter(x => x[f.k] === r[e.t])]; }).filter(x => x[1].length);
  const d = document.createElement('div'); d.className = 'dr';
  d.innerHTML = `<div class="p"><div style="display:flex;justify-content:space-between;align-items:center"><span class="who"><i style="background:${colorOf(r[e.t])};width:42px;height:42px;font-size:14px">${initials(r[e.t])}</i><span><b style="font-size:17px">${esc(r[e.t])}</b><br><small style="color:var(--mu)">${esc(e.s)}</small></span></span><button class="ib" data-x>${ic('x')}</button></div>
  ${e.st ? `<div class="ch" style="margin-top:18px">${e.st.x.map(s => `<button class="${r[e.st.k] === s ? 'on' : ''}" data-setst="${esc(s)}">${esc(s)}</button>`).join('')}</div>` : ''}
  <dl class="dl">${e.fields.map(f => `<dt>${esc(f.l)}</dt><dd>${cell(f, r[f.k], e)}</dd>`).join('')}</dl>
  ${rel.map(([o, rows]) => `<h4 style="margin:18px 0 8px">${esc(o.l)} <small style="color:var(--mu)">${rows.length}</small></h4><div class="ls">${rows.slice(0, 5).map(x => `<div><div class="g"><b>${esc(x[o.t])}</b><small>${o.dt ? fmtD(x[o.dt.k]) : ''}</small></div>${o.mn ? `<b>${money(x[o.mn.k])}</b>` : ''}${o.st ? cell(o.st, x[o.st.k], o) : ''}</div>`).join('')}</div>`).join('')}
  <h4 style="margin:18px 0 4px">Activity</h4><div class="tml"><div>Record viewed<small>just now · ${esc(C.user[0])}</small></div><div>Status set to ${esc(e.st ? r[e.st.k] : 'active')}<small>3 days ago · ${esc(pick(TEAM))}</small></div><div>${esc(e.s)} created<small>2 weeks ago · ${esc(pick(TEAM))}</small></div></div>
  <div class="mf"><button class="bt gh" data-edit>Edit</button><button class="bt ac" data-x>Done</button></div></div>`;
  host().append(d);
  d.onclick = ev => { if (ev.target === d || ev.target.closest('[data-x]')) d.remove(); const s = ev.target.closest('[data-setst]'); if (s) { r[e.st.k] = s.dataset.setst; log(`${e.s} “${r[e.t]}” → ${s.dataset.setst}`); save(); d.remove(); draw(); drawer(ek, id); toast('Status updated'); } if (ev.target.closest('[data-edit]')) { d.remove(); openForm(ek, id); } };
}
function modal(html, bind) { close(); const m = document.createElement('div'); m.className = 'md'; m.innerHTML = `<div class="bx">${html}</div>`; host().append(m); m.onclick = e => { if (e.target === m || e.target.closest('[data-x]')) close(); }; bind && bind(m); setTimeout(() => $('input,select', m)?.focus(), 50); }
const close = () => $('.md')?.remove();
function cmdk() {
  const k = document.createElement('div'); k.className = 'ck'; k.innerHTML = `<div class="bx"><input placeholder="Search modules and records…" autofocus><div class="rs"></div></div>`; document.body.append(k);
  const inp = $('input', k), rs = $('.rs', k); let items = [], sel = 0;
  const run = () => { const q = inp.value.toLowerCase(); items = M.filter(m => m[1].toLowerCase().includes(q)).map(m => ({ h: '#' + m[0], t: m[1], s: 'Module', i: m[2] }));
    if (q) Object.values(E).forEach(e => DB[e.key].forEach(r => { if (items.length < 30 && String(r[e.t]).toLowerCase().includes(q)) items.push({ r: e.key + ':' + r._id, t: r[e.t], s: e.s, i: 'search' }); }));
    sel = 0; rs.innerHTML = items.map((x, i) => `<a class="${i === sel ? 'on' : ''}" data-i="${i}">${ic(x.i)}${esc(x.t)}<small>${esc(x.s)}</small></a>`).join('') || '<p class="emp">No results</p>'; };
  const go = i => { const x = items[i]; if (!x) return; k.remove(); if (x.h) location.hash = x.h; else { const [a, b] = x.r.split(':'); drawer(a, b); } };
  inp.oninput = run; run(); inp.focus();
  inp.onkeydown = e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % Math.max(1, items.length); $$('a', rs).forEach((a, i) => a.classList.toggle('on', i === sel)); } if (e.key === 'Enter') go(sel); if (e.key === 'Escape') k.remove(); };
  k.onclick = e => { if (e.target === k) k.remove(); const a = e.target.closest('[data-i]'); if (a) go(+a.dataset.i); };
}
function csv(ek) { const e = E[ek]; const rows = [e.fields.map(f => f.l), ...DB[ek].map(r => e.fields.map(f => r[f.k]))]; const s = rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([s], { type: 'text/csv' })); a.download = C.slug + '-' + ek + '.csv'; a.click(); toast('CSV exported'); }

/* ---------- render & events ---------- */
function draw() {
  const m = mod(), t = m[3], o = m[4] || {};
  const bd = $('#bd'); if (!bd) return;
  const scroll = bd.scrollTop;
  offs.forEach(f => f()); offs = [];
  const own = W.views?.[m[0]];
  bd.className = 'bd v-' + t + ' m-' + m[0] + (draw.k !== m[0] ? ' ent' : ''); draw.k = m[0]; if (isMobile) bd.classList.add('pb');
  bd.innerHTML = own ? own(H, o, isMobile ? MV[t] || MV.table : V[t] || V.table) : isMobile ? ((MV[t] || MV.table)(o)) : (V[t] || V.table)(o);
  bd.scrollTop = scroll;
  (t === 'dash' ? W.bind : W.binds?.[m[0]])?.(H, bd); mount3(bd);
  if (t === 'invoice') invPreview();
  bindDnD();
  $$('#root a[data-n], .app .sb a, .tn a, .tabs a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + m[0]));
  $$('[data-ttl]').forEach(x => x.textContent = m[1]); W.each?.(H, m);
}
function full() {
  const root = document.getElementById('root'); document.body.classList.toggle('out', !signed);
  if (!signed && W.signin) { offs.forEach(f => f()); offs = []; root.innerHTML = `<div class="si">${W.signin(H)}</div>`; W.bindIn?.(H, root); mount3(root); document.title = 'Sign in · ' + C.name; return; }
  root.innerHTML = isMobile ? mobileShell() : shell(); if (/\bm3\b/.test(W.cls || '') && !$('[data-mb]', root)) $('.ws', root)?.insertAdjacentHTML('beforeend', `<button class="ib mb fmb" data-mb aria-label="Menu">${ic('menu')}</button>`); mount3(root); document.title = mod()[1] + ' · ' + C.name; draw(); }
function bindDnD() {
  $$('.kd').forEach(c => { c.ondragstart = e => { e.dataTransfer.setData('text', c.dataset.id); c.classList.add('dg'); }; c.ondragend = () => c.classList.remove('dg'); });
  $$('.dz').forEach(z => { z.ondragover = e => { e.preventDefault(); z.classList.add('ov'); }; z.ondragleave = () => z.classList.remove('ov'); z.ondrop = e => { e.preventDefault(); const id = e.dataTransfer.getData('text'); const o = mod()[4]; const ent = E[o.e]; const r = DB[ent.key].find(x => x._id === id); if (r) { r[ent.st.k] = z.dataset.dz; log(`${ent.s} “${r[ent.t]}” moved to ${z.dataset.dz}`); save(); toast('Moved to ' + z.dataset.dz); draw(); } }; });
}
document.addEventListener('click', e => {
  const t = e.target, m = mod(), o = m[4] || {};
  if (!signed) { if (t.closest('[data-in]')) { e.preventDefault(); enter(); } return; }
  if (t.closest('[data-out]')) return leave();
  const go = t.closest('[data-go]'); if (go) { location.hash = go.dataset.go; return; }
  if (t.closest('[data-mb]')) return ($('.sb') || $('.wn'))?.classList.toggle('open');
  if (t.closest('.wn a')) $('.wn').classList.remove('open');
  if (t.closest('.sb a')) $('.sb')?.classList.remove('open');
  if (t.closest('[data-ck]')) return cmdk();
  if (t.closest('[data-dk]')) { DB._set.dark = !DB._set.dark; save(); applyTheme(); return full(); }
  const nt = t.closest('[data-nt]'); if (nt) { const ex = $('.ntf'); if (ex) return ex.remove(); nt.parentElement.insertAdjacentHTML('beforeend', `<div class="ntf">${(C.notes || ['New record assigned to you', 'Weekly report is ready', 'Approval requested', 'Payment received']).map((n, i) => `<div><b>${esc(n)}</b><small>${[2, 18, 45, 120][i % 4]} min ago</small></div>`).join('')}</div>`); return; }
  if (!t.closest('.ntf')) $('.ntf')?.remove();
  if (t.closest('.md, .dr, .ck')) return;
  const f = t.closest('[data-f]'); if (f) { cur.f = f.dataset.f; cur.page = 0; return draw(); }
  const v = t.closest('[data-v]'); if (v) { cur.view = v.dataset.v; return draw(); }
  const s = t.closest('th[data-s]'); if (s) { cur.sort = [s.dataset.s, cur.sort?.[0] === s.dataset.s ? -cur.sort[1] : 1]; return draw(); }
  const pg = t.closest('[data-pg]'); if (pg) { cur.page += +pg.dataset.pg; return draw(); }
  const mo = t.closest('[data-mo]'); if (mo) { const d = +mo.dataset.mo; if (!d) { cur.month = new Date().getMonth(); cur.year = new Date().getFullYear(); } else { cur.month += d; if (cur.month < 0) { cur.month = 11; cur.year--; } if (cur.month > 11) { cur.month = 0; cur.year++; } } return draw(); }
  const cb = t.closest('[data-cb]'); if (cb) { cb.checked ? cur.sel.add(cb.dataset.cb) : cur.sel.delete(cb.dataset.cb); return draw(); }
  const all = t.closest('[data-all]'); if (all) { const e2 = E[o.e]; filtered(e2, o).forEach(r => all.checked ? cur.sel.add(r._id) : cur.sel.delete(r._id)); return draw(); }
  if (t.closest('[data-bulkdel]')) { const e2 = E[o.e]; if (confirm(`Delete ${cur.sel.size} ${e2.l.toLowerCase()}?`)) { DB[e2.key] = DB[e2.key].filter(r => !cur.sel.has(r._id)); log(`${cur.sel.size} ${e2.l.toLowerCase()} deleted`); cur.sel.clear(); save(); toast('Deleted'); draw(); } return; }
  const nw = t.closest('[data-new]'); if (nw) return openForm(nw.dataset.new);
  const cs = t.closest('[data-csv]'); if (cs) return csv(cs.dataset.csv);
  const day2 = t.closest('[data-day]'); if (day2 && !t.closest('[data-r]')) { const e2 = E[o.e]; openForm(e2.key); setTimeout(() => { const i = $(`.md [name="${e2.dt.k}"]`); if (i) i.value = day2.dataset.day; }, 10); return; }
  const cyc = t.closest('[data-cyc]'); if (cyc) { const [ek, id] = cyc.dataset.cyc.split(':'); const e2 = E[ek], r = DB[ek].find(x => x._id === id); const xs = e2.st.x; r[e2.st.k] = xs[(xs.indexOf(r[e2.st.k]) + 1) % xs.length]; log(`${e2.s} ${r[e2.t]} → ${r[e2.st.k]}`); save(); return draw(); }
  const add = t.closest('[data-add]'); if (add) { const r = DB[o.prod].find(x => x._id === add.dataset.add); const c = posCart.find(x => x.id === r._id); if (o.stock && (c ? c.q : 0) >= r[o.stock]) return toast('Not enough stock'); c ? c.q++ : posCart.push({ id: r._id, n: r[E[o.prod].t], p: +r[o.price], q: 1 }); return draw(); }
  const qi = t.closest('[data-qi]'); if (qi) { posCart.find(x => x.id === qi.dataset.qi).q++; return draw(); }
  const qd = t.closest('[data-qd]'); if (qd) { const c = posCart.find(x => x.id === qd.dataset.qd); c.q--; if (c.q <= 0) posCart = posCart.filter(x => x !== c); return draw(); }
  if (t.closest('[data-clr]')) { posCart = []; return draw(); }
  const pay = t.closest('[data-pay]'); if (pay && !pay._ok && pay.dataset.pay !== 'Cash' && window.TBPay) { const tot = posCart.reduce((a, c) => a + c.p * c.q, 0) * (1 + (o.tax ?? .08)); TBPay.open({ amount: money(tot), item: posCart.reduce((a, c) => a + c.q, 0) + ' items · POS sale', merchant: C.company || C.name, currency: LC.k, method: pay.dataset.pay === 'UPI' ? 'upi' : 'card', onSuccess: () => { pay._ok = 1; pay.click(); } }); return; }
  if (pay) { pay._ok = 0; const tot = posCart.reduce((a, c) => a + c.p * c.q, 0) * (1 + (o.tax ?? .08)); const se = E[o.sale]; const rec = { _id: o.sale + Date.now() }; se.fields.forEach(f => rec[f.k] = gen(f, rec, DB[o.sale].length, se)); if (se.mn) rec[se.mn.k] = Math.round(tot); if (se.dt) rec[se.dt.k] = TODAY; if (se.st) rec[se.st.k] = o.paidStatus || se.st.x.find(x => /paid|complete|done|served/i.test(x)) || se.st.x[0]; const pf = se.fields.find(f => /method|payment/i.test(f.l)); if (pf) rec[pf.k] = pay.dataset.pay; const itf = se.fields.find(f => f.t === 'int'); if (itf) rec[itf.k] = posCart.reduce((a, c) => a + c.q, 0); const cx = $('#ctx'); const cf = se.fields.find(f => /table|customer|room|counter/i.test(f.l)); if (cx && cf) rec[cf.k] = cx.value;
    DB[o.sale].unshift(rec); if (o.stock) posCart.forEach(c => { const p = DB[o.prod].find(x => x._id === c.id); p[o.stock] = Math.max(0, p[o.stock] - c.q); }); log(`${se.s} ${money(tot)} paid by ${pay.dataset.pay}`); posCart = []; save(); toast(`Payment of ${money(tot)} received ✓`); return draw(); }
  if (t.closest('[data-prev]')) return invPreview();
  if (t.closest('[data-reset]')) { if (confirm('Reset all demo data?')) { localStorage.removeItem(KEY); seedAll(); save(); applyTheme(); posCart = []; full(); toast('Demo data reset'); } return; }
  const r = t.closest('[data-r]'); if (r && !t.closest('input')) { const [ek, id] = r.dataset.r.split(':'); return drawer(ek, id); }
});
document.addEventListener('contextmenu', e => { const c = e.target.closest('[data-cyc]'); if (c) { e.preventDefault(); const [ek, id] = c.dataset.cyc.split(':'); drawer(ek, id); } });
document.addEventListener('input', e => { if (e.target.matches('[data-q]')) { cur.q = e.target.value; cur.page = 0; const pos = e.target.selectionStart; draw(); const n = $('[data-q]'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } } if (e.target.closest('[data-inv]')) invPreview(); });
document.addEventListener('submit', e => {
  if (!signed) { e.preventDefault(); return enter(); }
  if (e.target.matches('[data-set]')) { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); DB._set.company = d.company; DB._set.accent = d.accent; DB._set.dark = d.dark === '1'; save(); applyTheme(); full(); toast('Settings saved'); }
  if (e.target.matches('[data-inv]')) { e.preventDefault(); const o = mod()[4]; const res = invPreview(); const ie = E[o.e]; const rec = { _id: o.e + Date.now() }; ie.fields.forEach(f => rec[f.k] = gen(f, rec, DB[o.e].length, ie)); if (ie.mn) rec[ie.mn.k] = Math.round(res.total); const ds = ie.fields.filter(f => f.t === 'date'); if (ds[0]) rec[ds[0].k] = res.d.d; if (ds[1]) rec[ds[1].k] = res.d.due; const cf = ie.fields.find(f => f.t === 'ref' || f.t === 'co'); if (cf) rec[cf.k] = res.d.c; if (ie.st) rec[ie.st.k] = ie.st.x.find(x => /sent|pending|unpaid|issued/i.test(x)) || ie.st.x[0]; DB[o.e].unshift(rec); log(`Invoice ${money(res.total)} sent to ${res.d.c}`); save(); toast('Invoice saved & sent'); draw(); }
});
document.addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); cmdk(); } if (e.key === 'Escape') { close(); $('.dr')?.remove(); } });
addEventListener('hashchange', () => { const k = location.hash.slice(1); if (k === 'signin') return leave(); if (!signed) { signed = true; if (M.some(m => m[0] === k)) cur.m = k; full(); } if (M.some(m => m[0] === k)) { cur = { ...cur, m: k, q: '', f: 'All', sort: null, page: 0, view: null, sel: new Set() }; draw(); document.title = mod()[1] + ' · ' + C.name; $('#bd') && ($('#bd').scrollTop = 0); } });
if (location.hash && M.some(m => m[0] === location.hash.slice(1))) cur.m = location.hash.slice(1);
if (W.cls) document.body.className += ' ' + W.cls;
applyTheme(); full();
})();

/* Preload all images after first load (smooth scrolling; iOS skips lazy images inside transforms). */
(() => { let ready = false; const eager = r => r.querySelectorAll && r.querySelectorAll('img[loading="lazy"]').forEach(i => { i.loading = 'eager'; });
  const start = () => { ready = true; eager(document); new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType !== 1) return; if (n.tagName === 'IMG' && n.loading === 'lazy') n.loading = 'eager'; else eager(n); }))).observe(document.body, { childList: true, subtree: true }); };
  const later = () => ('requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 1500 }) : setTimeout(start, 600));
  if (document.readyState === 'complete') later(); else addEventListener('load', later, { once: true }); })();
