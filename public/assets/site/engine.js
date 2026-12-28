/* Telebuck sample-site engine: client site + admin console sharing one local data store */
(() => {
'use strict';
const S = window.SITE;
/* local currency (shared with main site: localStorage tb-cur, else timezone/language) */
const LC = (() => { const T = { USD: ['$', 1, 'en-US'], INR: ['₹', 30, 'en-IN'], GBP: ['£', .8, 'en-GB'], EUR: ['€', .92, 'de-DE'], AED: ['AED ', 3.67, 'en-US'], AUD: ['A$', 1.5, 'en-AU'], CAD: ['C$', 1.36, 'en-CA'], SGD: ['S$', 1.35, 'en-SG'] };
  let k = ''; try { k = localStorage.getItem('tb-cur') || ''; } catch (e) {}
  if (!T[k]) { let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {} const lg = (navigator.language || '').toUpperCase();
    k = /Kolkata|Calcutta/.test(tz) || lg.endsWith('-IN') ? 'INR' : /London|Belfast|Guernsey|Jersey|Isle_of_Man/.test(tz) || lg.endsWith('-GB') ? 'GBP' : /Dubai|Muscat/.test(tz) || lg.endsWith('-AE') ? 'AED' : /^Australia\//.test(tz) ? 'AUD' : /Singapore/.test(tz) ? 'SGD' : /Toronto|Vancouver|Edmonton|Winnipeg|Halifax|Regina|St_Johns|Montreal/.test(tz) ? 'CAD' : /^Europe\//.test(tz) ? 'EUR' : 'USD'; }
  const [sym, rate, loc] = T[k];
  const cv = v => { if (k === 'USD' || !v) return v; const x = v * rate, st = x >= 100000 ? 1000 : x >= 10000 ? 100 : x >= 1000 ? 50 : x >= 100 ? (k === 'INR' ? 10 : 5) : 1; return Math.round(x / st) * st; };
  return { k, sym, loc, cv };
})();
const KEY = 'tb:' + S.slug + ':v2' + (LC.k === 'USD' ? '' : ':' + LC.k);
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
    const c = pick(customers), it = pick(items), q = 1 + Math.floor(rnd() * 3), t = now - Math.floor(rnd() * 42 * day) - Math.floor(rnd() * day);
    const age = (now - t) / day;
    const st = age < 2 ? STATUSES[0] : rnd() > .9 ? STATUSES[STATUSES.length - 1] : age < 6 ? STATUSES[1] : STATUSES[2] || STATUSES[1];
    const extra = {}; (S.fields || []).forEach(f => { if (f.t === 'date') extra[f.k] = new Date(t + Math.floor(rnd() * 20) * day).toISOString().slice(0, 10); else if (f.opts) extra[f.k] = pick(f.opts); else if (f.t === 'number') extra[f.k] = 1 + Math.floor(rnd() * 4); });
    orders.push({ id: 'o' + i, no: (S.prefix || '#') + (1040 + i), cid: c.id, name: c.name, email: c.email, lines: [{ id: it.id, name: it.name, qty: q, price: it.price }], total: it.price * q, date: t, status: st, extra, note: '' });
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
document.body.dataset.arch = S.arch; document.body.dataset.motion = reduce ? 'none' : S.motion;
if (S.flags.grain) document.body.classList.add('grain');
document.body.insertAdjacentHTML('afterbegin', `
<div class="prog"></div><div class="wipe"></div><div class="toast"></div>
<div class="lb"><button aria-label="Close">×</button><img alt=""></div>
<div class="drw"><div class="bk"></div><div class="dp"></div></div>
<div class="tbbar"><a class="lg" href="/work/" title="Back to Telebuck work"><img src="/assets/brand/mark.svg" alt="" width="16" height="16"><span class="nm">Telebuck</span></a><span class="sep"></span><a href="#/" data-v="client">Client site</a><a href="#/admin" data-v="admin">Admin panel</a></div>
<div id="site"></div><div id="adm"></div>`);
if (S.flags.cursor && matchMedia('(hover:hover)').matches && !reduce) {
  const c = document.createElement('div'); c.className = 'cur'; document.body.append(c);
  let x = 0, y = 0, cx = 0, cy = 0;
  addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; }, { passive: true });
  (function loop() { cx += (x - cx) * .2; cy += (y - cy) * .2; c.style.transform = `translate3d(${cx}px,${cy}px,0)`; requestAnimationFrame(loop); })();
  document.addEventListener('pointerover', e => c.classList.toggle('big', !!e.target.closest('a,button,.it,.img')));
}

/* ---------- header / footer ---------- */
const NAV = [['', 'Home'], [L.catSlug, L.cat], ['about', 'About'], ['gallery', 'Gallery'], ['contact', 'Contact']];
if (S.plans) NAV.splice(2, 0, ['pricing', 'Pricing']);
function header() {
  const r = route()[0] || '';
  return `${DB.settings.announce ? `<div class="ann">${esc(DB.settings.announce)}</div>` : ''}
  <header class="hd"><div class="wrap">
    <a class="brand" href="#/"><i>${esc(S.short)}</i>${esc(S.name)}</a>
    <nav class="nav">${NAV.map(([h, t]) => `<a href="#/${h}" class="${r === h ? 'act' : ''}">${t}</a>`).join('')}</nav>
    <div class="hdr">${S.mode === 'shop' ? `<button class="icb" data-cart aria-label="Cart">${ic('bag')}<b>${DB.cart.reduce((a, c) => a + c.qty, 0)}</b></button>` : ''}
      <a class="btn sm" href="${CTA}">${esc(L.cta)}</a>
      <button class="icb burger" aria-label="Menu">${ic('menu')}</button></div>
  </div></header>`;
}
function footer() {
  return `<footer class="ft"><div class="wrap">
  <div class="big" ${R()}>${esc(S.name)}</div>
  <div class="ftg"><div><p class="mu" style="max-width:36ch">${esc(S.about.short || S.hero.sub)}</p><a class="btn sm" style="margin-top:22px" href="${CTA}">${esc(L.cta)} ${ic('arrow')}</a></div>
  <div><h5>Explore</h5>${NAV.map(([h, t]) => `<a href="#/${h}">${t}</a>`).join('')}</div>
  <div><h5>Visit</h5><a>${esc(DB.settings.addr)}</a><a>${esc(DB.settings.hours)}</a></div>
  <div><h5>Contact</h5><a href="tel:${esc(DB.settings.phone)}">${esc(DB.settings.phone)}</a><a href="mailto:${esc(DB.settings.email)}">${esc(DB.settings.email)}</a><a>Instagram</a><a>LinkedIn</a></div></div>
  <div class="ftb"><span>© ${new Date().getFullYear()} ${esc(S.name)}. All rights reserved.</span><span>Designed & built by <a href="/" style="text-decoration:underline">Telebuck</a></span></div></div></footer>`;
}

/* ---------- heroes ---------- */
const H = S.hero, HI = S.img.hero;
function heroTitle(t, d = .1) { const s = DB.settings.title || t; return split(s, d); }
const HEROES = {
  editorial: () => `<section class="hero"><div class="wrap h-ed">
    <div class="bgi">${img(HI[0], 1600, 'gray')}</div>
    <div class="sub" ${R()}># ${esc(H.kicker)}</div>
    <h1 class="vis">${heroTitle(H.title)}</h1>
    <div class="cols"><div ${R(.3)}><p class="mu" style="font-size:12px;margin-bottom:8px">Explore</p><ul>${NAV.slice(1).map(([h, t]) => `<li><a href="#/${h}">${t}</a></li>`).join('')}</ul></div>
    <div ${R(.4)}><p class="mu" style="font-size:12px;margin-bottom:8px">Featured</p><ul>${items().slice(0, 4).map(i => `<li><a href="#/item/${i.id}">${esc(i.name)}</a></li>`).join('')}</ul></div>
    <p ${R(.5)}>${esc(DB.settings.sub)}</p></div></div></section>`,
  split: () => `<section class="hero"><div class="wrap h-sp">
    <div class="circ" style="width:22vw;height:22vw;max-width:300px;max-height:300px;left:24%;top:18%"></div>
    <div class="circ" style="width:110px;height:110px;left:6%;bottom:8%"></div>
    <div class="txt"><div class="kick" ${R()}>${esc(H.kicker)}</div><h1 class="vis" style="margin-top:20px">${heroTitle(H.title)}</h1><p ${R(.3)}>${esc(DB.settings.sub)}</p><div ${R(.4)} style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn" href="${CTA}">${esc(L.cta)} ${ic('arrow')}</a><a class="btn gh" href="#/${L.catSlug}">View ${esc(L.cat.toLowerCase())}</a></div></div>
    <div class="pic" ${R(.2)}><div class="circ" style="width:62%;aspect-ratio:1;height:auto;left:8%;top:22%;mix-blend-mode:normal;background:var(--bg);opacity:.95"></div>${img(HI[0], 900)}<div class="circ" style="width:90px;height:90px;right:6%;top:8%;background:var(--bg);mix-blend-mode:normal"></div></div>
    <div class="soc"><span>Instagram</span><span>Facebook</span><span>LinkedIn</span></div></div></section>`,
  glass: () => { const b = [42, 66, 38, 80, 58, 92, 70, 50, 86, 64]; return `<section class="hero"><div class="glow"></div><div class="glow b"></div><div class="wrap h-gl">
    <div class="txt"><span class="pill" ${R()}><i></i>${esc(H.kicker)}</span><h1 class="vis">${heroTitle(H.title)}</h1><p ${R(.3)}>${esc(DB.settings.sub)}</p>
    <div ${R(.4)} style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn" href="${CTA}">${esc(L.cta)} ${ic('arrow')}</a><a class="btn gh" href="#/${L.catSlug}">Explore ${esc(L.cat.toLowerCase())}</a></div>
    <div class="trust" ${R(.5)}>${(S.trust || []).map(t => `<span>${esc(t)}</span>`).join('')}</div></div>
    <div class="side" ${R(.2)}><div class="gcard" data-tilt><div class="row"><span class="mu" style="font-size:14px">${esc(S.glass?.label || L.order + ' this week')}</span><span class="mu">•••</span></div>
      <div class="bars">${b.map((h, i) => `<i style="height:${h}%;animation-delay:${.4 + i * .06}s" class="${i === 5 ? 'hl' : ''}"></i>`).join('')}</div>
      <div class="row"><div><span class="mu" style="font-size:13px">Total</span><br><b>${esc(S.glass?.value || '8.32%')}</b></div><span class="up">${esc(S.glass?.delta || '+17%')} growth</span></div></div>
      ${img(HI[0], 900)}</div></div></section>`; },
  grid: () => `<section class="hero"><div class="wrap h-gr">
    <div><div class="blk"><span>Menu</span><span>☰</span></div><div class="cell" ${R()}><h1 style="font-size:clamp(22px,2vw,30px);text-align:right">${esc(H.kicker)}</h1><p class="mu" style="margin-top:28px;font-size:14px">${esc(DB.settings.sub)}</p></div>
      <div class="cell" ${R(.1)} style="display:flex;align-items:center;gap:20px"><b class="fd" style="font-size:46px;letter-spacing:-.04em">${esc(S.stats[0][0])}</b><span class="mu" style="font-size:13px">${esc(S.stats[0][1])}</span></div>
      <div class="cell"><span style="font-size:26px;align-self:flex-end">+</span><h1 class="vis" style="margin-top:auto">${heroTitle(H.title)}</h1></div></div>
    <div class="mid"><div class="logo">${esc(S.name)}</div><div class="num">${esc(S.mark || S.short)}</div>${img(HI[0], 1000)}<a class="vd" href="#/${L.catSlug}">View details</a></div>
    <div class="rp"><div class="cell" style="display:flex;justify-content:space-between;font-size:13px;letter-spacing:.06em;text-transform:uppercase">${NAV.slice(1, 4).map(([h, t]) => `<a href="#/${h}">${t}</a>`).join('')}</div>
      <div class="cell"><div class="ar"><span>←</span><span>→</span></div>${img(HI[1] || HI[0], 600, '', 'style="aspect-ratio:1;border-radius:50%;width:70%;margin:10px auto"')}<p style="text-align:center;font-size:14px">Explore ${esc(L.cat.toLowerCase())}</p></div>
      <div class="cell"><span style="font-size:22px;letter-spacing:4px">✦✦✦</span><h2 class="h3" style="margin-top:20px">${esc(S.features[0][0])}</h2><p class="mu" style="font-size:13.5px;margin-top:auto;padding-top:30px">${esc(S.features[0][1])}</p></div></div>
  </div></section>`,
  luxe: () => `<section class="hero"><div class="wrap h-lx">
    <div class="kick" ${R()}>${esc(H.kicker)}</div><h1 class="vis">${heroTitle(H.title)}</h1><p class="lead" style="margin:auto" ${R(.3)}>${esc(DB.settings.sub)}</p>
    <div style="margin-top:34px;display:flex;gap:12px;justify-content:center" ${R(.4)}><a class="btn" href="${CTA}">${esc(L.cta)}</a><a class="btn gh" href="#/${L.catSlug}">Discover</a></div>
    ${img(HI[0], 1100, 'arch', R(.2))}
    ${img(HI[1] || HI[0], 500, 'side l', 'data-speed=".15"')}${img(HI[2] || HI[0], 500, 'side r', 'data-speed="-.12"')}
  </div></section>`,
  brutal: () => { const w = (DB.settings.title || H.title).replace(/<[^>]+>/g, '').split(' '); return `<section class="hero"><div class="wrap h-br">
    <div class="stk">${esc(H.badge || 'Since 2012 ★ Best in town ★')}</div>
    <h1 class="vis">${w.map((x, i) => `<span class="sp"><i style="--i:${i}" class="${i % 2 ? 'o' : ''}">${esc(x)}</i></span>`).join(' ')}</h1>
    <div class="row"><div ${R(.2)}>${img(HI[0], 1200, '', 'style="height:100%;min-height:380px;border:3px solid var(--fg);border-radius:var(--r);box-shadow:10px 10px 0 var(--fg)"')}</div>
    <div class="box" ${R(.3)}><span class="kick" style="color:inherit">${esc(H.kicker)}</span><p>${esc(DB.settings.sub)}</p><a class="btn" style="background:var(--fg);color:var(--bg);align-self:flex-start" href="${CTA}">${esc(L.cta)} ${ic('arrow')}</a></div></div></div>
    <div class="mq band"><div>${mqWords(2)}</div></div></section>`; },
  soft: () => `<section class="hero"><div class="blob a"></div><div class="blob b"></div><div class="wrap h-so">
    <div class="txt"><span class="tag" ${R()}>${esc(H.kicker)}</span><h1 class="vis" style="margin-top:22px">${heroTitle(H.title)}</h1><p ${R(.3)}>${esc(DB.settings.sub)}</p>
    <div ${R(.4)} style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn" href="${CTA}">${esc(L.cta)} ${ic('arrow')}</a><a class="btn gh" href="#/${L.catSlug}">See ${esc(L.cat.toLowerCase())}</a></div></div>
    <div class="pic" ${R(.2)}>${img(HI[0], 1000)}<div class="bdg a"><span style="font-size:26px">★</span><div><b>4.9</b>2k+ reviews</div></div><div class="bdg b"><span style="font-size:26px">✦</span><div><b>${esc(S.stats[0][0])}</b>${esc(S.stats[0][1])}</div></div></div></div></section>`,
  cinema: () => `<section class="hero h-ci"><div class="sl">${HI.slice(0, 3).map((h, i) => img(h, 1800, i ? '' : 'on')).join('')}</div>
    <div class="wrap"><div><div class="kick" style="color:#fff" ${R()}>${esc(H.kicker)}</div><h1 class="vis" style="margin-top:18px">${heroTitle(H.title)}</h1><p ${R(.3)}>${esc(DB.settings.sub)}</p>
    <div ${R(.4)} style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn" href="${CTA}">${esc(L.cta)} ${ic('arrow')}</a><a class="btn gh" href="#/${L.catSlug}">Explore</a></div></div>
    <div class="ctr"><span class="n">01</span><i></i><span>0${Math.min(3, HI.length)}</span></div></div></section>`
};
function mqWords(n = 2) { const w = S.marquee || [S.name, L.cat, 'Since 2012']; let s = ''; for (let i = 0; i < n * 2; i++) s += w.map(x => `<span>${esc(x)}</span>`).join(''); return s; }

/* ---------- sections ---------- */
const itemCard = (i, k = 0) => `<article class="it hov ${i.stock <= 0 && S.mode === 'shop' ? 'out' : ''}" data-go="item/${i.id}" ${R((k % 4) * .08)}>
  <div class="img" style="aspect-ratio:${S.itemRatio || '4/5'};border-radius:var(--r)">${i.tag ? `<span class="tag tg">${esc(i.tag)}</span>` : ''}<img src="${U(i.img, 700)}" alt="${esc(i.name)}" loading="lazy" decoding="async" data-l onload="this.removeAttribute('data-l')" onerror="if(!this.dataset.rt){this.dataset.rt=1;this.src=this.src+(this.src.includes('?')?'&amp;':'?')+'rt=1'}else this.removeAttribute('data-l')">
  <button class="btn sm qa" data-add="${i.id}">${S.mode === 'shop' ? 'Add to bag' : esc(L.short || 'Book')}</button></div>
  <div class="bd"><div><h4>${esc(i.name)}</h4><small>${esc(i.cat)}${S.mode === 'shop' && i.stock <= 0 ? ' · Sold out' : ''}</small></div><span class="pr">${i.price ? money(i.price) + (L.per || '') : esc(L.free || 'Enquire')}</span></div></article>`;
const secFeatures = () => `<section class="sec"><div class="wrap"><div class="shead"><div><div class="kick" ${R()}>Why ${esc(S.name)}</div><h2 class="h2" ${R(.1)}>${esc(S.featTitle || 'Built around the details that matter')}</h2></div><p class="lead" ${R(.2)}>${esc(S.about.short || '')}</p></div>
  <div class="g4">${S.features.map((f, i) => `<div class="feat" ${R(i * .08)}><span class="n">0${i + 1}</span><h3 class="h3">${esc(f[0])}</h3><p>${esc(f[1])}</p></div>`).join('')}</div></div></section>`;
const secStats = () => `<section class="sec tight"><div class="wrap"><div class="stats">${S.stats.map((s, i) => `<div ${R(i * .08)}><b data-count="${esc(s[0])}">${esc(s[0])}</b><span>${esc(s[1])}</span></div>`).join('')}</div></div></section>`;
const secFeatured = () => `<section class="sec"><div class="wrap"><div class="shead"><div><div class="kick" ${R()}>${esc(L.featKick || 'Featured')}</div><h2 class="h2" ${R(.1)}>${esc(L.featTitle || 'Our signature ' + L.cat.toLowerCase())}</h2></div><a class="btn gh" href="#/${L.catSlug}" ${R(.2)}>View all ${ic('arrow')}</a></div>
  <div class="items">${items().slice(0, S.featN || 4).map(itemCard).join('')}</div></div></section>`;
const secAbout = (big) => `<section class="sec"><div class="wrap g2"><div ${R()} data-speed=".06">${img(S.img.about, 1000, '', 'style="aspect-ratio:4/5;border-radius:var(--r)"')}</div>
  <div><div class="kick" ${R()}>About us</div><h2 class="h2" style="margin:16px 0 24px" ${R(.1)}>${esc(S.about.title)}</h2><p class="lead" ${R(.2)}>${esc(S.about.text)}</p>${big ? `<p class="mu" style="margin-top:18px" ${R(.25)}>${esc(S.about.text2 || '')}</p>` : ''}
  <a class="btn" style="margin-top:34px" href="#/${big ? 'book' : 'about'}" ${R(.3)}>${big ? esc(L.cta) : 'Our story'} ${ic('arrow')}</a></div></div></section>`;
const secMarquee = (rev) => S.flags.mq !== false ? `<div class="mq ${rev ? 'rev' : ''}"><div>${mqWords(2)}</div></div>` : '';
const secGalleryH = () => `<section class="hscroll" data-hs><div class="hst"><div class="tr">${S.img.gal.map(g => img(g, 900)).join('')}</div></div></section>`;
const secGallery = () => `<section class="sec"><div class="wrap"><div class="gal">${S.img.gal.concat(S.img.hero).map((g, i) => `<div ${R((i % 3) * .08)}>${img(g, 800, '', `data-zoom="${g}" style="aspect-ratio:${['4/5', '1', '3/4', '4/3'][i % 4]};border-radius:var(--r);margin-bottom:18px"`)}</div>`).join('')}</div></div></section>`;
const secTests = () => `<section class="sec"><div class="wrap"><div class="shead"><div><div class="kick" ${R()}>Testimonials</div><h2 class="h2" ${R(.1)}>Loved by people who know</h2></div><div class="stars" ${R(.2)} style="font-size:20px">★★★★★ <span class="mu" style="font-size:14px;letter-spacing:0">4.9 / 5 average</span></div></div>
  <div class="tst">${S.tests.map((t, i) => `<blockquote ${R(i * .1)}><div><div class="stars">★★★★★</div><p style="margin-top:14px">“${esc(t[0])}”</p></div><footer><img src="${U(t[3] || AV[i], 120, 120)}" alt="" loading="lazy"><div><b>${esc(t[1])}</b><br><span class="mu">${esc(t[2])}</span></div></footer></blockquote>`).join('')}</div></div></section>`;
const secFaq = () => S.faq ? `<section class="sec"><div class="wrap g2" style="align-items:start"><div><div class="kick" ${R()}>FAQ</div><h2 class="h2" style="margin-top:16px" ${R(.1)}>Questions, answered</h2></div><div class="faq">${S.faq.map((f, i) => `<details ${R(i * .06)} ${i ? '' : 'open'}><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join('')}</div></div></section>` : '';
const secPlans = () => S.plans ? `<section class="sec"><div class="wrap"><div class="shead"><div><div class="kick" ${R()}>Pricing</div><h2 class="h2" ${R(.1)}>${esc(S.plansTitle || 'Simple, honest pricing')}</h2></div></div>
  <div class="plans">${S.plans.map((p, i) => `<div class="plan ${p[4] ? 'hot' : ''}" ${R(i * .1)}><span class="kick" style="color:inherit;opacity:.7">${esc(p[0])}</span><div class="pp">${money(p[1])}<small>${esc(p[2])}</small></div><ul>${p[3].map(x => `<li>${esc(x)}</li>`).join('')}</ul><a class="btn ${p[4] ? '' : 'gh'}" href="${CTA}" data-plan="${esc(p[0])}">Choose ${esc(p[0])}</a></div>`).join('')}</div></div></section>` : '';
const secCta = () => `<section class="sec tight"><div class="wrap"><div class="cta" ${R()}><div class="orb"></div><div style="position:relative"><div class="kick" style="color:inherit;opacity:.6">${esc(S.ctaKick || 'Ready when you are')}</div><h2 class="h2" style="margin:18px 0 34px">${esc(S.ctaTitle || 'Let’s make it happen')}</h2><a class="btn" href="${CTA}" data-mag>${esc(L.cta)} ${ic('arrow')}</a></div></div></div></section>`;
const secTeam = () => DB.staff.length ? `<section class="sec"><div class="wrap"><div class="shead"><div><div class="kick" ${R()}>Team</div><h2 class="h2" ${R(.1)}>The people behind it</h2></div></div><div class="g4">${DB.staff.slice(0, 4).map((s, i) => `<div ${R(i * .08)}>${img(s.av, 600, 'gray', 'style="aspect-ratio:3/4;border-radius:var(--r)"')}<h4 class="h3" style="font-size:20px;margin-top:14px">${esc(s.name)}</h4><span class="mu" style="font-size:14px">${esc(s.role)}</span></div>`).join('')}</div></div></section>` : '';
const pageHead = (t, k) => `<section class="phd"><div class="wrap"><div class="crumbs" ${R()}><a href="#/">Home</a> / ${esc(t)}</div><h1 class="vis">${split(t)}</h1>${k ? `<p class="lead" style="margin-top:22px" ${R(.2)}>${esc(k)}</p>` : ''}</div></section>`;

/* ---------- pages ---------- */
const ORDERS = { home: S.order || ['hero', 'mq', 'about', 'featured', 'stats', 'features', 'gal', 'plans', 'tests', 'faq', 'cta'] };
const SEC = { hero: () => HEROES[S.arch](), mq: () => secMarquee(), about: () => secAbout(), featured: secFeatured, stats: secStats, features: secFeatures, gal: () => S.flags.hs ? secGalleryH() : secGallery(), plans: secPlans, tests: secTests, faq: secFaq, cta: secCta, team: secTeam };
let catFilter = 'All', catQ = '';
const PAGES = {
  '': () => ORDERS.home.map(k => SEC[k] ? SEC[k]() : '').join(''),
  about: () => pageHead('About', S.about.short) + secAbout(true) + secStats() + secFeatures() + secTeam() + secCta(),
  gallery: () => pageHead('Gallery', 'A look inside ' + S.name + '.') + secGallery() + secCta(),
  pricing: () => pageHead('Pricing') + secPlans() + secFaq() + secCta(),
  contact: () => pageHead('Contact', 'We usually reply within a few hours.') + `<section class="sec"><div class="wrap g2" style="align-items:start">
    <div><div class="map" ${R()}><i></i></div><div class="g2" style="margin-top:30px;gap:24px;align-items:start">${[['Address', DB.settings.addr], ['Hours', DB.settings.hours], ['Phone', DB.settings.phone], ['Email', DB.settings.email]].map(([a, b], i) => `<div ${R(i * .06)}><div class="kick">${a}</div><p style="margin-top:8px;font-size:17px">${esc(b)}</p></div>`).join('')}</div></div>
    <form class="form" data-form="contact" ${R(.1)}><label class="fl">Name<input name="name" required placeholder="Your full name"></label><label class="fl">Email<input name="email" type="email" required placeholder="you@email.com"></label><label class="fl full">Subject<input name="subject" required placeholder="How can we help?"></label><label class="fl full">Message<textarea name="body" required placeholder="Tell us a little more…"></textarea></label><button class="btn full" style="justify-self:start">Send message ${ic('arrow')}</button></form></div></section>`,
  [L.catSlug]: () => { const cats = ['All', ...new Set(items().map(i => i.cat))]; const list = items().filter(i => (catFilter === 'All' || i.cat === catFilter) && (!catQ || (i.name + i.desc).toLowerCase().includes(catQ.toLowerCase())));
    return pageHead(L.cat, S.catIntro) + `<section class="sec" style="padding-top:40px"><div class="wrap"><div style="display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:36px"><div style="display:flex;gap:8px;flex-wrap:wrap">${cats.map(c => `<button class="chip ${c === catFilter ? 'on' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div><label class="fl" style="min-width:240px"><input data-q placeholder="Search ${esc(L.cat.toLowerCase())}…" value="${esc(catQ)}" style="height:42px"></label></div>
    <div class="items" data-list>${list.map(itemCard).join('') || '<p class="mu">Nothing matches your search.</p>'}</div></div></section>` + secCta(); },
  item: (id) => { const i = DB.items.find(x => x.id === id); if (!i) return PAGES['404']();
    return `<div class="wrap det"><div>${img(i.img, 1200, '', 'style="aspect-ratio:1;border-radius:var(--r)"')}</div><div><div class="crumbs"><a href="#/">Home</a> / <a href="#/${L.catSlug}">${esc(L.cat)}</a> / ${esc(i.name)}</div>${i.tag ? `<span class="tag" style="margin-top:20px">${esc(i.tag)}</span>` : ''}
    <h1>${esc(i.name)}</h1><p class="lead">${esc(i.desc)}</p><div class="pr">${i.price ? money(i.price) + (L.per || '') : esc(L.free || 'On request')}</div>
    <div style="display:flex;gap:12px;flex-wrap:wrap">${S.mode === 'shop' ? `<div class="qty"><button data-qd>−</button><span data-qv>1</span><button data-qi>+</button></div><button class="btn" data-add="${i.id}" data-withqty ${i.stock <= 0 ? 'disabled style="opacity:.5"' : ''}>${i.stock <= 0 ? 'Sold out' : 'Add to bag'} ${ic('bag')}</button>` : `<a class="btn" href="#/book/${i.id}">${esc(L.cta)} ${ic('arrow')}</a>`}<a class="btn gh" href="#/contact">Ask a question</a></div>
    <div class="spec"><div><span class="mu">Category</span><span>${esc(i.cat)}</span></div>${S.mode === 'shop' ? `<div><span class="mu">Availability</span><span>${i.stock > 0 ? i.stock + ' in stock' : 'Sold out'}</span></div>` : ''}${(S.spec || []).map(s => `<div><span class="mu">${esc(s[0])}</span><span>${esc(s[1])}</span></div>`).join('')}</div></div></div>
    <section class="sec" style="padding-top:0"><div class="wrap"><h2 class="h3" style="margin-bottom:28px">You may also like</h2><div class="items">${items().filter(x => x.id !== id).slice(0, 4).map(itemCard).join('')}</div></div></section>`; },
  book: (pre) => { const sel = DB.items.find(x => x.id === pre);
    return pageHead(L.cta, S.bookIntro || 'Fill in the details and our team will confirm shortly.') + `<section class="sec" style="padding-top:50px"><div class="wrap g2" style="align-items:start">
    <form class="form" data-form="book" ${R()}><label class="fl full">${esc(L.item ? L.item[0].toUpperCase() + L.item.slice(1) : L.cat)}<select name="item">${items().map(i => `<option value="${i.id}" ${sel && sel.id === i.id ? 'selected' : ''}>${esc(i.name)}${i.price ? ' — ' + money(i.price) + (L.per || '') : ''}</option>`).join('')}</select></label>
    <label class="fl">Full name<input name="name" required placeholder="Jane Doe"></label><label class="fl">Email<input type="email" name="email" required placeholder="jane@email.com"></label>
    ${(S.fields || []).map(f => `<label class="fl ${f.full ? 'full' : ''}">${esc(f.l)}${f.opts ? `<select name="${f.k}">${f.opts.map(o => `<option>${esc(o)}</option>`).join('')}</select>` : `<input name="${f.k}" type="${f.t || 'text'}" ${f.t === 'number' ? 'min="1" value="1"' : ''} ${f.t === 'date' ? `min="${new Date().toISOString().slice(0, 10)}" required` : ''} placeholder="${esc(f.ph || '')}">`}</label>`).join('')}
    <label class="fl full">Notes<textarea name="note" placeholder="Anything we should know?"></textarea></label><button class="btn full" style="justify-self:start">${esc(L.submit || 'Confirm request')} ${ic('arrow')}</button></form>
    <div ${R(.15)}>${img(S.img.about, 900, '', 'style="aspect-ratio:4/5;border-radius:var(--r)"')}<div class="spec">${[['Phone', DB.settings.phone], ['Email', DB.settings.email], ['Hours', DB.settings.hours]].map(([a, b]) => `<div><span class="mu">${a}</span><span>${esc(b)}</span></div>`).join('')}</div></div></div></section>`; },
  checkout: () => { if (!DB.cart.length) return pageHead('Checkout') + `<section class="sec"><div class="wrap"><p class="lead">Your bag is empty.</p><a class="btn" style="margin-top:20px" href="#/${L.catSlug}">Browse ${esc(L.cat.toLowerCase())}</a></div></section>`;
    const tot = cartTotal(); return pageHead('Checkout') + `<section class="sec" style="padding-top:50px"><div class="wrap g2" style="align-items:start"><form class="form" data-form="checkout"><label class="fl">Full name<input name="name" required></label><label class="fl">Email<input name="email" type="email" required></label><label class="fl full">Address<input name="addr" required placeholder="Street, city, ZIP"></label><label class="fl">Phone<input name="phone"></label><label class="fl">Delivery<select name="ship"><option>Standard (3–5 days)</option><option>Express (next day)</option><option>Store pickup</option></select></label><p class="mu full" style="font-size:13px">Card, UPI (GPay, PhonePe, Paytm), wallets, PayPal and net banking on the next step. Demo, so nothing is charged.</p><button class="btn full" style="justify-self:start">Continue to payment · ${money(tot)} ${ic('arrow')}</button></form>
    <div class="card" style="padding:26px">${DB.cart.map(c => { const i = DB.items.find(x => x.id === c.id) || {}; return `<div class="ci">${img(i.img, 200)}<div><b>${esc(i.name)}</b><br><span class="mu">Qty ${c.qty}</span></div><b>${money(i.price * c.qty)}</b></div>`; }).join('')}<div style="display:flex;justify-content:space-between;padding-top:18px;font-size:20px;font-weight:700"><span>Total</span><span>${money(tot)}</span></div></div></div></section>`; },
  done: (no) => `<section class="sec"><div class="wrap" style="max-width:640px"><div class="ok"><div class="tick">✓</div><h2 class="h3">Thank you! ${S.mode === 'shop' ? 'Order placed' : 'Request received'}</h2><p class="mu">Reference <b>${esc(no)}</b>. A confirmation has been sent to your email. You can see it arrive live in the <a href="#/admin/orders" style="text-decoration:underline">Admin panel</a>.</p><a class="btn" href="#/">Back home</a></div></div></section>`,
  '404': () => pageHead('Not found') + `<section class="sec"><div class="wrap"><a class="btn" href="#/">Go home</a></div></section>`
};
const cartTotal = () => DB.cart.reduce((a, c) => { const i = DB.items.find(x => x.id === c.id); return a + (i ? i.price * c.qty : 0); }, 0);

/* ---------- client render ---------- */
let lastView = '';
function renderClient(first) {
  const [p, a] = route();
  const fn = PAGES[p] || PAGES['404'];
  $('#site').innerHTML = header() + `<main>${fn(a)}</main>` + footer();
  $('#site').style.display = ''; $('#adm').innerHTML = '';
  document.title = (p ? (p[0].toUpperCase() + p.slice(1)) + ' — ' : '') + S.name;
  bindClient(); observe(); hsSetup(); heroSlider();
}
function cartUI() {
  const d = $('.drw .dp');
  d.innerHTML = `<header><b style="font-size:18px">Your bag (${DB.cart.reduce((a, c) => a + c.qty, 0)})</b><button class="icb" data-close>${ic('x')}</button></header><div class="ls">${DB.cart.length ? DB.cart.map(c => { const i = DB.items.find(x => x.id === c.id) || {}; return `<div class="ci">${img(i.img, 200)}<div><b>${esc(i.name)}</b><br><span class="mu">${money(i.price)} × ${c.qty}</span><br><button class="mu" style="font-size:12px;text-decoration:underline" data-rm="${c.id}">Remove</button></div><b>${money(i.price * c.qty)}</b></div>`; }).join('') : '<p class="mu" style="padding:30px 0">Your bag is empty.</p>'}</div>
  <footer><div style="display:flex;justify-content:space-between;font-weight:700;font-size:18px"><span>Subtotal</span><span>${money(cartTotal())}</span></div><a class="btn" href="#/checkout" data-close style="justify-content:center">Checkout ${ic('arrow')}</a></footer>`;
}
function openCart() { cartUI(); $('.drw').classList.add('on'); }
function addCart(id, q = 1) { const i = DB.items.find(x => x.id === id); if (!i) return; if (S.mode !== 'shop') { location.hash = '#/book/' + id; return; } if (i.stock <= 0) return toast('Sold out'); const c = DB.cart.find(x => x.id === id); c ? c.qty += q : DB.cart.push({ id, qty: q }); save(); const b = $('[data-cart] b'); if (b) b.textContent = DB.cart.reduce((a, c) => a + c.qty, 0); toast('Added to bag — ' + i.name); openCart(); }
function newOrder(f, lines, extra) {
  const no = (S.prefix || '#') + (1040 + DB.orders.length + Math.floor(rnd() * 9));
  let c = DB.customers.find(x => x.email === f.email);
  if (!c) { c = { id: 'c' + Date.now(), name: f.name, email: f.email, phone: f.phone || '', av: AV[DB.customers.length % AV.length], since: Date.now() }; DB.customers.unshift(c); }
  const total = lines.reduce((a, l) => a + l.price * l.qty, 0);
  DB.orders.unshift({ id: 'o' + Date.now(), no, cid: c.id, name: f.name, email: f.email, lines, total, date: Date.now(), status: STATUSES[0], extra, note: f.note || '', fresh: true });
  save(); return no;
}
function bindClient() {
  const hd = $('.hd'); const nav = $('.nav');
  $('.burger')?.addEventListener('click', () => nav.classList.toggle('open'));
  nav?.addEventListener('click', () => nav.classList.remove('open'));
  $('#site').onclick = e => {
    const t = e.target;
    const add = t.closest('[data-add]'); if (add) { e.stopPropagation(); let q = 1; if (add.hasAttribute('data-withqty')) q = +$('[data-qv]').textContent; return addCart(add.dataset.add, q); }
    if (t.closest('[data-cart]')) return openCart();
    const go = t.closest('[data-go]'); if (go) { location.hash = '#/' + go.dataset.go; return; }
    const cat = t.closest('[data-cat]'); if (cat) { catFilter = cat.dataset.cat; renderClient(); return; }
    const z = t.closest('[data-zoom]'); if (z) { const lb = $('.lb'); $('img', lb).src = U(z.dataset.zoom, 1800); lb.classList.add('on'); }
    if (t.closest('[data-qi]')) { const v = $('[data-qv]'); v.textContent = +v.textContent + 1; }
    if (t.closest('[data-qd]')) { const v = $('[data-qv]'); v.textContent = Math.max(1, +v.textContent - 1); }
  };
  const q = $('[data-q]'); if (q) q.oninput = () => { catQ = q.value; const list = items().filter(i => (catFilter === 'All' || i.cat === catFilter) && (i.name + i.desc).toLowerCase().includes(catQ.toLowerCase())); $('[data-list]').innerHTML = list.map(itemCard).join('') || '<p class="mu">Nothing matches your search.</p>'; observe(); };
  $$('[data-form]').forEach(f => f.onsubmit = e => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(f)); const k = f.dataset.form;
    if (k === 'contact') { DB.messages.unshift({ id: 'm' + Date.now(), ...d, date: Date.now(), status: 'open' }); save(); f.outerHTML = `<div class="ok"><div class="tick">✓</div><h3 class="h3">Message sent</h3><p class="mu">Thanks ${esc(d.name)} — it's now in the Admin inbox.</p></div>`; return; }
    if (k === 'book') { const i = DB.items.find(x => x.id === d.item); const extra = {}; (S.fields || []).forEach(x => extra[x.k] = d[x.k]); const qty = S.qtyField ? Math.max(1, +d[S.qtyField] || 1) : 1; const fin = pay => { if (pay) { extra.Payment = pay.method; extra.Transaction = pay.txn; } const no = newOrder(d, [{ id: i.id, name: i.name, qty, price: i.price }], extra); location.hash = '#/done/' + encodeURIComponent(no); }; const amt = i.price * qty; if (amt > 0 && window.TBPay) TBPay.open({ amount: money(amt), item: i.name + (qty > 1 ? ' × ' + qty : ''), merchant: S.name, currency: LC.k, onSuccess: fin }); else fin(); return; }
    if (k === 'checkout') { if (!DB.cart.length) return; const fin = pay => { const lines = DB.cart.map(c => { const i = DB.items.find(x => x.id === c.id); i.stock = Math.max(0, i.stock - c.qty); i.sold += c.qty; return { id: i.id, name: i.name, qty: c.qty, price: i.price }; }); DB.cart = []; const ex = { ship: d.ship, addr: d.addr }; if (pay) { ex.Payment = pay.method; ex.Transaction = pay.txn; } const no = newOrder(d, lines, ex); location.hash = '#/done/' + encodeURIComponent(no); }; const n = DB.cart.reduce((a, c) => a + c.qty, 0); if (window.TBPay) TBPay.open({ amount: money(cartTotal()), item: n + (n > 1 ? ' items' : ' item'), merchant: S.name, currency: LC.k, onSuccess: fin }); else fin(); }
  });
  // header hide on scroll
  hdState = { hd, last: scrollY };
  // magnetic
  if (S.flags.mag && matchMedia('(hover:hover)').matches) $$('.btn').forEach(b => { b.onpointermove = e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .35}px)`; }; b.onpointerleave = () => b.style.transform = ''; });
  if (S.flags.tilt && matchMedia('(hover:hover)').matches) $$('[data-tilt],.it .img').forEach(c => { c.onpointermove = e => { const r = c.getBoundingClientRect(); c.style.transform = `perspective(900px) rotateY(${((e.clientX - r.left) / r.width - .5) * 8}deg) rotateX(${-((e.clientY - r.top) / r.height - .5) * 8}deg)`; }; c.onpointerleave = () => c.style.transform = ''; });
}
$('.lb').onclick = () => $('.lb').classList.remove('on');
$('.drw').onclick = e => { if (e.target.closest('[data-close]') || e.target.classList.contains('bk')) $('.drw').classList.remove('on'); const rm = e.target.closest('[data-rm]'); if (rm) { DB.cart = DB.cart.filter(c => c.id !== rm.dataset.rm); save(); cartUI(); const b = $('[data-cart] b'); if (b) b.textContent = DB.cart.reduce((a, c) => a + c.qty, 0); } };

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
let hs = null, hdState = null, ticking = false;
function hsSetup() { const s = $('[data-hs]'); hs = null; if (!s || innerWidth < 700) return; const tr = $('.tr', s); requestAnimationFrame(() => { const dist = tr.scrollWidth - innerWidth + 48; s.style.height = (innerHeight + dist) + 'px'; hs = { s, tr, dist }; onScroll(); }); }
let hsl = null;
function heroSlider() { clearInterval(hsl); const sl = $$('.h-ci .sl .img'); if (sl.length < 2) return; let k = 0; hsl = setInterval(() => { if (!document.body.contains(sl[0])) return clearInterval(hsl); sl[k].classList.remove('on'); k = (k + 1) % sl.length; sl[k].classList.add('on'); const n = $('.h-ci .n'); if (n) n.textContent = '0' + (k + 1); }, 6000); }
function onScroll() {
  ticking = false; const y = scrollY;
  const pr = $('.prog'); if (pr && S.flags.prog !== false) pr.style.transform = `scaleX(${y / Math.max(1, document.documentElement.scrollHeight - innerHeight)})`;
  if (hdState?.hd) { hdState.hd.classList.toggle('sc', y > 20); hdState.hd.classList.toggle('hide', y > 300 && y > hdState.last); hdState.last = y; }
  if (!reduce) $$('[data-speed]').forEach(el => { const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; el.style.transform = `translate3d(0,${(r.top + r.height / 2 - innerHeight / 2) * -parseFloat(el.dataset.speed)}px,0)`; });
  if (hs) { const r = hs.s.getBoundingClientRect(); const p = Math.min(1, Math.max(0, -r.top / (hs.s.offsetHeight - innerHeight))); hs.tr.style.transform = `translate3d(${-p * hs.dist}px,0,0)`; }
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener('resize', () => hsSetup(), { passive: true });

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
  if (!authed()) { el.innerHTML = `<div class="login"><div class="l"><img src="${U(HI[0], 1200)}" alt=""><div><p style="opacity:.6;margin-bottom:12px">${esc(S.name)} · Admin console</p><h2>Run every part of ${esc(S.name)} from one place.</h2></div></div>
    <div class="r"><form data-login><div style="display:flex;align-items:center;gap:10px;margin-bottom:10px"><span style="width:34px;height:34px;border-radius:9px;background:var(--ac);color:var(--acf);display:grid;place-items:center;font-weight:800">${esc(S.short)}</span><b>${esc(S.name)}</b></div><h1>Sign in to admin</h1><p style="opacity:.55;margin-bottom:8px">Demo credentials are prefilled.</p><input value="admin@${esc(S.slug)}.com" aria-label="Email"><input type="password" value="demo-password" aria-label="Password"><button>Enter dashboard →</button><a href="#/" style="opacity:.5;text-align:center;font-size:13px">← Back to website</a></form></div></div>`;
    $('[data-login]').onsubmit = e => { e.preventDefault(); sessionStorage.setItem(KEY + ':auth', '1'); renderAdmin(); }; return; }
  const m = route()[1] || 'dash', cur = MOD.find(x => x[0] === m) || MOD[0];
  const newCount = DB.orders.filter(o => o.status === STATUSES[0]).length, openMsg = DB.messages.filter(x => x.status === 'open').length;
  el.innerHTML = `<div class="adm ${A.dark ? 'dk' : ''}"><aside><div class="ab"><i>${esc(S.short)}</i><div>${esc(S.name)}<small>Admin console</small></div></div>
    <nav>${MOD.map(([k, t, i], n) => `${n === 4 ? '<h6>Manage</h6>' : n === 0 ? '<h6>Overview</h6>' : ''}<a href="#/admin/${k}" class="${k === cur[0] ? 'on' : ''}">${ic(i)}${esc(t)}${k === 'orders' && newCount ? `<em>${newCount}</em>` : ''}${k === 'messages' && openMsg ? `<em>${openMsg}</em>` : ''}</a>`).join('')}</nav>
    <div style="margin-top:auto;padding:14px 8px 0;display:grid;gap:8px"><a class="ab2 gh" href="#/" style="justify-content:center">${ic('ext', 'width=15')} View website</a></div></aside>
    <main><div class="top"><button class="ab2 gh mb" data-mb>${ic('menu', 'width=16')}</button><h2>${esc(cur[1])}</h2><input class="srch" placeholder="Search…" data-gs><button class="ab2 gh" data-dark title="Toggle theme">${A.dark ? '☀' : '☾'}</button><button class="ab2 gh" title="Notifications">${ic('bell', 'width=16')}</button><img class="av" src="${U(AV[1], 80, 80)}" alt=""></div>
    <div class="bd">${(ADM[cur[0]] || ADM.dash)()}</div></main></div>`;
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
const ADM = {
  dash: () => { const rev = revenue(), wk = DB.orders.filter(o => now - o.date < 7 * day), top = [...DB.items].sort((a, b) => b.sold - a.sold).slice(0, 5);
    return `<div class="kpis"><div class="kpi"><span>Revenue (42 days)</span><b>${money(rev)}</b><small>▲ 12.4%</small></div><div class="kpi"><span>${esc(L.order)} this week</span><b>${wk.length}</b><small>▲ 8.1%</small></div><div class="kpi"><span>${esc(L.cust)}</span><b>${DB.customers.length}</b><small>▲ 4.3%</small></div><div class="kpi"><span>Avg. value</span><b>${money(rev / Math.max(1, DB.orders.length))}</b><small class="dn">▼ 1.2%</small></div></div>
    <div class="ag2"><div class="pn"><h3>Revenue overview <span class="fls"><button class="on">30d</button><button>90d</button><button>1y</button></span></h3>${lineChart(series())}</div><div class="pn"><h3>Top ${esc(L.cat.toLowerCase())}</h3><div class="lst">${top.map(i => `<div><img src="${U(i.img, 100, 100)}" alt="" loading="lazy"><div class="gr"><b>${esc(i.name)}</b><small>${i.sold} sold · ${money(i.price)}</small></div></div>`).join('')}</div></div></div>
    <div class="ag2"><div class="pn"><h3>Latest ${esc(L.order.toLowerCase())} <a class="ab2 gh xs" href="#/admin/orders">View all</a></h3>${ordersTable(DB.orders.slice(0, 7), 1)}</div><div class="pn"><h3>Status breakdown</h3>${donut(STATUSES.map(s => [s, DB.orders.filter(o => o.status === s).length]))}<h3 style="margin-top:24px">Inbox</h3><div class="lst">${DB.messages.slice(0, 3).map(m => `<div><div class="gr"><b>${esc(m.subject)}</b><small>${esc(m.name)} · ${fmtD(m.date)}</small></div>${stBtn(m.status, m.id, 'm')}</div>`).join('')}</div></div></div>`; },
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
  const gs = $('[data-gs]', root); gs.onkeydown = e => { if (e.key === 'Enter') { A.q = gs.value; location.hash = '#/admin/orders'; } };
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
    if (t.closest('[data-mb]')) { $('aside', root).classList.toggle('open'); return; }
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
  if (prevMode === false && !reduce && S.flags.wipe !== false) {
    const w = $('.wipe'); w.className = 'wipe in';
    setTimeout(() => { render(); window.scrollTo(0, 0); w.className = 'wipe out'; }, 430);
  } else { render(); window.scrollTo(0, 0); }
});
// preloader
if (S.flags.pre && !reduce && !sessionStorage.getItem(KEY + ':pre') && route()[0] !== 'admin') {
  sessionStorage.setItem(KEY + ':pre', '1');
  const p = document.createElement('div'); p.className = 'pre'; p.innerHTML = `<span>${esc(S.name)}</span><b>0</b>`; document.body.append(p);
  const b = $('b', p), t0 = performance.now();
  const tick = t => { const k = Math.min(1, (t - t0) / 1100); b.textContent = Math.round(k * 100); if (k < 1) requestAnimationFrame(tick); else { p.classList.add('out'); setTimeout(() => p.remove(), 1000); } };
  requestAnimationFrame(tick);
}
render(true);
})();

/* Preload all images after first load (smooth scrolling; iOS skips lazy images inside transforms). */
(() => { let ready = false; const eager = r => r.querySelectorAll && r.querySelectorAll('img[loading="lazy"]').forEach(i => { i.loading = 'eager'; });
  const start = () => { ready = true; eager(document); new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType !== 1) return; if (n.tagName === 'IMG' && n.loading === 'lazy') n.loading = 'eager'; else eager(n); }))).observe(document.body, { childList: true, subtree: true }); };
  const later = () => ('requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 1500 }) : setTimeout(start, 600));
  if (document.readyState === 'complete') later(); else addEventListener('load', later, { once: true }); })();
