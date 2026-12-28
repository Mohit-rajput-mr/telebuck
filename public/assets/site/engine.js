/* Telebuck sample-site engine: client site + admin console sharing one local data store */
(() => {
'use strict';
const S = window.SITE, K = window.KIT;
/* local currency (shared with main site: localStorage tb-cur, else timezone/language) */
const LC = (() => { const T = { USD: ['$', 1, 'en-US'], INR: ['₹', 30, 'en-IN'], GBP: ['£', .8, 'en-GB'], EUR: ['€', .92, 'de-DE'], AED: ['AED ', 3.67, 'en-US'], AUD: ['A$', 1.5, 'en-AU'], CAD: ['C$', 1.36, 'en-CA'], SGD: ['S$', 1.35, 'en-SG'] };
  let k = ''; try { k = localStorage.getItem('tb-cur') || ''; } catch (e) {}
  if (!T[k]) { let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {} const lg = (navigator.language || '').toUpperCase();
    k = /Kolkata|Calcutta/.test(tz) || lg.endsWith('-IN') ? 'INR' : /London|Belfast|Guernsey|Jersey|Isle_of_Man/.test(tz) || lg.endsWith('-GB') ? 'GBP' : /Dubai|Muscat/.test(tz) || lg.endsWith('-AE') ? 'AED' : /^Australia\//.test(tz) ? 'AUD' : /Singapore/.test(tz) ? 'SGD' : /Toronto|Vancouver|Edmonton|Winnipeg|Halifax|Regina|St_Johns|Montreal/.test(tz) ? 'CAD' : /^Europe\//.test(tz) ? 'EUR' : 'USD'; }
  const [sym, rate, loc] = T[k];
  const cv = v => { if (k === 'USD' || !v) return v; const x = v * rate, st = x >= 100000 ? 1000 : x >= 10000 ? 100 : x >= 1000 ? 50 : x >= 100 ? (k === 'INR' ? 10 : 5) : 1; return Math.round(x / st) * st; };
  return { k, sym, loc, cv };
})();
const KEY = 'tb:' + S.slug + ':v3' + (LC.k === 'USD' ? '' : ':' + LC.k);
if (LC.k !== 'USD') { S.items.forEach(x => { x.p = LC.cv(x.p); }); (S.plans || []).forEach(p => { if (typeof p[1] === 'number') p[1] = LC.cv(p[1]); }); }
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const U = (id, w = 1000, h) => id && /^https?:|^data:/.test(id) ? id : `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}${h ? '&h=' + h : ''}&q=70`;
const cur = LC.sym;
const money = n => cur + Number(n || 0).toLocaleString(LC.loc, { maximumFractionDigits: 0 });
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const L = S.labels;
const CTA = S.mode === 'shop' ? '#/' + L.catSlug : '#/book';

/* ---------- seeded random ---------- */
let seed = [...S.slug].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const rnd = () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pick = a => a[Math.floor(rnd() * a.length)];
const FN = ['Olivia','Liam','Emma','Noah','Ava','Ethan','Sophia','Mason','Isabella','Lucas','Mia','Arjun','Priya','Rohan','Ananya','Kabir','Zara','Leo','Aria','Omar','Nina','Kai','Maya','Ivan','Chloe','Diego','Sara','Yuki','Hana','Felix'];
const LN = ['Carter','Patel','Nguyen','Smith','Sharma','Kim','Rossi','Müller','Garcia','Khan','Brown','Silva','Singh','Lopez','Wilson','Mehta','Chen','Dubois','Novak','Reyes'];
const AV = ['1494790108377-be9c29b29330','1507003211169-0a1dd7228f2d','1438761681033-6461ffad8d80','1500648767791-00dcc994a43e','1544005313-94ddf0286df2','1472099645785-5658abf4ff4e','1534528741775-53994a69daeb','1506794778202-cad84cf45f1d','1531123897727-8f129e1688ce','1517841905240-472988babdf9','1539571696357-5a69c17a67c6','1580489944761-15a19d654956'];
const day = 864e5, now = Date.now();
const fmtD = t => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const fmtDT = t => new Date(t).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

/* ---------- data store ---------- */
const STATUSES = { shop: ['new','paid','delivered','cancelled'], menu: ['new','confirmed','completed','cancelled'], rooms: ['pending','confirmed','completed','cancelled'], classes: ['new','confirmed','completed','cancelled'], services: ['pending','confirmed','completed','cancelled'], quote: ['new','pending','confirmed','cancelled'], listings: ['new','pending','confirmed','cancelled'], tours: ['pending','paid','completed','cancelled'], courses: ['new','confirmed','active','cancelled'], donate: ['paid','completed'] }[S.mode] || ['new','confirmed','completed','cancelled'];
function seedDB() {
  const items = S.items.map((x, i) => ({ id: 'i' + (i + 1), name: x.n, price: x.p, desc: x.d, cat: x.c || 'General', img: x.img, tag: x.t || '', stock: Math.floor(rnd() * 60) + (i % 5 === 3 ? 0 : 4), active: true, sold: Math.floor(rnd() * 400) + 20 }));
  const customers = [];
  for (let i = 0; i < 36; i++) { const n = pick(FN) + ' ' + pick(LN); customers.push({ id: 'c' + (i + 1), name: n, email: n.toLowerCase().replace(/[^a-z]+/g, '.') + '@mail.com', phone: '+1 555 ' + String(1000 + Math.floor(rnd() * 8999)), av: AV[i % AV.length], since: now - Math.floor(rnd() * 400) * day, vip: rnd() > .8 }); }
  const orders = [];
  for (let i = 0; i < 64; i++) {
    const c = pick(customers), it = pick(items), q = it.price ? 1 + Math.floor(rnd() * 3) : 1, pr = it.price || [4200, 12800, 7600, 26500, 9400, 18200, 3300, 15400][items.indexOf(it) % 8] + Math.floor(rnd() * 40) * 50, t = now - Math.floor(rnd() * 42 * day) - Math.floor(rnd() * day);
    const age = (now - t) / day;
    const st = age < 2 ? STATUSES[0] : rnd() > .9 ? STATUSES[STATUSES.length - 1] : age < 6 ? STATUSES[1] : STATUSES[2] || STATUSES[1];
    const extra = {}; (S.fields || []).forEach(f => { if (f.t === 'date') extra[f.k] = new Date(t + Math.floor(rnd() * 20) * day).toISOString().slice(0, 10); else if (f.opts) extra[f.k] = pick(f.opts); else if (f.t === 'number') extra[f.k] = 1 + Math.floor(rnd() * 4); });
    orders.push({ id: 'o' + i, no: (S.prefix || '#') + (1040 + i), cid: c.id, name: c.name, email: c.email, lines: [{ id: it.id, name: it.name, qty: q, price: pr }], total: pr * q, date: t, status: st, extra, note: '' });
  }
  orders.sort((a, b) => b.date - a.date);
  const messages = [];
  const subj = ['Question about availability', 'Partnership enquiry', 'Feedback on my last visit', 'Bulk / group request', 'Pricing details', 'Change my booking'];
  for (let i = 0; i < 9; i++) { const c = pick(customers); messages.push({ id: 'm' + i, name: c.name, email: c.email, subject: pick(subj), body: 'Hi team, I wanted to ask about ' + S.labels.cat.toLowerCase() + ' — could someone get back to me this week? Thanks!', date: now - Math.floor(rnd() * 12 * day), status: i < 3 ? 'open' : 'replied' }); }
  const staff = (S.staff || []).map((s, i) => ({ id: 's' + i, name: s[0], role: s[1], av: s[2] || AV[(i + 3) % AV.length], status: 'active', email: s[0].split(' ')[0].toLowerCase() + '@' + S.slug + '.com' }));
  return { items, customers, orders, messages, staff, settings: { title: S.hero.title, sub: S.hero.sub, announce: S.announce || '', accent: S.theme.ac, phone: S.contact.phone, email: S.contact.email, addr: S.contact.addr, hours: S.contact.hours, open: true }, cart: [] };
}
let DB;
try { DB = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
if (!DB || !DB.items) { DB = seedDB(); save(); }
function save() { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) {} }
addEventListener('storage', e => { if (e.key === KEY) { try { DB = JSON.parse(e.newValue); applyAccent(); render(); } catch (x) {} } });
function applyAccent() { document.documentElement.style.setProperty('--ac', DB.settings.accent || S.theme.ac); }
applyAccent();

/* ---------- icons ---------- */
const IC = {
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', bag: '<path d="M6 7h12l1 13H5L6 7z"/><path d="M9 7a3 3 0 016 0"/>', menu: '<path d="M4 8h16M4 16h16"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  dash: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  box: '<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/>', cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l3 12h11l2-8H6"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c1-4 4-6 7-6s6 2 7 6"/><path d="M16 4a3.5 3.5 0 010 7M22 20c-.6-2.7-2-4.5-4-5.4"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/>', team: '<circle cx="12" cy="7" r="3.5"/><path d="M5 21c1-4 3.5-6 7-6s6 2 7 6"/>', chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', layers: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>', ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>', grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>', bell: '<path d="M6 16V11a6 6 0 0112 0v5l2 2H4l2-2z"/><path d="M10 21h4"/>'
};
const ic = (n, s = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" ${s}>${IC[n] || ''}</svg>`;

/* ---------- helpers ---------- */
const img = (id, w = 900, cls = '', extra = '') => `<div class="img ${cls}" ${extra}><img src="${U(id, w)}" alt="" loading="lazy" decoding="async" data-l onload="this.removeAttribute('data-l')" onerror="if(!this.dataset.rt){this.dataset.rt=1;this.src=this.src+(this.src.includes('?')?'&amp;':'?')+'rt=1'}else this.removeAttribute('data-l')"></div>`;
const split = (t, d = 0) => (String(t).match(/<em>.*?<\/em>|<span class="hl">.*?<\/span>|\S+/g) || []).map((w, i) => { const m = w.match(/^<(em|span class="hl")>(.*?)<\/(em|span)>$/); const h = m ? (m[1] === 'em' ? `<em>${esc(m[2])}</em>` : `<span class="hl">${esc(m[2])}</span>`) : esc(w); return `<span class="sp" style="--d:${d}s"><i style="--i:${i}">${h}</i></span>`; }).join(' ');
const R = (d = 0) => `data-r style="--d:${d}s"`;
const route = () => (location.hash.replace(/^#\/?/, '') || '').split('/');
const items = () => DB.items.filter(i => i.active);
let toastT;
function toast(m) { const t = $('.toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2400); }

/* ---------- shell ---------- */
const BD = document.body, fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
BD.dataset.motion = reduce ? 'none' : K.motion; BD.dataset.te = reduce ? 'none' : K.te; BD.dataset.frame = K.frame.id; BD.dataset.nav = K.nav.id; BD.dataset.wipe = K.wipe;
if (S.flags.grain) BD.classList.add('grain');
BD.insertAdjacentHTML('afterbegin', `
<div class="prog"></div><div class="wipe">${'<i></i>'.repeat(10)}<b>${esc(S.short)}</b></div><div class="toast"></div>
<div class="lb"><button aria-label="Close">×</button><img alt=""></div>
<div class="drw"><div class="bk"></div><div class="dp"></div></div>
<div class="tbbar"><a class="lg" href="/work/" title="Back to Telebuck work"><img src="/assets/brand/mark.svg" alt="" width="16" height="16"><span class="nm">Telebuck</span></a><span class="sep"></span><a href="#/" data-v="client">Client site</a><a href="#/admin" data-v="admin">Admin panel</a></div>
<div id="site"></div><div id="adm"></div>`);

/* ---------- toolkit handed to every site's own components (window.KIT) ---------- */
const NAV = [['', 'Home'], [L.catSlug, L.cat], ['about', 'About'], ['gallery', 'Gallery'], ['contact', 'Contact']];
if (S.plans) NAV.splice(2, 0, ['pricing', 'Pricing']);
const H = S.hero, HI = S.img.hero;
let offs = [], scr = [];
const pic = (id, w = 900, x = '') => `<img src="${U(id, w)}" alt="" loading="lazy" decoding="async" data-l onload="this.removeAttribute('data-l')" onerror="if(!this.dataset.rt){this.dataset.rt=1;this.src=this.src+(this.src.includes('?')?'&amp;':'?')+'rt=1'}else this.removeAttribute('data-l')" ${x}>`;
const price = i => i.price ? money(i.price) + (L.per || '') : esc(L.free || 'Enquire');
const T = window.T = {
  S, L, H, HI, G: S.img.gal, NAV, CTA, AV, LC, esc, money, U, img, pic, ic, items, R, split, reduce, fine, price, $, $$, toast, STATUSES, rnd, fmtD, fmtDT,
  get DB() { return DB; }, get SET() { return DB.settings; }, get cartN() { return DB.cart.reduce((a, c) => a + c.qty, 0); }, get page() { return route()[0] || ''; },
  t: k => S.hx[k] || '',
  lc: L.cat.toLowerCase(), name: S.name, short: S.short, act: S.mode === 'shop' ? 'Add to bag' : (L.short || 'Book'),
  clamp: (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp: (a, b, t) => a + (b - a) * t,
  plain: t => String(t).replace(/<[^>]+>/g, ''), get title() { return DB.settings.title || H.title; }, big: (d = .1) => split(DB.settings.title || H.title, d),
  btn: (t, href, c = '') => `<a class="btn ${c}" href="${href || CTA}"><span>${esc(t || L.cta)}</span>${ic('arrow')}</a>`,
  head: (k, t, x = '') => K.head(T, k, t, x), list: (a, n = 0) => `<div class="${K.cat.wrap}" data-list data-n="${a.length}">${a.map((i, k) => K.cat.card(T, i, k + n)).join('')}</div>`,
  book: i => S.mode === 'shop' ? `data-add="${i.id}"` : `data-go="book/${i.id}"`,
  /* 3D placeholder: a pre-rendered poster shows at once, the live model takes over when it scrolls near */
  stage: (o = {}, c = '') => { const q = { model: S.m3.model, mode: S.m3.mode, ...o }; return `<div class="st3 ${c}" data-3d="${esc(JSON.stringify(q))}"><img class="po" src="/assets/3d/p/${q.model}.webp?v=${S.v3}" alt="${esc(S.name)} 3D model" decoding="async"></div>`; },
  off: f => offs.push(f), scroll: f => { scr.push(f); f(); }, every: (ms, f) => { const t = setInterval(() => document.hidden || f(), ms); offs.push(() => clearInterval(t)); return t; },
  raf: f => { if (reduce) return f(0, 0); let on = true, l = performance.now(); offs.push(() => on = false); const k = n => { if (!on) return; f(n / 1000, Math.min(.05, (n - l) / 1000)); l = n; requestAnimationFrame(k); }; requestAnimationFrame(k); },
  seen: (el, f, m = '-12%') => { const o = new IntersectionObserver(e => { if (e[0].isIntersecting) { o.disconnect(); f(); } }, { rootMargin: `0px 0px ${m} 0px` }); o.observe(el); offs.push(() => o.disconnect()); },
  prog: el => { const b = el.getBoundingClientRect(); return Math.min(1, Math.max(0, -b.top / Math.max(1, b.height - innerHeight))); },
  drag: (el, f) => { el.addEventListener('pointerdown', e => { let x = e.clientX, y = e.clientY; el.setPointerCapture?.(e.pointerId); const mv = q => { f(q.clientX - x, q.clientY - y, q); x = q.clientX; y = q.clientY; }, up = () => { el.removeEventListener('pointermove', mv); f(0, 0, null); }; el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up, { once: true }); el.addEventListener('pointercancel', up, { once: true }); }); },
  zoom: g => `data-zoom="${g}"`,
  go: i => `data-go="item/${i.id}"`, a: (i, t) => `<a href="#/item/${i.id}">${t || esc(i.name)}</a>`,
  buy: (i, t, c = '') => `<button class="bb ${c}" ${S.mode === 'shop' ? `data-add="${i.id}"` : `data-go="book/${i.id}"`} aria-label="${esc((S.mode === 'shop' ? 'Add to bag' : L.short || 'Book') + ' ' + i.name)}">${t ?? esc(S.mode === 'shop' ? 'Add to bag' : L.short || 'Book')}</button>`,
  links: (w = t => t) => NAV.map(([h, t], i) => `<a href="#/${h}" class="${(route()[0] || '') === h ? 'act' : ''}">${w(esc(t), i, h)}</a>`).join(''),
  ni: h => ic({ '': 'dash', about: 'users', gallery: 'grid', contact: 'mail', pricing: 'layers' }[h] || 'box'),
  cart: (t = '') => S.mode === 'shop' ? `<button class="icb" data-cart aria-label="Cart">${ic('bag')}${t}<b>${DB.cart.reduce((a, c) => a + c.qty, 0)}</b></button>` : ''
};
const wrapSec = (type, c) => `<section class="x x-${type} ${c.id}" data-k="${type}">${c.h(T)}</section>`;
/* sections that need data (plans, FAQ, team) drop out when the business has none */
const has = k => k === 'plans' ? !!S.plans : k === 'faq' ? !!S.faq : !!K[k];
const sec = k => { const [a] = k.split(':'); return has(a) ? wrapSec(a, K[a]) : ''; };
const secCat = () => `<section class="x x-cat ${K.cat.id}" data-k="cat"><div class="w">${T.head(L.featKick || 'Featured', L.featTitle || 'Our signature ' + T.lc, `<a class="btn gh" href="#/${L.catSlug}"><span>View all</span>${ic('arrow')}</a>`)}</div><div class="${K.cat.full ? '' : 'w'}">${T.list(items().slice(0, K.cat.n || 4))}</div></section>`;
const header = () => (DB.settings.announce && K.ann !== 'off' ? `<div class="ann ${K.ann || ''}"><span>${(K.ann === 'run' ? Array(8).fill(DB.settings.announce) : [DB.settings.announce]).map(x => `<i>${esc(x)}</i>`).join('')}</span></div>` : '') + `<div class="navd ${K.nav.id}">${K.nav.h(T)}</div><div class="navm ${K.mob.id}">${K.mob.h(T)}</div>`;
const footer = () => `<footer class="x x-foot ${K.foot.id}">${K.foot.h(T)}</footer>`;
const itemCard = (i, k) => K.cat.card(T, i, k);
const pageHead = (t, k) => `<section class="x x-phead ${K.phead.id}">${K.phead.h(T, t, k)}</section>`;
const teamSec = () => DB.staff.length ? `<section class="x x-team ${K.team.id}">${K.team.h(T)}</section>` : '';

/* a heading shrinks until its longest word fits, so words are never cut or split */
function fitH() { if (innerWidth > 900) return; $$('main h1,main h2,.login h1').forEach(h => { const cs = getComputedStyle(h); if (cs.whiteSpace === 'nowrap' || h.closest('[aria-hidden],.pin') || !h.offsetWidth) return; const ps = getComputedStyle(h.parentElement), max = Math.min(h.parentElement.clientWidth || innerWidth, innerWidth - 8) - parseFloat(ps.paddingLeft) - parseFloat(ps.paddingRight), st = h.style, w0 = st.width; st.width = 'min-content'; st.maxWidth = 'none'; const w = h.offsetWidth; st.width = w0; st.maxWidth = ''; if (w > max + 1) h.style.fontSize = Math.max(18, parseFloat(cs.fontSize) * max / w * .98) + 'px'; }); }
document.fonts?.addEventListener?.('loadingdone', () => fitH());
/* live 3D */
let t3p; const stages = [];
const t3 = () => t3p ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = '/assets/3d/t3.js?v=' + S.v3; s.onload = ok; s.onerror = no; document.head.append(s); });
function mount3(root = document) {
  if (reduce) return; $$('[data-3d]', root).forEach(el => { if (el.dataset.on) return; el.dataset.on = 1; const o = JSON.parse(el.dataset['3d']);
    const go = () => t3().then(async () => { if (!el.isConnected) return; const cs = getComputedStyle(el), v = n => cs.getPropertyValue(n).trim(); const api = await TB3.mount(el, { url: `/assets/3d/m/${o.model}.glb?v=${S.v3}`, bg: v('--bg'), fg: v('--fg'), ac: v('--ac'), ac2: v('--ac2') || v('--ac'), pics: S.img.gal.map(g => U(g, 260, 330)), listen: o.wide ? el.closest('.x') : null, ...o }); el.api = api; stages.push(api); el.classList.add('live'); el.dispatchEvent(new Event('3d')); }).catch(() => el.classList.add('no3'));
    const ob = new IntersectionObserver(e => { if (e[0].isIntersecting) { ob.disconnect(); ('requestIdleCallback' in window) ? requestIdleCallback(go, { timeout: 700 }) : setTimeout(go, 200); } }, { rootMargin: '300px' }); ob.observe(el); offs.push(() => ob.disconnect()); });
}

/* ---------- pages ---------- */
let catFilter = 'All', catQ = '';
const PAGES = {
  '': () => K.frame.h(T, K.order.map(k => ({ k, html: k === 'cat' ? secCat() : k === 'team' ? teamSec() : sec(k) })).filter(x => x.html)),
  about: () => pageHead('About', S.about.short) + sec('about') + sec('stats') + teamSec() + sec('feats') + sec('cta'),
  gallery: () => pageHead('Gallery', 'A look inside ' + S.name + '.') + sec('gal') + sec('cta'),
  pricing: () => pageHead('Pricing', 'Pick what fits. Change it any time.') + sec('plans') + sec('faq'),
  contact: () => pageHead('Contact', 'We usually reply within a few hours.') + `<section class="x x-contact ${K.contact.id}">${K.contact.h(T, `<form class="form" data-form="contact"><label class="fl">Name<input name="name" required placeholder="Your full name"></label><label class="fl">Email<input name="email" type="email" required placeholder="you@email.com"></label><label class="fl full">Subject<input name="subject" required placeholder="How can we help?"></label><label class="fl full">Message<textarea name="body" required placeholder="Tell us a little more…"></textarea></label><button class="btn full" style="justify-self:start"><span>Send message</span>${ic('arrow')}</button></form>`, [['Address', DB.settings.addr], ['Hours', DB.settings.hours], ['Phone', DB.settings.phone], ['Email', DB.settings.email]])}</section>`,
  [L.catSlug]: () => { const cats = ['All', ...new Set(items().map(i => i.cat))]; const list = items().filter(i => (catFilter === 'All' || i.cat === catFilter) && (!catQ || (i.name + i.desc).toLowerCase().includes(catQ.toLowerCase())));
    return pageHead(L.cat, S.catIntro) + `<section class="x x-cat pgcat ${K.cat.id}" data-k="cat"><div class="w filt ${K.filt}"><div class="chips">${cats.map(c => `<button class="chip ${c === catFilter ? 'on' : ''}" data-cat="${esc(c)}">${esc(c)}<sup>${c === 'All' ? items().length : items().filter(i => i.cat === c).length}</sup></button>`).join('')}</div><label class="fl"><input data-q placeholder="Search ${esc(T.lc)}…" value="${esc(catQ)}"></label></div>
    <div class="${K.cat.full ? '' : 'w'}">${T.list(list)}${list.length ? '' : '<p class="mu">Nothing matches your search.</p>'}</div></section>`; },
  item: (id) => { const i = DB.items.find(x => x.id === id); if (!i) return PAGES['404']();
    const buy = `<div class="buy">${S.mode === 'shop' ? `<div class="qty"><button data-qd aria-label="Less">−</button><span data-qv>1</span><button data-qi aria-label="More">+</button></div><button class="btn" data-add="${i.id}" data-withqty ${i.stock <= 0 ? 'disabled style="opacity:.5"' : ''}><span>${i.stock <= 0 ? 'Sold out' : 'Add to bag'}</span>${ic('bag')}</button>` : `<a class="btn" href="#/book/${i.id}"><span>${esc(L.cta)}</span>${ic('arrow')}</a>`}<a class="btn gh" href="#/contact"><span>Ask a question</span></a></div>`;
    const spec = [['Category', i.cat], ...(S.mode === 'shop' ? [['Availability', i.stock > 0 ? i.stock + ' in stock' : 'Sold out']] : []), ...(S.spec || [])];
    return `<section class="x x-detail ${K.detail.id}">${K.detail.h(T, i, { buy, spec, crumbs: `<div class="crumbs"><a href="#/">Home</a> / <a href="#/${L.catSlug}">${esc(L.cat)}</a> / ${esc(i.name)}</div>` })}</section><section class="x x-cat ${K.cat.id}" data-k="cat"><div class="w">${T.head('More like this', 'You may also like')}</div><div class="${K.cat.full ? '' : 'w'}">${T.list(items().filter(x => x.id !== id).slice(0, K.cat.n || 4))}</div></section>`; },
  book: (pre) => { const sel = DB.items.find(x => x.id === pre);
    const form = `<form class="form" data-form="book"><label class="fl full">${esc(L.item ? L.item[0].toUpperCase() + L.item.slice(1) : L.cat)}<select name="item">${items().map(i => `<option value="${i.id}" ${sel && sel.id === i.id ? 'selected' : ''}>${esc(i.name)}${i.price ? ' · ' + money(i.price) + (L.per || '') : ''}</option>`).join('')}</select></label>
    <label class="fl">Full name<input name="name" required placeholder="Jane Doe"></label><label class="fl">Email<input type="email" name="email" required placeholder="jane@email.com"></label>
    ${(S.fields || []).map(f => `<label class="fl ${f.full ? 'full' : ''}">${esc(f.l)}${f.opts ? `<select name="${f.k}">${f.opts.map(o => `<option>${esc(o)}</option>`).join('')}</select>` : `<input name="${f.k}" type="${f.t || 'text'}" ${f.t === 'number' ? 'min="1" value="1"' : ''} ${f.t === 'date' ? `min="${new Date().toISOString().slice(0, 10)}" required` : ''} placeholder="${esc(f.ph || '')}">`}</label>`).join('')}
    <label class="fl full">Notes<textarea name="note" placeholder="Anything we should know?"></textarea></label><button class="btn full" style="justify-self:start"><span>${esc(L.submit || 'Confirm request')}</span>${ic('arrow')}</button></form>`;
    return `<section class="x x-book ${K.book.id}">${K.book.h(T, form, sel)}</section>`; },
  checkout: () => { if (!DB.cart.length) return pageHead('Checkout') + `<section class="x"><div class="w pad"><p class="lead">Your bag is empty.</p><br>${T.btn('Browse ' + T.lc, '#/' + L.catSlug)}</div></section>`;
    const tot = cartTotal(); return pageHead('Checkout') + `<section class="x"><div class="w pad g2" style="align-items:start"><form class="form" data-form="checkout"><label class="fl">Full name<input name="name" required></label><label class="fl">Email<input name="email" type="email" required></label><label class="fl full">Address<input name="addr" required placeholder="Street, city, ZIP"></label><label class="fl">Phone<input name="phone"></label><label class="fl">Delivery<select name="ship"><option>Standard (3–5 days)</option><option>Express (next day)</option><option>Store pickup</option></select></label><p class="mu full" style="font-size:13px">Card, UPI (GPay, PhonePe, Paytm), wallets, PayPal and net banking on the next step. Demo, so nothing is charged.</p><button class="btn full" style="justify-self:start"><span>Continue to payment · ${money(tot)}</span>${ic('arrow')}</button></form>
    <div class="card" style="padding:26px">${DB.cart.map(c => { const i = DB.items.find(x => x.id === c.id) || {}; return `<div class="cti">${img(i.img, 200)}<div><b>${esc(i.name)}</b><br><span class="mu">Qty ${c.qty}</span></div><b>${money(i.price * c.qty)}</b></div>`; }).join('')}<div style="display:flex;justify-content:space-between;padding-top:18px;font-size:20px;font-weight:700"><span>Total</span><span>${money(tot)}</span></div></div></div></section>`; },
  done: (no) => `<section class="x"><div class="w pad" style="max-width:640px"><div class="ok"><div style="width:220px;height:200px">${T.stage({ mode: 'drop' })}</div><h2 class="h3">Thank you! ${S.mode === 'shop' ? 'Order placed' : 'Request received'}</h2><p class="mu">Reference <b>${esc(no)}</b>. A confirmation has been sent to your email. You can see it arrive live in the <a href="#/admin/orders" style="text-decoration:underline">Admin panel</a>.</p>${T.btn('Back home', '#/')}</div></div></section>`,
  '404': () => pageHead('Not found', 'That page has moved or never existed.') + `<section class="x"><div class="w pad">${T.btn('Go home', '#/')}</div></section>`
};
const cartTotal = () => DB.cart.reduce((a, c) => { const i = DB.items.find(x => x.id === c.id); return a + (i ? i.price * c.qty : 0); }, 0);

/* ---------- client render ---------- */
const JS = (root, c, ...a) => { if (c && c.j && root) try { c.j(root, T, ...a); } catch (e) { console.error(c.id, e); } };
function renderClient(first) {
  offs.forEach(f => { try { f(); } catch (e) {} }); offs = []; scr = []; stages.splice(0).forEach(a => a.destroy());
  const [p, a] = route(), fn = PAGES[p] || PAGES['404'], site = $('#site');
  BD.dataset.page = p || 'home'; site.className = 'pg-' + (p || 'home');
  site.innerHTML = header() + `<main>${fn(a)}</main>` + footer();
  site.style.display = ''; $('#adm').innerHTML = '';
  document.title = (p ? (p[0].toUpperCase() + p.slice(1)) + ' · ' : '') + S.name;
  bindClient(); JS($('.navd'), K.nav); JS($('.navm'), K.mob);
  $$('main .x[data-k]').forEach(x => JS(x, K[x.dataset.k])); JS($('.x-phead'), K.phead); JS($('.x-detail'), K.detail); JS($('.x-contact'), K.contact); JS($('.x-book'), K.book); JS($('.x-team'), K.team); JS($('.x-foot'), K.foot);
  if (!p) JS($('main'), K.frame); fitH(); document.fonts?.ready.then(fitH);
  observe(); mount3(); onScroll();
}
function cartUI() {
  const d = $('.drw .dp');
  d.innerHTML = `<header><b style="font-size:18px">Your bag (${DB.cart.reduce((a, c) => a + c.qty, 0)})</b><button class="icb" data-close>${ic('x')}</button></header><div class="ls">${DB.cart.length ? DB.cart.map(c => { const i = DB.items.find(x => x.id === c.id) || {}; return `<div class="cti">${img(i.img, 200)}<div><b>${esc(i.name)}</b><br><span class="mu">${money(i.price)} × ${c.qty}</span><br><button class="mu" style="font-size:12px;text-decoration:underline" data-rm="${c.id}">Remove</button></div><b>${money(i.price * c.qty)}</b></div>`; }).join('') : '<p class="mu" style="padding:30px 0">Your bag is empty.</p>'}</div>
  <footer><div style="display:flex;justify-content:space-between;font-weight:700;font-size:18px"><span>Subtotal</span><span>${money(cartTotal())}</span></div><a class="btn" href="#/checkout" data-close style="justify-content:center">Checkout ${ic('arrow')}</a></footer>`;
}
function openCart() { cartUI(); $('.drw').classList.add('on'); }
function addCart(id, q = 1) { const i = DB.items.find(x => x.id === id); if (!i) return; if (S.mode !== 'shop') { location.hash = '#/book/' + id; return; } if (i.stock <= 0) return toast('Sold out'); const c = DB.cart.find(x => x.id === id); c ? c.qty += q : DB.cart.push({ id, qty: q }); save(); $$('[data-cart] b').forEach(b => b.textContent = T.cartN); toast('Added to bag — ' + i.name); openCart(); }
function newOrder(f, lines, extra) {
  const no = (S.prefix || '#') + (1040 + DB.orders.length + Math.floor(rnd() * 9));
  let c = DB.customers.find(x => x.email === f.email);
  if (!c) { c = { id: 'c' + Date.now(), name: f.name, email: f.email, phone: f.phone || '', av: AV[DB.customers.length % AV.length], since: Date.now() }; DB.customers.unshift(c); }
  const total = lines.reduce((a, l) => a + l.price * l.qty, 0);
  DB.orders.unshift({ id: 'o' + Date.now(), no, cid: c.id, name: f.name, email: f.email, lines, total, date: Date.now(), status: STATUSES[0], extra, note: f.note || '', fresh: true });
  save(); return no;
}
function bindClient() {
  $$('.navm a').forEach(a => a.addEventListener('click', () => BD.classList.remove('mopen'))); BD.classList.remove('mopen');
  $('#site').onclick = e => {
    const t = e.target; if (t.closest('[data-mo]')) return BD.classList.toggle('mopen');
    const add = t.closest('[data-add]'); if (add) { e.stopPropagation(); let q = 1; if (add.hasAttribute('data-withqty')) q = +$('[data-qv]').textContent; return addCart(add.dataset.add, q); }
    if (t.closest('[data-cart]')) return openCart();
    const go = t.closest('[data-go]'); if (go) { location.hash = '#/' + go.dataset.go; return; }
    const cat = t.closest('[data-cat]'); if (cat) { catFilter = cat.dataset.cat; renderClient(); return; }
    const z = t.closest('[data-zoom]'); if (z) { const lb = $('.lb'); $('img', lb).src = U(z.dataset.zoom, 1800); lb.classList.add('on'); }
    if (t.closest('[data-qi]')) { const v = $('[data-qv]'); v.textContent = +v.textContent + 1; }
    if (t.closest('[data-qd]')) { const v = $('[data-qv]'); v.textContent = Math.max(1, +v.textContent - 1); }
  };
  const q = $('[data-q]'); if (q) q.oninput = () => { catQ = q.value; const list = items().filter(i => (catFilter === 'All' || i.cat === catFilter) && (i.name + i.desc).toLowerCase().includes(catQ.toLowerCase())); const box = $('.pgcat [data-list]'); box.innerHTML = list.map(itemCard).join('') || '<p class="mu">Nothing matches your search.</p>'; box.dataset.n = list.length; JS($('.pgcat'), K.cat); observe(); };
  $$('[data-form]').forEach(f => f.onsubmit = e => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(f)); const k = f.dataset.form;
    if (k === 'contact') { DB.messages.unshift({ id: 'm' + Date.now(), ...d, date: Date.now(), status: 'open' }); save(); f.outerHTML = `<div class="ok"><div class="tick">✓</div><h3 class="h3">Message sent</h3><p class="mu">Thanks ${esc(d.name)} — it's now in the Admin inbox.</p></div>`; return; }
    if (k === 'book') { const i = DB.items.find(x => x.id === d.item); const extra = {}; (S.fields || []).forEach(x => extra[x.k] = d[x.k]); const qty = S.qtyField ? Math.max(1, +d[S.qtyField] || 1) : 1; const fin = pay => { if (pay) { extra.Payment = pay.method; extra.Transaction = pay.txn; } const no = newOrder(d, [{ id: i.id, name: i.name, qty, price: i.price }], extra); location.hash = '#/done/' + encodeURIComponent(no); }; const amt = i.price * qty; if (amt > 0 && window.TBPay) TBPay.open({ amount: money(amt), item: i.name + (qty > 1 ? ' × ' + qty : ''), merchant: S.name, currency: LC.k, onSuccess: fin }); else fin(); return; }
    if (k === 'checkout') { if (!DB.cart.length) return; const fin = pay => { const lines = DB.cart.map(c => { const i = DB.items.find(x => x.id === c.id); i.stock = Math.max(0, i.stock - c.qty); i.sold += c.qty; return { id: i.id, name: i.name, qty: c.qty, price: i.price }; }); DB.cart = []; const ex = { ship: d.ship, addr: d.addr }; if (pay) { ex.Payment = pay.method; ex.Transaction = pay.txn; } const no = newOrder(d, lines, ex); location.hash = '#/done/' + encodeURIComponent(no); }; const n = DB.cart.reduce((a, c) => a + c.qty, 0); if (window.TBPay) TBPay.open({ amount: money(cartTotal()), item: n + (n > 1 ? ' items' : ' item'), merchant: S.name, currency: LC.k, onSuccess: fin }); else fin(); }
  });
}
$('.lb').onclick = () => $('.lb').classList.remove('on');
$('.drw').onclick = e => { if (e.target.closest('[data-close]') || e.target.classList.contains('bk')) $('.drw').classList.remove('on'); const rm = e.target.closest('[data-rm]'); if (rm) { DB.cart = DB.cart.filter(c => c.id !== rm.dataset.rm); save(); cartUI(); $$('[data-cart] b').forEach(b => b.textContent = T.cartN); } };

/* ---------- motion: reveal, counters, parallax, hscroll ---------- */
let io;
function observe() {
  io && io.disconnect();
  io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); const c = e.target.querySelector('[data-count]'); if (c) count(c); } }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
  $$('[data-r],.sp:not(.vis)').forEach(el => { if (el.closest('h1.vis')) return; io.observe(el); });
  $$('h1.vis .sp').forEach(s => requestAnimationFrame(() => s.classList.add('vis')));
  revealCheck();
}
/* fallback: clip-path/zero-area reveals can be missed by IntersectionObserver */
function revealCheck() { const h = innerHeight * .94; $$('[data-r]:not(.vis),.sp:not(.vis)').forEach(el => { const r = el.getBoundingClientRect(); if (r.top < h && r.bottom > 0 && r.height + r.width > 0) { el.classList.add('vis'); const c = el.querySelector('[data-count]'); if (c) count(c); } }); }
let rcT = 0; addEventListener('scroll', () => { if (rcT) return; rcT = requestAnimationFrame(() => { rcT = 0; revealCheck(); }); }, { passive: true }); addEventListener('resize', () => revealCheck());
function count(el) { const raw = el.dataset.count, m = raw.match(/^([^\d]*)([\d.,]+)(.*)$/); if (!m || reduce) return; const target = parseFloat(m[2].replace(/,/g, '')), dec = (m[2].split('.')[1] || '').length, t0 = performance.now(); const tick = t => { const p = Math.min(1, (t - t0) / 1400), v = target * (1 - Math.pow(1 - p, 3)); el.textContent = m[1] + (dec ? v.toFixed(dec) : m[2].includes(',') ? Math.round(v).toLocaleString('en-US') : Math.round(v)) + m[3]; p < 1 && requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
let ticking = false, lastY = 0;
function onScroll() {
  ticking = false; const y = scrollY, max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  const pr = $('.prog'); if (pr) pr.style.setProperty('--p', y / max);
  BD.classList.toggle('sc', y > 30); BD.classList.toggle('down', y > 260 && y > lastY + 1); if (y < lastY - 1) BD.classList.remove('down'); lastY = y;
  if (!reduce) $$('[data-speed]').forEach(el => { const r = el.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200) return; el.style.transform = `translate3d(0,${(r.top + r.height / 2 - innerHeight / 2) * -parseFloat(el.dataset.speed)}px,0)`; });
  scr.forEach(f => f(y, max));
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener('resize', () => onScroll(), { passive: true });

/* ================= ADMIN ================= */
const MOD = [['dash', 'Dashboard', 'dash'], ['orders', L.order, 'cart'], ['items', L.cat, 'box'], ['customers', L.cust, 'users']];
const EXTRA = { rooms: ['calendar', 'Occupancy', 'cal'], classes: ['schedule', 'Schedule', 'cal'], menu: ['tables', 'Floor plan', 'grid'], shop: ['inventory', 'Inventory', 'layers'], quote: ['inventory', 'Stock & capacity', 'layers'], services: ['schedule', 'Appointments', 'cal'], tours: ['calendar', 'Departures', 'cal'], courses: ['schedule', 'Timetable', 'cal'], listings: ['inventory', 'Availability', 'layers'] }[S.mode];
if (EXTRA) MOD.push(EXTRA);
MOD.push(['messages', 'Inbox', 'mail'], ['analytics', 'Analytics', 'chart'], ['content', 'Website content', 'edit'], ['staff', 'Team', 'team'], ['settings', 'Settings', 'gear']);
let A = { f: 'All', q: '', sort: null, dark: !!S.adminDark };
const authed = () => sessionStorage.getItem(KEY + ':auth') === '1';
function renderAdmin() {
  $('#site').style.display = 'none'; window.scrollTo(0, 0);
  const el = $('#adm');
  offs.forEach(f => { try { f(); } catch (e) {} }); offs = []; scr = []; stages.splice(0).forEach(a => a.destroy());
  if (!authed()) { el.innerHTML = `<div class="login ${K.signin.id}">${K.signin.h(T, `<form data-login><label>Email<input value="admin@${esc(S.slug)}.com" autocomplete="username"></label><label>Password<input type="password" value="demo-password" autocomplete="current-password"></label><button><span>${esc(K.signin.b || 'Enter dashboard')}</span></button><small>Demo login is already filled in. <a href="#/">Back to website</a></small></form>`)}</div>`; JS($('.login'), K.signin); fitH(); document.fonts?.ready.then(fitH); mount3($('#adm'));
    $('[data-login]').onsubmit = e => { e.preventDefault(); sessionStorage.setItem(KEY + ':auth', '1'); renderAdmin(); }; return; }
  const m = route()[1] || 'dash', cur = MOD.find(x => x[0] === m) || MOD[0];
  const newCount = DB.orders.filter(o => o.status === STATUSES[0]).length, openMsg = DB.messages.filter(x => x.status === 'open').length;
  const nav = MOD.map(([k, t, i]) => ({ k, t, i, on: k === cur[0], n: k === 'orders' ? newCount : k === 'messages' ? openMsg : 0 }));
  const lk = (x, o = {}) => `<a href="#/admin/${x.k}" class="${x.on ? 'on' : ''}" title="${esc(x.t)}">${o.noic ? '' : ic(x.i)}${o.notx ? '' : `<span>${esc(x.t)}</span>`}${x.n && !o.non ? `<em>${x.n}</em>` : ''}</a>`;
  const ui = { nav, lk, cur, title: cur[1], links: o => nav.map(x => lk(x, o)).join(''), mb: `<button class="ab2 gh mb" data-mb aria-label="Menu">${ic('menu', 'width=16')}</button>`, search: '<input class="srch" placeholder="Search…" data-gs>', dark: `<button class="ab2 gh" data-dark title="Toggle theme">${A.dark ? '☀' : '☾'}</button>`, av: `<img class="av" src="${U(AV[1], 80, 80)}" alt="">`, site: `<a class="ab2 gh" href="#/">${ic('ext', 'width=15')} <span>View website</span></a>`, body: `<div class="bd">${(cur[0] === 'dash' ? K.dash.h(T, DASH()) : ADM[cur[0]]())}</div>` };
  el.innerHTML = `<div class="adm ${K.admin.id} d-${K.dash.id} ${A.dark ? 'dk' : ''}">${K.admin.h(T, ui)}</div>`; JS($('.adm'), K.admin); JS($('.adm .bd'), K.dash); mount3($('#adm'));
  bindAdmin(cur[0]);
}
const stBtn = (s, id, kind = 'o') => `<button class="st s-${s}" data-cyc="${kind}:${id}" title="Click to change status">${esc(s)}</button>`;
function lineChart(vals, h = 240) {
  const w = 700, max = Math.max(...vals) * 1.15 || 1, step = w / (vals.length - 1);
  const pts = vals.map((v, i) => [i * step, h - 28 - (v / max) * (h - 50)]);
  const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  return `<svg class="chart" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><defs><linearGradient id="lg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--ac)" stop-opacity=".35"/><stop offset="1" stop-color="var(--ac)" stop-opacity="0"/></linearGradient></defs>
  ${[0, 1, 2, 3].map(i => `<line x1="0" x2="${w}" y1="${22 + i * (h - 50) / 3}" y2="${22 + i * (h - 50) / 3}" stroke="var(--aln)" stroke-dasharray="3 4"/>`).join('')}
  <path d="${d} L ${w} ${h - 28} L 0 ${h - 28} Z" fill="url(#lg)"/><path d="${d}" fill="none" stroke="var(--ac)" stroke-width="2.5" vector-effect="non-scaling-stroke"/>
  ${vals.map((v, i) => i % Math.ceil(vals.length / 7) === 0 ? `<text x="${i * step}" y="${h - 8}">${fmtD(now - (vals.length - 1 - i) * day)}</text>` : '').join('')}</svg>`;
}
const barChart = (rows) => { const max = Math.max(...rows.map(r => r[1]), 1); return `<div style="display:grid;gap:12px">${rows.map(r => `<div><div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:5px"><span>${esc(r[0])}</span><b>${r[2] || r[1]}</b></div><div class="bar2"><i style="width:${r[1] / max * 100}%"></i></div></div>`).join('')}</div>`; };
const donut = (rows) => { const tot = rows.reduce((a, r) => a + r[1], 0) || 1; let a0 = 0; const cols = ['var(--ac)', '#94a3b8', '#cbd5e1', '#64748b', '#e2e8f0']; return `<div style="display:flex;gap:20px;align-items:center"><svg viewBox="0 0 42 42" width="150" height="150">${rows.map((r, i) => { const p = r[1] / tot * 100, s = `<circle cx="21" cy="21" r="15.9" fill="none" stroke="${cols[i % 5]}" stroke-width="6" stroke-dasharray="${p} ${100 - p}" stroke-dashoffset="${25 - a0}"/>`; a0 += p; return s; }).join('')}<text x="21" y="23" text-anchor="middle" font-size="6" font-weight="700" fill="currentColor">${tot}</text></svg><div style="display:grid;gap:8px;font-size:13px">${rows.map((r, i) => `<span><i style="display:inline-block;width:9px;height:9px;border-radius:3px;background:${cols[i % 5]};margin-right:8px"></i>${esc(r[0])} <b>${r[1]}</b></span>`).join('')}</div></div>`; };
function series(days = 30) { const v = Array(days).fill(0); DB.orders.forEach(o => { if (o.status === 'cancelled') return; const d = Math.floor((now - o.date) / day); if (d >= 0 && d < days) v[days - 1 - d] += o.total; }); return v.map((x, i) => x + 120 + Math.sin(i) * 60); }
const revenue = () => DB.orders.filter(o => o.status !== 'cancelled').reduce((a, o) => a + o.total, 0);
const ordersTable = (list, small) => `<div class="tw"><table class="tbl"><thead><tr><th data-s="no">Ref</th><th data-s="name">${esc(L.cust.replace(/s$/, ''))}</th><th>${esc(L.item || 'Item')}</th>${small ? '' : (S.fields || []).slice(0, 2).map(f => `<th>${esc(f.l)}</th>`).join('')}<th data-s="date">Date</th><th data-s="total">Amount</th><th>Status</th>${small ? '' : '<th></th>'}</tr></thead><tbody>
  ${list.map(o => `<tr><td><b>${esc(o.no)}</b>${o.fresh ? ' <span class="st s-new" style="cursor:default">live</span>' : ''}</td><td>${esc(o.name)}</td><td>${esc(o.lines.map(l => l.name + (l.qty > 1 ? ' ×' + l.qty : '')).join(', '))}</td>${small ? '' : (S.fields || []).slice(0, 2).map(f => `<td>${esc(o.extra?.[f.k] ?? '—')}</td>`).join('')}<td>${fmtD(o.date)}</td><td><b>${money(o.total)}</b></td><td>${stBtn(o.status, o.id)}</td>${small ? '' : `<td><button class="ab2 gh xs" data-view="${o.id}">View</button></td>`}</tr>`).join('') || `<tr><td colspan="9" class="emp">No records</td></tr>`}</tbody></table></div>`;
const filterBar = (opts, extra = '') => `<div class="tbar"><input class="srch" placeholder="Search…" data-q value="${esc(A.q)}"><div class="fls">${['All', ...opts].map(o => `<button class="${A.f === o ? 'on' : ''}" data-f="${esc(o)}">${esc(o)}</button>`).join('')}</div><span style="flex:1"></span>${extra}</div>`;
const sortBy = (list) => { if (!A.sort) return list; const [k, d] = A.sort; return [...list].sort((a, b) => (a[k] > b[k] ? 1 : -1) * d); };
const DASH = () => { const rev = revenue(), wk = DB.orders.filter(o => now - o.date < 7 * day).length, top = [...DB.items].sort((a, b) => b.sold - a.sold);
  return { rev, wk, kpi: [['Revenue, 42 days', money(rev), 12.4], [L.order + ' this week', wk, 8.1], [L.cust, DB.customers.length, 4.3], ['Average value', money(rev / Math.max(1, DB.orders.length)), -1.2]], series, lineChart, barChart, donut, top, status: STATUSES.map(s => [s, DB.orders.filter(o => o.status === s).length]), orders: n => ordersTable(DB.orders.slice(0, n), 1), inbox: n => `<div class="lst">${DB.messages.slice(0, n).map(m => `<div><div class="gr"><b>${esc(m.subject)}</b><small>${esc(m.name)} · ${fmtD(m.date)}</small></div>${stBtn(m.status, m.id, 'm')}</div>`).join('')}</div>`,
    topList: n => `<div class="lst">${top.slice(0, n).map(i => `<div><img src="${U(i.img, 100, 100)}" alt="" loading="lazy"><div class="gr"><b>${esc(i.name)}</b><small>${i.sold} sold · ${money(i.price)}</small></div></div>`).join('')}</div>`, stBtn }; };
const ADM = {
  orders: () => { let list = DB.orders.filter(o => (A.f === 'All' || o.status === A.f) && (!A.q || (o.no + o.name + o.email).toLowerCase().includes(A.q.toLowerCase())));
    return `<div class="kpis">${STATUSES.map(s => `<div class="kpi"><span style="text-transform:capitalize">${s}</span><b>${DB.orders.filter(o => o.status === s).length}</b></div>`).join('')}</div><div class="pn">${filterBar(STATUSES, `<button class="ab2 gh" data-csv>Export CSV</button><button class="ab2" data-new-order>+ New ${esc(L.order.toLowerCase().replace(/s$/, ''))}</button>`)}${ordersTable(sortBy(list))}</div>`; },
  items: () => { const cats = [...new Set(DB.items.map(i => i.cat))]; const list = DB.items.filter(i => (A.f === 'All' || i.cat === A.f) && (!A.q || i.name.toLowerCase().includes(A.q.toLowerCase())));
    return `<div class="pn">${filterBar(cats, `<button class="ab2" data-edit="new">+ Add ${esc(L.item || 'item')}</button>`)}<div class="tw"><table class="tbl"><thead><tr><th data-s="name">${esc(L.item || 'Item')}</th><th data-s="cat">Category</th><th data-s="price">Price</th>${S.mode === 'shop' || S.mode === 'quote' ? '<th data-s="stock">Stock</th>' : ''}<th data-s="sold">${S.mode === 'shop' ? 'Sold' : 'Booked'}</th><th>Visible on site</th><th></th></tr></thead><tbody>
    ${sortBy(list).map(i => `<tr><td><div class="th"><img src="${U(i.img, 100, 100)}" alt="" loading="lazy"><div><b>${esc(i.name)}</b><br><small style="color:var(--amu)">${esc(i.tag || '')}</small></div></div></td><td>${esc(i.cat)}</td><td>${money(i.price)}</td>${S.mode === 'shop' || S.mode === 'quote' ? `<td>${i.stock <= 0 ? '<span class="st s-out">out</span>' : i.stock < 8 ? `<span class="st s-low">${i.stock} low</span>` : i.stock}</td>` : ''}<td>${i.sold}</td><td>${stBtn(i.active ? 'active' : 'inactive', i.id, 'i')}</td><td style="white-space:nowrap"><button class="ab2 gh xs" data-edit="${i.id}">Edit</button> <button class="ab2 gh xs" data-del="${i.id}">Delete</button> <a class="ab2 gh xs" href="#/item/${i.id}">View</a></td></tr>`).join('')}</tbody></table></div></div>`; },
  customers: () => { const list = DB.customers.filter(c => !A.q || (c.name + c.email).toLowerCase().includes(A.q.toLowerCase())).map(c => { const os = DB.orders.filter(o => o.cid === c.id); return { ...c, n: os.length, spent: os.reduce((a, o) => a + o.total, 0) }; });
    return `<div class="kpis"><div class="kpi"><span>Total</span><b>${DB.customers.length}</b></div><div class="kpi"><span>VIP</span><b>${DB.customers.filter(c => c.vip).length}</b></div><div class="kpi"><span>New (30d)</span><b>${DB.customers.filter(c => now - c.since < 30 * day).length}</b></div><div class="kpi"><span>Repeat rate</span><b>38%</b></div></div>
    <div class="pn">${filterBar([], '<button class="ab2 gh" data-csv="c">Export CSV</button>')}<div class="tw"><table class="tbl"><thead><tr><th data-s="name">Name</th><th>Email</th><th>Phone</th><th data-s="n">${esc(L.order)}</th><th data-s="spent">Lifetime value</th><th data-s="since">Since</th></tr></thead><tbody>${sortBy(list).map(c => `<tr><td><div class="th"><img src="${U(c.av, 80, 80)}" style="border-radius:50%" alt="" loading="lazy"><b>${esc(c.name)}</b>${c.vip ? ' <span class="st s-paid" style="cursor:default">VIP</span>' : ''}</div></td><td>${esc(c.email)}</td><td>${esc(c.phone)}</td><td>${c.n}</td><td><b>${money(c.spent)}</b></td><td>${fmtD(c.since)}</td></tr>`).join('')}</tbody></table></div></div>`; },
  inventory: () => { const low = DB.items.filter(i => i.stock < 8);
    return `<div class="kpis"><div class="kpi"><span>Total units</span><b>${DB.items.reduce((a, i) => a + i.stock, 0)}</b></div><div class="kpi"><span>Stock value</span><b>${money(DB.items.reduce((a, i) => a + i.stock * i.price, 0))}</b></div><div class="kpi"><span>Low stock</span><b>${low.length}</b><small class="dn">needs attention</small></div><div class="kpi"><span>Out of stock</span><b>${DB.items.filter(i => i.stock <= 0).length}</b></div></div>
    <div class="ag2"><div class="pn"><h3>Stock levels</h3>${barChart(DB.items.map(i => [i.name, i.stock, i.stock + ' units']))}</div><div class="pn"><h3>Restock queue</h3><div class="lst">${low.map(i => `<div><img src="${U(i.img, 100, 100)}" alt=""><div class="gr"><b>${esc(i.name)}</b><small>${i.stock} left</small></div><button class="ab2 ac xs" data-restock="${i.id}">+25 restock</button></div>`).join('') || '<p class="emp">All stocked up ✓</p>'}</div></div></div>`; },
  calendar: () => { const rooms = DB.items.slice(0, 10), dd = [...Array(14)].map((_, i) => now + i * day);
    const booked = (r, d) => DB.orders.find(o => o.status !== 'cancelled' && o.lines[0].id === r.id && o.extra && Object.values(o.extra).some(v => typeof v === 'string' && v === new Date(d).toISOString().slice(0, 10)));
    return `<div class="kpis"><div class="kpi"><span>Occupancy</span><b>${68 + Math.floor(rnd() * 20)}%</b><small>▲ 6%</small></div><div class="kpi"><span>Arrivals today</span><b>${3 + Math.floor(rnd() * 6)}</b></div><div class="kpi"><span>Departures</span><b>${2 + Math.floor(rnd() * 5)}</b></div><div class="kpi"><span>ADR</span><b>${money(DB.items.reduce((a, i) => a + i.price, 0) / DB.items.length)}</b></div></div>
    <div class="pn"><h3>Next 14 days</h3><div class="tw"><div class="cal" style="min-width:900px"><div class="hd2">${esc(L.item || 'Item')}</div>${dd.map(d => `<div class="hd2">${new Date(d).toLocaleDateString('en-US', { weekday: 'short' })}<br>${new Date(d).getDate()}</div>`).join('')}
    ${rooms.map((r, ri) => `<div class="rm">${esc(r.name)}</div>${dd.map((d, di) => { const b = booked(r, d) || ((ri * 7 + di * 3) % 5 === 0 ? { name: pick(FN) } : null); return b ? `<div class="bk">${esc(b.name.split(' ')[0])}</div>` : '<div></div>'; }).join('')}`).join('')}</div></div></div>`; },
  schedule: () => { const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], hrs = ['07:00', '09:00', '12:00', '15:00', '18:00', '20:00'];
    return `<div class="pn"><h3>Weekly schedule <button class="ab2 xs" data-edit="new">+ Add ${esc(L.item || 'session')}</button></h3><div class="tw"><div class="tt" style="min-width:800px"><div class="h"></div>${days.map(d => `<div class="h">${d}</div>`).join('')}
    ${hrs.map((h, hi) => `<div class="h" style="text-align:right">${h}</div>${days.map((d, di) => { const show = (hi * 3 + di * 5) % 4 !== 0; const it = DB.items[(hi + di) % DB.items.length]; return show ? `<div class="s"><b>${esc(it.name)}</b><span style="color:var(--amu)">${esc(DB.staff[(hi + di) % Math.max(1, DB.staff.length)]?.name?.split(' ')[0] || '')} · ${4 + (hi * di) % 12}/16</span></div>` : '<div></div>'; }).join('')}`).join('')}</div></div></div>`; },
  tables: () => { const st = ['free', 'busy', 'res'];
    return `<div class="kpis"><div class="kpi"><span>Covers tonight</span><b>${86 + Math.floor(rnd() * 40)}</b></div><div class="kpi"><span>Tables seated</span><b data-seated></b></div><div class="kpi"><span>Avg. turn time</span><b>52m</b></div><div class="kpi"><span>Reservations</span><b>${DB.orders.filter(o => o.status === 'confirmed').length}</b></div></div>
    <div class="pn"><h3>Floor plan <span style="font-size:12px;color:var(--amu);font-weight:400">Click a table to change state · green free · filled seated · dashed reserved</span></h3><div class="tmap">${[...Array(18)].map((_, i) => { DB.tbl = DB.tbl || {}; const s = DB.tbl[i] || st[(i * 7) % 3]; return `<button class="${s}" data-tbl="${i}">T${i + 1}<small>${s === 'free' ? 'Available' : s === 'busy' ? 'Seated · ' + (2 + i % 5) : 'Reserved'}</small></button>`; }).join('')}</div></div>`; },
  messages: () => `<div class="pn">${filterBar(['open', 'replied'])}<div class="lst">${DB.messages.filter(m => (A.f === 'All' || m.status === A.f) && (!A.q || (m.name + m.subject + m.body).toLowerCase().includes(A.q.toLowerCase()))).map(m => `<div style="align-items:flex-start"><div class="gr"><b>${esc(m.subject)}</b><small>${esc(m.name)} · ${esc(m.email)} · ${fmtDT(m.date)}</small><p style="margin-top:6px;color:var(--afg)">${esc(m.body)}</p></div>${stBtn(m.status, m.id, 'm')}<button class="ab2 gh xs" data-reply="${m.id}">Reply</button></div>`).join('') || '<p class="emp">Inbox zero ✓</p>'}</div></div>`,
  analytics: () => { const byCat = {}; DB.orders.forEach(o => o.lines.forEach(l => { const i = DB.items.find(x => x.id === l.id); const c = i ? i.cat : 'Other'; byCat[c] = (byCat[c] || 0) + l.price * l.qty; }));
    return `<div class="kpis"><div class="kpi"><span>Visitors (30d)</span><b>${(12000 + Math.floor(rnd() * 9000)).toLocaleString()}</b><small>▲ 22%</small></div><div class="kpi"><span>Conversion</span><b>3.${Math.floor(rnd() * 9)}%</b><small>▲ 0.4pt</small></div><div class="kpi"><span>Bounce rate</span><b>3${Math.floor(rnd() * 9)}%</b><small>▼ better</small></div><div class="kpi"><span>Avg. session</span><b>2m 4${Math.floor(rnd() * 9)}s</b></div></div>
    <div class="pn"><h3>Revenue trend</h3>${lineChart(series(42))}</div><div class="ag3"><div class="pn"><h3>Revenue by category</h3>${barChart(Object.entries(byCat).map(([k, v]) => [k, v, money(v)]))}</div><div class="pn"><h3>Traffic sources</h3>${donut([['Organic', 44], ['Social', 26], ['Direct', 18], ['Ads', 12]])}</div><div class="pn"><h3>Devices</h3>${barChart([['Mobile', 64, '64%'], ['Desktop', 30, '30%'], ['Tablet', 6, '6%']])}</div></div>`; },
  content: () => `<div class="ag2"><div class="pn"><h3>Homepage & contact details <span style="font-size:12px;color:var(--amu);font-weight:400">Changes go live on the client site instantly</span></h3><form class="af" data-content>
    <label class="full">Hero headline<input name="title" value="${esc(DB.settings.title)}"></label><label class="full">Hero sub-text<textarea name="sub">${esc(DB.settings.sub)}</textarea></label><label class="full">Announcement bar (blank = hidden)<input name="announce" value="${esc(DB.settings.announce)}"></label>
    <label>Phone<input name="phone" value="${esc(DB.settings.phone)}"></label><label>Email<input name="email" value="${esc(DB.settings.email)}"></label><label>Address<input name="addr" value="${esc(DB.settings.addr)}"></label><label>Hours<input name="hours" value="${esc(DB.settings.hours)}"></label>
    <div class="full mf" style="justify-content:flex-start"><button class="ab2 ac">Publish changes</button><a class="ab2 gh" href="#/">Preview site</a></div></form></div>
    <div class="pn"><h3>Pages</h3><div class="lst">${NAV.map(([h, t]) => `<div><div class="gr"><b>${t}</b><small>/${h} · Published</small></div><span class="st s-active" style="cursor:default">live</span><a class="ab2 gh xs" href="#/${h}">Open</a></div>`).join('')}</div></div></div>`,
  staff: () => `<div class="pn"><h3>Team members <button class="ab2 xs" data-staff-new>+ Invite member</button></h3><div class="tw"><table class="tbl"><thead><tr><th>Name</th><th>Role</th><th>Email</th><th>Access</th><th>Status</th><th></th></tr></thead><tbody>${DB.staff.map((s, i) => `<tr><td><div class="th"><img src="${U(s.av, 80, 80)}" style="border-radius:50%" alt=""><b>${esc(s.name)}</b></div></td><td>${esc(s.role)}</td><td>${esc(s.email)}</td><td>${i ? 'Editor' : 'Owner'}</td><td>${stBtn(s.status, s.id, 's')}</td><td><button class="ab2 gh xs" data-sdel="${s.id}">Remove</button></td></tr>`).join('')}</tbody></table></div></div>`,
  settings: () => `<div class="ag2"><div class="pn"><h3>Brand & store settings</h3><form class="af" data-settings><label>Brand accent colour<input type="color" name="accent" value="${esc(DB.settings.accent)}"></label><label>Currency<select><option>${esc(cur)} (default)</option></select></label><label>Accepting ${esc(L.order.toLowerCase())}<select name="open"><option value="1">Yes</option><option value="0" ${DB.settings.open ? '' : 'selected'}>Paused</option></select></label><label>Time zone<select><option>Local (auto)</option></select></label><div class="full mf" style="justify-content:flex-start"><button class="ab2 ac">Save settings</button></div></form></div>
    <div class="pn"><h3>Demo data</h3><p style="color:var(--amu);margin-bottom:14px">All data lives in your browser so you can test freely: place ${esc(L.order.toLowerCase())} on the client site, then manage them here.</p><button class="ab2 rd" data-reset>Reset demo data</button><button class="ab2 gh" data-logout style="margin-left:8px">Sign out</button></div></div>`
};
function editItem(id) {
  const i = id === 'new' ? { name: '', price: 0, cat: DB.items[0]?.cat || '', desc: '', img: DB.items[0]?.img, tag: '', stock: 10 } : DB.items.find(x => x.id === id);
  const imgs = [...new Set(S.items.map(x => x.img))];
  modal(`<h3>${id === 'new' ? 'Add' : 'Edit'} ${esc(L.item || 'item')}</h3><form class="af" data-ef><label class="full">Name<input name="name" required value="${esc(i.name)}"></label><label>Price<input type="number" name="price" value="${i.price}"></label><label>Category<input name="cat" value="${esc(i.cat)}" list="cats"><datalist id="cats">${[...new Set(DB.items.map(x => x.cat))].map(c => `<option>${esc(c)}</option>`).join('')}</datalist></label><label>Badge<input name="tag" value="${esc(i.tag)}" placeholder="e.g. New"></label><label>Stock / capacity<input type="number" name="stock" value="${i.stock}"></label><label class="full">Description<textarea name="desc">${esc(i.desc)}</textarea></label>
  <label class="full">Image<div style="display:flex;gap:8px;flex-wrap:wrap">${imgs.map(m => `<label style="cursor:pointer"><input type="radio" name="img" value="${m}" ${m === i.img ? 'checked' : ''} style="display:none"><img src="${U(m, 100, 100)}" style="width:56px;height:56px;border-radius:8px;object-fit:cover;outline:${m === i.img ? '3px solid var(--ac)' : '0'}" onclick="this.closest('div').querySelectorAll('img').forEach(x=>x.style.outline='0');this.style.outline='3px solid var(--ac)'"></label>`).join('')}</div></label>
  <div class="full mf"><button type="button" class="ab2 gh" data-x>Cancel</button><button class="ab2 ac">Save</button></div></form>`, box => $('[data-ef]', box).onsubmit = e => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); d.price = +d.price; d.stock = +d.stock; if (id === 'new') DB.items.unshift({ id: 'i' + Date.now(), active: true, sold: 0, ...d }); else Object.assign(i, d); save(); closeModal(); toast('Saved — live on website'); renderAdmin(); });
}
function viewOrder(id) { const o = DB.orders.find(x => x.id === id); modal(`<h3>${esc(o.no)} · ${esc(o.name)}</h3><dl class="dl"><dt>Email</dt><dd>${esc(o.email)}</dd><dt>Date</dt><dd>${fmtDT(o.date)}</dd><dt>Items</dt><dd>${o.lines.map(l => esc(l.name) + ' × ' + l.qty + ' — ' + money(l.price * l.qty)).join('<br>')}</dd>${Object.entries(o.extra || {}).map(([k, v]) => `<dt>${esc((S.fields || []).find(f => f.k === k)?.l || k)}</dt><dd>${esc(v)}</dd>`).join('')}<dt>Notes</dt><dd>${esc(o.note || '—')}</dd><dt>Total</dt><dd><b>${money(o.total)}</b></dd><dt>Status</dt><dd><div class="fls">${STATUSES.map(s => `<button class="${o.status === s ? 'on' : ''}" data-setst="${s}">${s}</button>`).join('')}</div></dd></dl><div class="mf"><button class="ab2 gh" onclick="print()">Print</button><button class="ab2" data-x>Close</button></div>`, box => $$('[data-setst]', box).forEach(b => b.onclick = () => { o.status = b.dataset.setst; o.fresh = false; save(); closeModal(); renderAdmin(); toast('Status updated'); })); }
function modal(html, bind) { closeModal(); const m = document.createElement('div'); m.className = 'mdl'; m.innerHTML = `<div class="box">${html}</div>`; $('.adm').append(m); m.onclick = e => { if (e.target === m || e.target.closest('[data-x]')) closeModal(); }; bind && bind(m); }
const closeModal = () => $('.mdl')?.remove();
function csv(rows, name) { const s = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([s], { type: 'text/csv' })); a.download = name + '.csv'; a.click(); }
function bindAdmin(m) {
  const root = $('.adm');
  const q = $('[data-q]', root); if (q) { q.oninput = () => { A.q = q.value; const pos = q.selectionStart; renderAdmin(); const n = $('[data-q]'); n.focus(); n.setSelectionRange(pos, pos); }; }
  const gs = $('[data-gs]', root); if (gs) gs.onkeydown = e => { if (e.key === 'Enter') { A.q = gs.value; location.hash = '#/admin/orders'; } };
  root.onclick = e => {
    const t = e.target;
    const f = t.closest('[data-f]'); if (f) { A.f = f.dataset.f; return renderAdmin(); }
    const s = t.closest('th[data-s]'); if (s) { A.sort = [s.dataset.s, A.sort && A.sort[0] === s.dataset.s ? -A.sort[1] : 1]; return renderAdmin(); }
    const c = t.closest('[data-cyc]'); if (c) { const [k, id] = c.dataset.cyc.split(':'); if (k === 'o') { const o = DB.orders.find(x => x.id === id); o.status = STATUSES[(STATUSES.indexOf(o.status) + 1) % STATUSES.length]; o.fresh = false; } if (k === 'i') { const i = DB.items.find(x => x.id === id); i.active = !i.active; toast(i.active ? 'Now visible on website' : 'Hidden from website'); } if (k === 'm') { const x = DB.messages.find(y => y.id === id); x.status = x.status === 'open' ? 'replied' : 'open'; } if (k === 's') { const x = DB.staff.find(y => y.id === id); x.status = x.status === 'active' ? 'inactive' : 'active'; } save(); return renderAdmin(); }
    const ed = t.closest('[data-edit]'); if (ed) return editItem(ed.dataset.edit);
    const dl = t.closest('[data-del]'); if (dl) { if (confirm('Delete this ' + (L.item || 'item') + '? It will disappear from the website.')) { DB.items = DB.items.filter(x => x.id !== dl.dataset.del); save(); renderAdmin(); toast('Deleted'); } return; }
    const v = t.closest('[data-view]'); if (v) return viewOrder(v.dataset.view);
    const rs = t.closest('[data-restock]'); if (rs) { DB.items.find(x => x.id === rs.dataset.restock).stock += 25; save(); toast('Restocked +25'); return renderAdmin(); }
    const tb = t.closest('[data-tbl]'); if (tb) { DB.tbl = DB.tbl || {}; const o = ['free', 'busy', 'res']; const cur = tb.className.split(' ')[0]; DB.tbl[tb.dataset.tbl] = o[(o.indexOf(cur) + 1) % 3]; save(); return renderAdmin(); }
    const rp = t.closest('[data-reply]'); if (rp) { const msg = DB.messages.find(x => x.id === rp.dataset.reply); modal(`<h3>Reply to ${esc(msg.name)}</h3><form class="af" data-rf><label class="full">To<input value="${esc(msg.email)}" readonly></label><label class="full">Message<textarea name="r" style="height:140px">Hi ${esc(msg.name.split(' ')[0])},\n\nThanks for reaching out to ${esc(S.name)}! </textarea></label><div class="full mf"><button type="button" class="ab2 gh" data-x>Cancel</button><button class="ab2 ac">Send reply</button></div></form>`, b => $('[data-rf]', b).onsubmit = e2 => { e2.preventDefault(); msg.status = 'replied'; save(); closeModal(); toast('Reply sent'); renderAdmin(); }); return; }
    if (t.closest('[data-csv]')) { const k = t.closest('[data-csv]').dataset.csv; return k === 'c' ? csv([['Name', 'Email', 'Phone'], ...DB.customers.map(c => [c.name, c.email, c.phone])], S.slug + '-customers') : csv([['Ref', 'Name', 'Email', 'Date', 'Total', 'Status'], ...DB.orders.map(o => [o.no, o.name, o.email, new Date(o.date).toISOString(), o.total, o.status])], S.slug + '-orders'); }
    if (t.closest('[data-new-order]')) { modal(`<h3>New ${esc(L.order.toLowerCase().replace(/s$/, ''))}</h3><form class="af" data-nf><label>Name<input name="name" required></label><label>Email<input name="email" type="email" required></label><label class="full">${esc(L.item || 'Item')}<select name="item">${DB.items.map(i => `<option value="${i.id}">${esc(i.name)} — ${money(i.price)}</option>`).join('')}</select></label><label>Quantity<input type="number" name="qty" value="1" min="1"></label><div class="full mf"><button type="button" class="ab2 gh" data-x>Cancel</button><button class="ab2 ac">Create</button></div></form>`, b => $('[data-nf]', b).onsubmit = e2 => { e2.preventDefault(); const d = Object.fromEntries(new FormData(e2.target)); const i = DB.items.find(x => x.id === d.item); newOrder(d, [{ id: i.id, name: i.name, qty: +d.qty, price: i.price }], {}); closeModal(); toast('Created'); renderAdmin(); }); return; }
    if (t.closest('[data-staff-new]')) { modal(`<h3>Invite team member</h3><form class="af" data-sf><label>Name<input name="name" required></label><label>Role<input name="role" required></label><label class="full">Email<input name="email" type="email" required></label><div class="full mf"><button type="button" class="ab2 gh" data-x>Cancel</button><button class="ab2 ac">Send invite</button></div></form>`, b => $('[data-sf]', b).onsubmit = e2 => { e2.preventDefault(); const d = Object.fromEntries(new FormData(e2.target)); DB.staff.push({ id: 's' + Date.now(), ...d, av: AV[DB.staff.length % AV.length], status: 'active' }); save(); closeModal(); toast('Invite sent'); renderAdmin(); }); return; }
    const sd = t.closest('[data-sdel]'); if (sd) { DB.staff = DB.staff.filter(x => x.id !== sd.dataset.sdel); save(); return renderAdmin(); }
    if (t.closest('[data-dark]')) { A.dark = !A.dark; return renderAdmin(); }
    if (t.closest('[data-mb]')) { root.classList.toggle('open'); return; }
    if (t.closest('[data-reset]')) { if (confirm('Reset all demo data for this site?')) { localStorage.removeItem(KEY); DB = seedDB(); save(); applyAccent(); toast('Demo data reset'); renderAdmin(); } return; }
    if (t.closest('[data-logout]')) { sessionStorage.removeItem(KEY + ':auth'); return renderAdmin(); }
  };
  const cf = $('[data-content]', root); if (cf) cf.onsubmit = e => { e.preventDefault(); Object.assign(DB.settings, Object.fromEntries(new FormData(cf))); save(); toast('Published — live on website'); };
  const sf = $('[data-settings]', root); if (sf) { sf.accent.oninput = () => { DB.settings.accent = sf.accent.value; applyAccent(); }; sf.onsubmit = e => { e.preventDefault(); DB.settings.accent = sf.accent.value; DB.settings.open = sf.open.value === '1'; save(); applyAccent(); toast('Settings saved'); }; }
  const sd = $('[data-seated]', root); if (sd) sd.textContent = Object.values(DB.tbl || {}).filter(x => x === 'busy').length || 6;
}

/* ---------- router ---------- */
let prevMode = null;
function render(first) {
  const r = route(), admin = r[0] === 'admin';
  $$('.tbbar [data-v]').forEach(a => a.classList.toggle('on', a.dataset.v === (admin ? 'admin' : 'client')));
  if (admin) { A.q = A.q || ''; renderAdmin(); }
  else renderClient(first);
  prevMode = admin;
}
let lastRoute = location.hash, lastAdminMod = '';
addEventListener('hashchange', () => {
  const r = route(), admin = r[0] === 'admin';
  if (admin) { if (r[1] !== lastAdminMod) { A.f = 'All'; A.q = ''; A.sort = null; lastAdminMod = r[1]; } return render(); }
  if (prevMode === false && !reduce) {
    const w = $('.wipe'); w.className = 'wipe in';
    setTimeout(() => { render(); window.scrollTo(0, 0); w.className = 'wipe out'; setTimeout(() => { if (w.className === 'wipe out') w.className = 'wipe'; }, 900); }, 560);
  } else { render(); window.scrollTo(0, 0); }
});
if (K.cursor && fine && !reduce) K.cursor.j(T);
/* intro, once per visit */
if (K.pre && !reduce && !sessionStorage.getItem(KEY + ':pre') && route()[0] !== 'admin') {
  sessionStorage.setItem(KEY + ':pre', '1'); const p = document.createElement('div'); p.className = 'pre ' + K.pre.id; p.innerHTML = K.pre.h(T); BD.append(p);
  const n = $('[data-n]', p), t0 = performance.now(), D = K.pre.ms || 1100, tick = t => { const k = Math.min(1, (t - t0) / D); if (n) n.textContent = Math.round(k * 100); p.style.setProperty('--k', k); if (k < 1) requestAnimationFrame(tick); else { p.classList.add('out'); setTimeout(() => p.remove(), 900); } }; requestAnimationFrame(tick); setTimeout(() => p.remove(), D + 2500);
}
render(true);
})();

/* Preload all images after first load (smooth scrolling; iOS skips lazy images inside transforms). */
(() => { let ready = false; const eager = r => r.querySelectorAll && r.querySelectorAll('img[loading="lazy"]').forEach(i => { i.loading = 'eager'; });
  const start = () => { ready = true; eager(document); new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType !== 1) return; if (n.tagName === 'IMG' && n.loading === 'lazy') n.loading = 'eager'; else eager(n); }))).observe(document.body, { childList: true, subtree: true }); };
  const later = () => ('requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 1500 }) : setTimeout(start, 600));
  if (document.readyState === 'complete') later(); else addEventListener('load', later, { once: true }); })();
