(() => {
  'use strict';
  /* ================= helpers ================= */
  const BOOT = window.__TB || {};
  const ME = BOOT.me || 'contact@telebuck.com';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LS = { get: (k, d) => { try { const v = localStorage.getItem('tb.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem('tb.' + k, JSON.stringify(v)); } catch (e) {} } };
  // Icons: Lucide (https://lucide.dev, ISC licence)
  const P = {
    inbox: '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12" /><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11" />',
    sent: '<path d="M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z" /><path d="M20.7 3.3 9.34 14.66" />',
    drafts: '<path d="M14.364 13.634a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506l4.013-4.009a1 1 0 0 0-3.004-3.004z" /><path d="M14.487 7.858A1 1 0 0 1 14 7V2" /><path d="M20 19.645V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l2.516 2.516" /><path d="M8 18h1" />',
    archive: '<rect width="20" height="5" x="2" y="3" rx="1" /><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" /><path d="M10 12h4" />',
    junk: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" /><path d="M12 8v4" /><path d="M12 16h.01" />',
    trash: '<path d="M10 11v6" /><path d="M14 11v6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M3 6h18" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />',
    folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />',
    move: '<path d="M2 13h8" /><path d="M2 9V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-1" /><path d="m7 16 3-3-3-3" />',
    flag: '<path d="M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528" />',
    clip: '<path d="m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551" />',
    reply: '<path d="M20 18v-2a4 4 0 0 0-4-4H4" /><path d="m9 17-5-5 5-5" />',
    replyAll: '<path d="m12 17-5-5 5-5" /><path d="M22 18v-2a4 4 0 0 0-4-4H7" /><path d="m7 17-5-5 5-5" />',
    forward: '<path d="m15 17 5-5-5-5" /><path d="M4 18v-2a4 4 0 0 1 4-4h12" />',
    refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" /><path d="M21 3v5h-5" /><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" /><path d="M8 16H3v5" />',
    search: '<path d="m21 21-4.34-4.34" /><circle cx="11" cy="11" r="8" />',
    gear: '<path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915" /><circle cx="12" cy="12" r="3" />',
    sun: '<circle cx="12" cy="12" r="4" /><path d="M12 2v2" /><path d="M12 20v2" /><path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" /><path d="M2 12h2" /><path d="M20 12h2" /><path d="m6.34 17.66-1.41 1.41" /><path d="m19.07 4.93-1.41 1.41" />',
    moon: '<path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401" />',
    bell: '<path d="M10.268 21a2 2 0 0 0 3.464 0" /><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />',
    menu: '<path d="M4 5h16" /><path d="M4 12h16" /><path d="M4 19h16" />',
    back: '<path d="m15 18-6-6 6-6" />',
    more: '<circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /><circle cx="5" cy="12" r="1" />',
    check: '<path d="M20 6 9 17l-5-5" />',
    x: '<path d="M18 6 6 18" /><path d="m6 6 12 12" />',
    plus: '<path d="M5 12h14" /><path d="M12 5v14" />',
    pen: '<path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z" />',
    print: '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6" /><rect x="6" y="14" width="12" height="8" rx="1" />',
    mail: '<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7" /><rect x="2" y="4" width="20" height="16" rx="2" />',
    mailOpen: '<path d="M21.2 8.4c.5.38.8.97.8 1.6v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 .8-1.6l8-6a2 2 0 0 1 2.4 0z" /><path d="m22 10-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 10" />',
    download: '<path d="M12 15V3" /><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5" />',
    bold: '<path d="M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8" />',
    italic: '<line x1="19" x2="10" y1="4" y2="4" /><line x1="14" x2="5" y1="20" y2="20" /><line x1="15" x2="9" y1="4" y2="20" />',
    under: '<path d="M6 4v6a6 6 0 0 0 12 0V4" /><line x1="4" x2="20" y1="20" y2="20" />',
    strike: '<path d="M16 4H9a3 3 0 0 0-2.83 4" /><path d="M14 12a4 4 0 0 1 0 8H6" /><line x1="4" x2="20" y1="12" y2="12" />',
    ul: '<path d="M3 5h.01" /><path d="M3 12h.01" /><path d="M3 19h.01" /><path d="M8 5h13" /><path d="M8 12h13" /><path d="M8 19h13" />',
    ol: '<path d="M11 5h10" /><path d="M11 12h10" /><path d="M11 19h10" /><path d="M4 4h1v5" /><path d="M4 9h2" /><path d="M6.5 20H3.4c0-1 2.6-1.925 2.6-3.5a1.5 1.5 0 0 0-2.6-1.02" />',
    quote: '<path d="M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z" /><path d="M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z" />',
    link: '<path d="m11 6 1.5-1.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5L18 13" /><path d="m13 18-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11" /><path d="m9 15 6-6" />',
    alignL: '<path d="M21 5H3" /><path d="M15 12H3" /><path d="M17 19H3" />',
    alignC: '<path d="M21 5H3" /><path d="M17 12H7" /><path d="M19 19H5" />',
    eraser: '<path d="M21 21H8a2 2 0 0 1-1.42-.587l-3.994-3.999a2 2 0 0 1 0-2.828l10-10a2 2 0 0 1 2.829 0l5.999 6a2 2 0 0 1 0 2.828L12.834 21" /><path d="m5.082 11.09 8.828 8.828" />',
    expand: '<path d="M15 3h6v6" /><path d="m21 3-7 7" /><path d="m3 21 7-7" /><path d="M9 21H3v-6" />',
    shrink: '<path d="m14 10 7-7" /><path d="M20 10h-6V4" /><path d="m3 21 7-7" /><path d="M4 14h6v6" />',
    image: '<rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />',
    logout: '<path d="m16 17 5-5-5-5" /><path d="M21 12H9" /><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />',
    keyboard: '<path d="M10 8h.01" /><path d="M12 12h.01" /><path d="M14 8h.01" /><path d="M16 12h.01" /><path d="M18 8h.01" /><path d="M6 8h.01" /><path d="M7 16h10" /><path d="M8 12h.01" /><rect width="20" height="16" x="2" y="4" rx="2" />',
    selAll: '<path d="M13 5h8" /><path d="M13 12h8" /><path d="M13 19h8" /><path d="m3 17 2 2 4-4" /><path d="m3 7 2 2 4-4" />',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" /><path d="m9 12 2 2 4-4" />',
  };
  const ic = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || P.folder}</svg>`;
  const ROLEIC = { inbox: 'inbox', sent: 'sent', drafts: 'drafts', archive: 'archive', junk: 'junk', trash: 'trash' };
  const hue = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
  const PAL = ['#6028F0', '#2457F4', '#FF6D00', '#0E8A5F', '#C0262D', '#7A16EE', '#0B7285', '#9A6700'];
  const ini = (n, a) => { const s = String(n || a || '?').replace(/["']/g, '').trim(); const p = s.split(/[\s.@_-]+/).filter(Boolean); return ((p[0] || '?')[0] + (p[1] ? p[1][0] : '')).toUpperCase(); };
  const avatar = (n, a, cls = '') => `<span class="av ${cls}" style="background:${PAL[hue(a || n) % PAL.length]}">${esc(ini(n, a))}<span class="ck">${ic('check')}</span></span>`;
  const who = x => x ? (x.name || x.address || '') : '';
  const fmtAddr = x => x.name ? `${x.name} <${x.address}>` : x.address;
  const fmtSize = n => n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(0) + ' KB' : (n / 1048576).toFixed(1) + ' MB';
  const dShort = d => { d = new Date(d); const n = new Date(); if (d.toDateString() === n.toDateString()) return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    const y = new Date(n); y.setDate(n.getDate() - 1); if (d.toDateString() === y.toDateString()) return 'Yesterday'; if (n - d < 6 * 864e5) return d.toLocaleDateString([], { weekday: 'short' });
    return d.toLocaleDateString([], d.getFullYear() === n.getFullYear() ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' }); };
  const dLong = d => new Date(d).toLocaleString([], { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  const linkify = s => s.replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)\]'"])/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
  const isMobile = () => matchMedia('(max-width:780px)').matches;

  async function api(a, body = {}, raw = false) {
    let r;
    try { r = await fetch('/api/mail/?a=' + a, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-TB': '1' }, body: JSON.stringify(body) }); }
    catch (e) { setConn(false); throw new Error('Network error — check your connection.'); }
    if (r.status === 401 || r.status === 423) { document.body.innerHTML = ''; location.reload(); throw new Error('Signed out'); }
    setConn(true);
    if (raw) { if (!r.ok) throw new Error('Download failed'); return r; }
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'Something went wrong'); return j;
  }

  /* ================= state ================= */
  const S = { folders: [], cur: '', items: [], page: 0, pages: 0, count: 0, q: '', filter: '', sel: new Set(), open: 0, msg: null, cache: new Map(), uidNext: 0, settings: {}, cmp: null, loading: false, imgOk: new Set(LS.get('imgOk', [])) };
  const role = r => (S.folders.find(f => f.role === r) || {}).path;
  const curF = () => S.folders.find(f => f.path === S.cur) || {};
  const contacts = LS.get('contacts', {});
  const learn = arr => { let ch = 0; (arr || []).forEach(x => { if (!x || !x.address || x.address.toLowerCase() === ME) return; const k = x.address.toLowerCase(); const c = contacts[k] || { n: '', c: 0 }; c.n = x.name || c.n; c.c++; contacts[k] = c; ch++; }); if (ch) LS.set('contacts', contacts); };

  /* ================= theme ================= */
  const applyTheme = () => { const t = LS.get('theme', 'black'); const dark = t === 'black' || t === 'dark' || (t === 'system' && matchMedia('(prefers-color-scheme: dark)').matches); document.documentElement.dataset.theme = dark ? 'dark' : 'light'; const b = $('[data-a=theme]'); if (b) b.innerHTML = ic(dark ? 'sun' : 'moon'); };

  /* ================= shell ================= */
  const root = $('#root');
  root.innerHTML = `
<header class="top">
  <button class="ib only-m" data-a="nav" aria-label="Folders">${ic('menu')}</button>
  <div class="brand"><img src="/_a/mark.svg" alt=""><b>Telebuck</b><small>Mail</small></div>
  <div class="search" id="sb"><input id="q" type="search" placeholder="Search mail and people" autocomplete="off" aria-label="Search">${ic('search')}<button class="ib x" data-a="qx" aria-label="Clear search">${ic('x')}</button></div>
  <div class="tr">
    <button class="ib hide-m" data-a="refresh" title="Refresh (sync)">${ic('refresh')}</button>
    <button class="ib hide-m" data-a="notify" title="Desktop notifications">${ic('bell')}</button>
    <button class="ib hide-m" data-a="theme" title="Light / dark"></button>
    <button class="ib" data-a="settings" title="Settings">${ic('gear')}</button>
    <button class="av me" data-a="me" title="${esc(ME)}">TB</button>
  </div>
</header>
<div class="main">
  <nav class="nav" id="nav">
    <button class="new" data-a="new">${ic('pen')}<span>New mail</span></button>
    <div class="fl" id="fl"></div>
    <div class="navf"><i class="dot" id="dot"></i><span id="sync">Connecting…</span></div>
  </nav>
  <section class="list">
    <div class="lh"><h2 id="lt">Inbox</h2>
      <div class="tabs" role="tablist"><button class="tab on" data-a="filter" data-f="">All</button><button class="tab" data-a="filter" data-f="unread">Unread</button><button class="tab" data-a="filter" data-f="flagged">Flagged</button><span class="sp"></span><button class="ib" data-a="selall" title="Select all">${ic('selAll')}</button></div>
    </div>
    <div class="bulk" id="bulk"><span id="bn"></span>
      <button class="ib" data-a="bread" title="Mark as read">${ic('mailOpen')}</button><button class="ib" data-a="bunread" title="Mark as unread">${ic('mail')}</button>
      <button class="ib" data-a="bflag" title="Flag">${ic('flag')}</button><button class="ib" data-a="barch" title="Archive">${ic('archive')}</button>
      <button class="ib" data-a="bmove" title="Move to">${ic('move')}</button><button class="ib" data-a="bjunk" title="Report junk">${ic('junk')}</button>
      <button class="ib" data-a="bdel" title="Delete">${ic('trash')}</button><button class="ib" data-a="bclear" title="Clear selection">${ic('x')}</button>
    </div>
    <div class="items" id="items" role="listbox" tabindex="-1"></div>
  </section>
  <section class="read" id="read"></section>
</div>
<div class="toasts" id="toasts" aria-live="polite"></div>`;
  applyTheme(); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

  /* ================= toasts / menus / modal ================= */
  function toast(msg, opt = {}) {
    const t = document.createElement('div'); t.className = 'toast' + (opt.err ? ' err' : ''); t.innerHTML = `<span>${msg}</span>${opt.action ? `<button>${esc(opt.action)}</button>` : ''}`;
    if (opt.action) t.querySelector('button').onclick = () => { t.remove(); opt.fn(); };
    $('#toasts').appendChild(t); setTimeout(() => t.remove(), opt.ms || 4500);
  }
  const fail = e => toast(esc(e.message || e), { err: true });
  let menuEl = null;
  function menu(anchor, items) {
    closeMenu(); const m = document.createElement('div'); m.className = 'menu';
    m.innerHTML = items.map((it, i) => it === '-' ? '<hr>' : it.info ? `<div class="mi">${it.info}</div>` : `<button data-i="${i}">${it.icon ? ic(it.icon) : ''}<span>${esc(it.label)}</span></button>`).join('');
    document.body.appendChild(m); const r = anchor.getBoundingClientRect();
    const w = m.offsetWidth, h = m.offsetHeight; m.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + 'px'; m.style.top = (r.bottom + h + 8 > innerHeight ? Math.max(8, r.top - h - 6) : r.bottom + 6) + 'px';
    m.addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (b) { closeMenu(); items[b.dataset.i].fn(); } });
    menuEl = m; setTimeout(() => document.addEventListener('click', closeMenu, { once: true }), 0);
  }
  function closeMenu() { if (menuEl) { menuEl.remove(); menuEl = null; } }
  function modal(title, body, foot) {
    const m = document.createElement('div'); m.className = 'mask'; m.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}"><header><h3>${esc(title)}</h3><button class="ib" data-x aria-label="Close">${ic('x')}</button></header>${body}${foot ? `<footer>${foot}</footer>` : ''}</div>`;
    const close = () => m.remove(); m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-x]')) close(); });
    document.body.appendChild(m); return { el: m, close };
  }

  /* ================= connection status ================= */
  let connOk = true;
  function setConn(ok) { if (ok === connOk && $('#sync').textContent !== 'Connecting…') return; connOk = ok; $('#dot').classList.toggle('off', !ok); $('#sync').textContent = ok ? 'Connected · ' + ME : 'Offline — retrying'; }

  /* ================= folders ================= */
  async function loadFolders() {
    const r = await api('folders'); S.folders = r.folders;
    if (!S.cur || !S.folders.some(f => f.path === S.cur)) S.cur = role('inbox') || (S.folders[0] || {}).path;
    renderFolders(); setConn(true);
  }
  function renderFolders() {
    const std = S.folders.filter(f => f.role), other = S.folders.filter(f => !f.role);
    const row = f => { const n = f.role === 'drafts' ? f.total : f.unseen; return `<button class="fi ${f.path === S.cur ? 'on' : ''} ${f.role === 'drafts' ? 'dr' : ''}" data-a="folder" data-p="${esc(f.path)}" title="${esc(f.name)}">${ic(ROLEIC[f.role] || 'folder')}<span>${esc(f.name)}</span>${n ? `<b>${n}</b>` : ''}</button>`; };
    $('#fl').innerHTML = `<div class="fh">Folders</div>${std.map(row).join('')}${other.length ? `<div class="fh">More folders</div>${other.map(row).join('')}` : ''}`;
    const inbox = S.folders.find(f => f.role === 'inbox'); const un = inbox ? inbox.unseen : 0;
    document.title = (un ? `(${un}) ` : '') + (curF().name || 'Mail') + ' · Telebuck Mail';
  }

  /* ================= list ================= */
  function skeleton() { $('#items').innerHTML = Array.from({ length: 8 }, () => '<div class="sk"><i class="c"></i><div><i style="width:40%"></i><i style="width:85%"></i><i style="width:65%"></i></div></div>').join(''); }
  async function loadList(opt = {}) {
    const keep = opt.keep; if (!keep) { S.page = 0; S.items = []; S.sel.clear(); skeleton(); updBulk(); }
    $('#lt').innerHTML = esc(S.q ? 'Search results' : curF().name || 'Mail') + (S.q ? ` <small>in ${esc(curF().name)}</small>` : '');
    const tok = (S.lt = (S.lt || 0) + 1);
    try {
      const r = await api('list', { folder: S.cur, page: opt.more ? S.page + 1 : 0, q: S.q, filter: S.filter });
      if (tok !== S.lt) return;
      if (opt.more) { S.page = r.page; S.items = S.items.concat(r.items.filter(x => !S.items.some(y => y.uid === x.uid))); } else { S.page = 0; S.items = r.items; }
      S.pages = r.pages; S.count = r.count; r.items.forEach(m => learn(m.from)); renderList();
    } catch (e) { if (tok === S.lt) { $('#items').innerHTML = `<div class="empty">${ic('junk')}<div>${esc(e.message)}</div><button class="more" data-a="refresh">Try again</button></div>`; } }
  }
  function itemHTML(m) {
    const sent = ['sent', 'drafts'].includes(curF().role), p = sent ? (m.to[0] || {}) : (m.from[0] || {});
    const name = sent ? (m.to.map(who).join(', ') || '(no recipient)') : who(p) || '(unknown)';
    return `<div class="it ${m.seen ? '' : 'un'} ${m.uid === S.open ? 'on' : ''} ${S.sel.has(m.uid) ? 'ckd' : ''}" role="option" tabindex="0" data-uid="${m.uid}">
      <span data-a="ck">${avatar(p.name, p.address)}</span>
      <div class="who">${sent && curF().role === 'drafts' ? '<span style="color:var(--danger)">[Draft]</span> ' : ''}${esc(name)}</div><time title="${esc(dLong(m.date))}">${esc(dShort(m.date))}</time>
      <div class="sub"><span style="overflow:hidden;text-overflow:ellipsis">${esc(m.subject || '(no subject)')}</span><span class="ic">${m.answered ? ic('reply') : ''}${m.att ? ic('clip') : ''}${m.flagged ? ic('flag', 'fg') : ''}</span></div>
      <div class="sn">${esc(m.snippet || '')}</div>
      <div class="qa"><button class="ib" data-a="qdel" title="Delete">${ic('trash')}</button><button class="ib" data-a="qflag" title="${m.flagged ? 'Unflag' : 'Flag'}">${ic('flag')}</button><button class="ib" data-a="qread" title="${m.seen ? 'Mark unread' : 'Mark read'}">${ic(m.seen ? 'mail' : 'mailOpen')}</button></div>
    </div>`;
  }
  function renderList() {
    const el = $('#items'); el.classList.toggle('sel', S.sel.size > 0);
    if (!S.items.length) { el.innerHTML = `<div class="empty">${ic(S.q ? 'search' : ROLEIC[curF().role] || 'inbox')}<div><b style="color:var(--fg)">${S.q ? 'No results' : S.filter ? 'Nothing here' : 'All caught up'}</b><br>${S.q ? 'Try different words.' : S.filter ? 'No ' + S.filter + ' messages in this folder.' : 'This folder is empty.'}</div></div>`; return; }
    el.innerHTML = S.items.map(itemHTML).join('') + (S.page + 1 < S.pages ? `<button class="more" data-a="more">Load more (${S.count - S.items.length} older)</button>` : `<div style="text-align:center;color:var(--mu2);font-size:12px;padding:14px">${S.count} conversation${S.count === 1 ? '' : 's'}</div>`);
  }
  const updItem = m => { const el = $(`.it[data-uid="${m.uid}"]`); if (el) el.outerHTML = itemHTML(m); };
  function updBulk() { $('#bulk').classList.toggle('on', S.sel.size > 0); $('#bn').textContent = S.sel.size + ' selected'; $('#items').classList.toggle('sel', S.sel.size > 0); }
  $('#items').addEventListener('scroll', e => { const el = e.target; if (!S.loading && S.page + 1 < S.pages && el.scrollTop + el.clientHeight > el.scrollHeight - 300) { S.loading = true; loadList({ more: true, keep: true }).finally(() => S.loading = false); } });

  /* ================= read ================= */
  const BASE_CSS = '<style>@font-face{font-family:\'Chakra Petch\';font-weight:400;src:url(/_a/cp-400.woff2) format(\'woff2\')}@font-face{font-family:\'Chakra Petch\';font-weight:600;src:url(/_a/cp-600.woff2) format(\'woff2\')}@font-face{font-family:\'Chakra Petch\';font-weight:700;src:url(/_a/cp-700.woff2) format(\'woff2\')}html,body{margin:0;padding:0;background:#fff}body{font:14.5px/1.55 "Chakra Petch","Segoe UI",Arial,sans-serif;color:#1b1b22;word-break:break-word;overflow-wrap:anywhere;padding:16px 18px}img{max-width:100%;height:auto}a{color:#2457F4}pre{white-space:pre-wrap;font:inherit;margin:0}blockquote{margin:6px 0;padding-left:12px;border-left:3px solid #ddd;color:#555}table{max-width:100%}</style>';
  const OWN = /^\s*(https?:)?\/\/([a-z0-9-]+\.)*(telebuck\.com|telebuck\.vercel\.app|telebuck-mail\.vercel\.app)(\/|$)/i;
  function clean(html, allowImg) {
    const d = new DOMParser().parseFromString(html, 'text/html'); let blocked = 0;
    d.querySelectorAll('script,iframe,frame,frameset,object,embed,applet,form,base,meta,link,noscript,template,portal').forEach(e => e.remove());
    d.querySelectorAll('*').forEach(el => {
      for (const a of [...el.attributes]) { const n = a.name.toLowerCase(), v = a.value;
        if (n.startsWith('on') || n === 'srcdoc' || n === 'formaction' || n === 'ping') el.removeAttribute(a.name);
        else if (/^(href|src|xlink:href|action|background|poster|lowsrc|dynsrc|srcset)$/.test(n) && /^\s*(javascript|vbscript|data:(?!image\/(png|jpe?g|gif|webp|bmp)))/i.test(v)) el.removeAttribute(a.name); }
      if (el.tagName === 'IMG' && !/^\s*(https?:|\/\/|data:image\/)/i.test(el.getAttribute('src') || '')) el.setAttribute('style', 'display:none');
      if (el.tagName === 'A') { el.setAttribute('target', '_blank'); el.setAttribute('rel', 'noopener noreferrer'); }
      if (!allowImg) {
        const src = el.getAttribute('src') || el.getAttribute('srcset') || '';
        if ((el.tagName === 'IMG' || el.tagName === 'SOURCE') && /^\s*(https?:)?\/\//i.test(src) && !OWN.test(src)) { el.removeAttribute('src'); el.removeAttribute('srcset'); el.setAttribute('style', 'display:none'); blocked++; }
        const bg = el.getAttribute('background'); if (bg && /^\s*(https?:)?\/\//i.test(bg)) { el.removeAttribute('background'); blocked++; }
        const st = el.getAttribute('style'); if (st && /url\(/i.test(st)) { el.setAttribute('style', st.replace(/url\([^)]*\)/gi, 'none')); blocked++; }
      }
    });
    const styles = [...d.querySelectorAll('style')].map(s => { let t = s.textContent; if (!allowImg && /url\(|@import/i.test(t)) { t = t.replace(/@import[^;]+;/gi, '').replace(/url\([^)]*\)/gi, 'none'); blocked++; } return '<style>' + t.replace(/<\/style/gi, '') + '</style>'; }).join('');
    d.querySelectorAll('style').forEach(s => s.remove());
    return { doc: `<!doctype html><html><head><meta charset="utf-8">${styles}${BASE_CSS}</head><body>${d.body.innerHTML}</body></html>`, body: d.body.innerHTML, blocked };
  }
  const bodyHTML = m => m.html || `<div style="white-space:pre-wrap">${linkify(esc(m.text || ""))}</div>`;
  function frame(container, html) {
    const f = document.createElement('iframe'); f.setAttribute('sandbox', 'allow-same-origin allow-popups allow-popups-to-escape-sandbox'); f.setAttribute('referrerpolicy', 'no-referrer'); f.title = 'Message body';
    f.srcdoc = html; container.innerHTML = ''; container.appendChild(f);
    const fit = () => { try { const d = f.contentDocument; if (d && d.documentElement) f.style.height = Math.max(120, d.documentElement.scrollHeight + 4) + 'px'; } catch (e) {} };
    f.addEventListener('load', () => { fit(); try { new ResizeObserver(fit).observe(f.contentDocument.body); f.contentDocument.querySelectorAll('img').forEach(i => i.addEventListener('load', fit)); } catch (e) {} setTimeout(fit, 400); setTimeout(fit, 1500); });
  }
  async function openMsg(uid, opt = {}) {
    if (S.cmp && S.cmp.dirty && !opt.force && !confirm('Discard the message you are writing?')) return;
    closeCompose(true);
    S.open = uid; $$('.it.on').forEach(e => e.classList.remove('on')); const li = $(`.it[data-uid="${uid}"]`); if (li) li.classList.add('on');
    const it = S.items.find(x => x.uid === uid);
    if (curF().role === 'drafts' && !opt.view) { try { const m = S.cache.get(S.cur + ':' + uid) || await api('read', { folder: S.cur, uid, peek: true }); return compose('draft', m); } catch (e) { return fail(e); } }
    const rd = $('#read'); rd.classList.add('open');
    rd.innerHTML = `${toolbar()}<div class="rb"><div class="card"><div class="mh"><h1>${esc(it ? it.subject || '(no subject)' : 'Loading…')}</h1><div class="sk" style="border:0;padding:0"><i class="c"></i><div><i style="width:30%"></i><i style="width:50%"></i></div></div></div><div class="mbody"><div class="sk" style="border:0;display:block"><i style="width:90%"></i><i style="width:80%"></i><i style="width:60%"></i></div></div></div></div>`;
    try {
      const key = S.cur + ':' + uid; let m = S.cache.get(key); if (!m) { m = await api('read', { folder: S.cur, uid }); S.cache.set(key, m); if (S.cache.size > 60) S.cache.delete(S.cache.keys().next().value); }
      if (S.open !== uid) return;
      S.msg = m; learn(m.from); learn(m.to); learn(m.cc);
      if (it && !it.seen) { it.seen = true; updItem(it); const f = curF(); if (f.unseen) { f.unseen--; renderFolders(); } }
      renderMsg();
    } catch (e) { if (S.open === uid) rd.innerHTML = `${toolbar()}<div class="zero"><div>${ic('junk')}<h3>Couldn't open this message</h3><p>${esc(e.message)}</p></div></div>`; }
  }
  function toolbar() {
    const it = S.items.find(x => x.uid === S.open) || {}, r = curF().role;
    return `<div class="rt"><button class="ib only-m" data-a="back" aria-label="Back">${ic('back')}</button>
      <button class="b pri" data-a="reply">${ic('reply')}<span>Reply</span></button><button class="b" data-a="replyAll">${ic('replyAll')}<span>Reply all</span></button><button class="b" data-a="forward">${ic('forward')}<span>Forward</span></button><i class="sep hide-m"></i>
      ${r !== 'archive' ? `<button class="ib" data-a="archive" title="Archive (E)">${ic('archive')}</button>` : ''}<button class="ib" data-a="delete" title="Delete (Del)">${ic('trash')}</button>
      ${r !== 'junk' ? `<button class="ib" data-a="junk" title="Report junk">${ic('junk')}</button>` : `<button class="b" data-a="notjunk">${ic('inbox')}<span>Not junk</span></button>`}
      <button class="ib" data-a="moveOne" title="Move to">${ic('move')}</button><span class="grow"></span>
      <button class="ib" data-a="unread" title="Mark unread (U)">${ic('mail')}</button><button class="ib" data-a="flagOne" title="${it.flagged ? 'Unflag' : 'Flag'} (S)">${ic('flag', it.flagged ? 'fg' : '')}</button>
      <button class="ib hide-m" data-a="print" title="Print">${ic('print')}</button><button class="ib" data-a="msgMore" title="More">${ic('more')}</button></div>`;
  }
  function renderMsg() {
    const m = S.msg, rd = $('#read'), f = m.from[0] || {}, sender = (f.address || '').toLowerCase();
    const allow = S.imgOk.has(sender) || S.imgOk.has('*') || m._img || /@telebuck\.com$/i.test(sender); const c = clean(bodyHTML(m), allow);
    const rcpt = [m.to.length ? 'To: ' + m.to.map(fmtAddr).join(', ') : '', m.cc.length ? 'Cc: ' + m.cc.map(fmtAddr).join(', ') : ''].filter(Boolean).join('  ·  ');
    rd.innerHTML = `${toolbar()}<div class="rb"><article class="card">
      <div class="mh"><h1>${esc(m.subject || '(no subject)')}</h1><div class="mf">${avatar(f.name, f.address)}<div class="w"><div class="n">${esc(f.name || f.address)} <span>&lt;${esc(f.address)}&gt;</span></div><div class="to" title="${esc(rcpt)}">${esc(rcpt)}</div></div><time>${esc(dLong(m.date))}</time></div></div>
      ${c.blocked ? `<div class="imgs">${ic('image')}<span style="flex:1">Pictures and remote content were blocked to protect your privacy.</span><button data-a="showImg">Show</button><button data-a="trustImg">Always show from sender</button></div>` : ''}
      <div class="mbody" id="mbody"></div>
      ${m.atts.length ? `<div class="atts">${m.atts.map(a => `<button class="att" data-a="att" data-i="${a.i}" title="Download ${esc(a.name)}"><span class="ft" style="background:${PAL[hue(a.name.split('.').pop()) % PAL.length]}">${esc((a.name.split('.').pop() || 'file').slice(0, 4))}</span><div><b>${esc(a.name)}</b><small>${fmtSize(a.size)}</small></div>${ic('download')}</button>`).join('')}</div>` : ''}
    </article>
    <div class="qr"><button data-a="reply">${ic('reply')} Reply to ${esc(f.name || f.address)}</button><button data-a="forward" style="flex:none">${ic('forward')} Forward</button></div></div>`;
    frame($('#mbody'), c.doc);
  }
  function showZero() { const rd = $('#read'); rd.classList.remove('open'); rd.innerHTML = `<div class="zero"><div><img src="/_a/mark.svg" alt=""><h3>Select an item to read</h3><p>Nothing is selected</p></div></div>`; }

  /* ================= actions on messages ================= */
  const targets = () => S.sel.size ? [...S.sel] : S.open ? [S.open] : [];
  function dropItems(uids) {
    const idx = S.items.findIndex(x => uids.includes(x.uid)); S.items = S.items.filter(x => !uids.includes(x.uid)); S.count -= uids.length; uids.forEach(u => S.sel.delete(u));
    if (uids.includes(S.open)) { const nx = S.items[Math.min(idx, S.items.length - 1)]; S.open = 0; S.msg = null; renderList(); updBulk(); if (nx && !isMobile()) openMsg(nx.uid); else showZero(); } else { renderList(); updBulk(); }
  }
  async function moveTo(to, label, uids = targets()) {
    if (!uids.length) return; const from = S.cur;
    try { await api(to === 'delete' ? 'remove' : 'move', { folder: from, uids, to }); dropItems(uids); toast(`${uids.length > 1 ? uids.length + ' messages' : 'Message'} ${label}`); loadFolders().catch(() => {}); } catch (e) { fail(e); }
  }
  async function setFlag(flag, on, uids = targets()) {
    if (!uids.length) return;
    try { await api('flag', { folder: S.cur, uids, flag, on }); uids.forEach(u => { const m = S.items.find(x => x.uid === u); if (m) { m[flag] = on; updItem(m); } }); if (flag === 'seen') loadFolders().catch(() => {}); if (uids.includes(S.open) && flag === 'flagged' && S.msg) $('#read .rt').outerHTML = toolbar(); } catch (e) { fail(e); }
  }
  function moveMenu(anchor, uids) {
    const items = S.folders.filter(f => f.path !== S.cur).map(f => ({ icon: ROLEIC[f.role] || 'folder', label: f.name, fn: () => moveTo(f.path, 'moved to ' + esc(f.name), uids) }));
    menu(anchor, items);
  }
  async function download(i) {
    try { const a = S.msg.atts.find(x => x.i == i); toast('Downloading ' + esc(a.name) + '…', { ms: 1800 }); const r = await api('att', { folder: S.msg.folder, uid: S.msg.uid, i: +i }, true); const b = await r.blob();
      const u = URL.createObjectURL(b), l = document.createElement('a'); l.href = u; l.download = a.name; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); } catch (e) { fail(e); }
  }

  /* ================= compose ================= */
  const sigHTML = s => {
    if (!s || s.sigOn === false) return '';
    const name = s.name || 'Team Telebuck', LOGO = `<a href="https://telebuck.com" style="text-decoration:none;display:inline-block;margin:4px 0 6px"><img src="https://telebuck.com/assets/brand/logo-dark.png" alt="Telebuck" width="120" height="19" style="display:block;width:120px;height:auto;border:0"></a>`, lines = [...(s.role ? [`<span style="color:#6028F0;font-weight:600">${esc(s.role)}</span>`] : []), LOGO, [s.phone ? '📞 ' + esc(s.phone) : '', '✉ <a href="mailto:' + ME + '" style="color:#2457F4;text-decoration:none">' + ME + '</a>'].filter(Boolean).join(' &nbsp;·&nbsp; '), `🌐 <a href="${esc(s.web || 'https://telebuck.com')}" style="color:#2457F4;text-decoration:none">${esc((s.web || 'https://telebuck.com').replace(/^https?:\/\//, ''))}</a>`];
    const extra = s.sig ? `<div style="margin-top:6px;color:#666">${esc(s.sig).replace(/\n/g, '<br>')}</div>` : '';
    return `<table cellpadding="0" cellspacing="0" style="font-family:Segoe UI,Arial,sans-serif;font-size:13px;line-height:1.55;color:#333"><tr><td style="border-left:3px solid #7A16EE;padding:2px 0 2px 12px"><div style="font-size:15px;font-weight:700;color:#111">${esc(name)}</div>${lines.map(l => `<div>${l}</div>`).join('')}${extra}</td></tr></table>`;
  };
  const quoteHead = m => `<div style="border-top:1px solid #e1e1e1;padding-top:10px;margin-top:18px;color:#555;font-size:13px"><b>From:</b> ${esc(fmtAddr(m.from[0] || {}))}<br><b>Sent:</b> ${esc(dLong(m.date))}<br><b>To:</b> ${esc(m.to.map(fmtAddr).join(', '))}${m.cc.length ? `<br><b>Cc:</b> ${esc(m.cc.map(fmtAddr).join(', '))}` : ''}<br><b>Subject:</b> ${esc(m.subject)}</div>`;
  const pre = (p, s) => (new RegExp('^' + p + ':', 'i').test(s || '') ? s : `${p}: ${s || ''}`);
  const addrList = a => a.map(x => ({ address: x.address, name: x.name || '' }));
  const notMe = a => a.filter(x => x.address && x.address.toLowerCase() !== ME);

  async function compose(mode = 'new', m = S.msg, preset = {}) {
    if (S.cmp && S.cmp.dirty && !confirm('Discard the message you are writing?')) return;
    const st = S.settings, sig = sigHTML(st);
    const c = { mode, to: [], cc: [], bcc: [], subject: '', html: '', atts: [], brand: st.brand !== false && !!st.brandDefault !== false ? !!st.brand : false, dirty: false, ref: null };
    c.brand = !!st.brand;
    const q = m ? quoteHead(m) + `<blockquote style="margin:8px 0 0;padding-left:12px;border-left:3px solid #ddd">${clean(bodyHTML(m), true).body}</blockquote>` : '';
    if (mode === 'reply' || mode === 'all') {
      const from = m.replyTo.length ? m.replyTo : m.from; c.to = addrList(notMe(from).length ? notMe(from) : m.to);
      if (mode === 'all') { c.to = c.to.concat(addrList(notMe(m.to)).filter(x => !c.to.some(y => y.address === x.address))); c.cc = addrList(notMe(m.cc)).filter(x => !c.to.some(y => y.address === x.address)); }
      c.subject = pre('Re', m.subject); c.html = `<div><br></div><div><br></div>${sig ? `<div data-sig>${sig}</div>` : ''}${q}`;
      c.inReplyTo = m.messageId; c.references = [...(m.references || []), m.messageId].filter(Boolean).slice(-20); c.answer = { folder: m.folder, uid: m.uid };
    } else if (mode === 'fwd') {
      c.subject = pre('Fw', m.subject); c.html = `<div><br></div><div><br></div>${sig ? `<div data-sig>${sig}</div>` : ''}${q}`; c.fwd = m;
    } else if (mode === 'draft') {
      c.to = addrList(m.to); c.cc = addrList(m.cc); c.subject = m.subject; c.html = clean(bodyHTML(m), true).body; c.draftUid = m.uid;
    } else { c.to = preset.to || []; c.subject = preset.subject || ''; c.html = `<div><br></div><div><br></div>${sig ? `<div data-sig>${sig}</div>` : ''}`; }
    S.cmp = c; renderCompose();
    if (mode === 'fwd' && m.atts.length) {
      for (const a of m.atts) { try { const r = await api('att', { folder: m.folder, uid: m.uid, i: a.i }, true); const b = await r.blob(); await addFile(new File([b], a.name, { type: a.type || b.type })); } catch (e) { toast('Could not attach ' + esc(a.name), { err: true }); } }
    }
  }
  function chipRow(k, label) {
    return `<div class="row" data-row="${k}"><label for="in-${k}">${label}</label><div class="chips" data-k="${k}">${S.cmp[k].map((x, i) => chip(x, k, i)).join('')}<input id="in-${k}" data-k="${k}" autocomplete="off" spellcheck="false"><div class="ac"></div></div>${k === 'to' ? `<button class="tg" data-a="showCc">Cc</button><button class="tg" data-a="showBcc">Bcc</button>` : ''}</div>`;
  }
  const validA = a => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(a);
  const chip = (x, k, i) => `<span class="chip ${validA(x.address) ? '' : 'bad'}" title="${esc(x.address)}">${esc(x.name || x.address)}<button data-a="rmChip" data-k="${k}" data-i="${i}" aria-label="Remove">${ic('x')}</button></span>`;
  function renderCompose() {
    const c = S.cmp, rd = $('#read'); rd.classList.add('open');
    const ttl = { new: 'New message', reply: 'Reply', all: 'Reply all', fwd: 'Forward', draft: 'Draft' }[c.mode];
    rd.innerHTML = `<div class="rb" style="padding:12px"><div class="cmp" id="cmp">
      <div class="ch"><button class="ib only-m" data-a="cClose" aria-label="Close">${ic('back')}</button><button class="send" data-a="cSend" title="Send (Ctrl+Enter)">${ic('sent')} Send</button><span class="ttl">${ttl}</span><span class="st" id="cst"></span>
        <button class="ib" data-a="cAttach" title="Attach files">${ic('clip')}</button><button class="ib hide-m" data-a="cPop" title="Pop out">${ic(c.pop ? 'shrink' : 'expand')}</button><button class="ib" data-a="cDraft" title="Save draft">${ic('drafts')}</button><button class="ib" data-a="cDiscard" title="Discard">${ic('trash')}</button></div>
      <div class="row"><label>From</label><div style="padding-top:7px;font-size:13.5px"><b>${esc(S.settings.name || 'Telebuck')}</b> &lt;${esc(ME)}&gt;</div></div>
      ${chipRow('to', 'To')}${c.cc.length || c.showCc ? chipRow('cc', 'Cc') : ''}${c.bcc.length || c.showBcc ? chipRow('bcc', 'Bcc') : ''}
      <div class="row"><input class="sj" id="csj" placeholder="Add a subject" value="${esc(c.subject)}" maxlength="250"></div>
      <div class="tb" id="ctb">
        <select data-cmd="fontSize" title="Size"><option value="2">Small</option><option value="3" selected>Normal</option><option value="4">Large</option><option value="5">Huge</option></select>
        <button class="ib" data-cmd="bold" title="Bold (Ctrl+B)">${ic('bold')}</button><button class="ib" data-cmd="italic" title="Italic (Ctrl+I)">${ic('italic')}</button><button class="ib" data-cmd="underline" title="Underline (Ctrl+U)">${ic('under')}</button><button class="ib hide-m" data-cmd="strikeThrough" title="Strikethrough">${ic('strike')}</button>
        <input type="color" data-cmd="foreColor" value="#6028F0" title="Text colour"><i class="sep"></i>
        <button class="ib" data-cmd="insertUnorderedList" title="Bullets">${ic('ul')}</button><button class="ib" data-cmd="insertOrderedList" title="Numbering">${ic('ol')}</button><button class="ib hide-m" data-cmd="formatBlock" data-v="blockquote" title="Quote">${ic('quote')}</button>
        <button class="ib hide-m" data-cmd="justifyLeft" title="Align left">${ic('alignL')}</button><button class="ib hide-m" data-cmd="justifyCenter" title="Center">${ic('alignC')}</button><button class="ib" data-cmd="link" title="Insert link">${ic('link')}</button><button class="ib hide-m" data-cmd="removeFormat" title="Clear formatting">${ic('eraser')}</button>
        <label class="sw ${c.brand ? 'on' : ''}" data-a="cBrand" title="Send with the Telebuck letterhead (logo header + footer)"><i></i>Letterhead</label>
      </div>
      <div class="edw" id="edw"><div class="lhp ${c.brand ? 'on' : ''}"><i></i><img src="/_a/logo-dark.svg" alt="Telebuck"></div><div class="ed" id="ed" contenteditable="true" spellcheck="true" data-ph="Write your message…" role="textbox" aria-multiline="true"></div><div class="drop" id="drop">Drop files to attach</div></div>
      <div class="cats" id="cats"></div>
      <input type="file" id="cfile" multiple hidden>
    </div></div>`;
    if (c.pop) $('#cmp').classList.add('pop');
    const ed = $('#ed'); ed.innerHTML = c.html; renderAtts();
    const focusEl = c.mode === 'new' && !c.to.length ? $('#in-to') : ed; focusEl.focus();
    if (focusEl === ed) { const r = document.createRange(); r.setStart(ed, 0); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
    ed.addEventListener('input', () => { c.dirty = true; });
    $('#csj').addEventListener('input', e => { c.subject = e.target.value; c.dirty = true; });
    ed.addEventListener('paste', e => { const h = e.clipboardData.getData('text/html'); if (h) { e.preventDefault(); document.execCommand('insertHTML', false, clean(h, true).body); } });
    const edw = $('#edw'); ['dragenter', 'dragover'].forEach(t => edw.addEventListener(t, e => { if ([...e.dataTransfer.types].includes('Files')) { e.preventDefault(); $('#drop').classList.add('on'); } }));
    ['dragleave', 'drop'].forEach(t => edw.addEventListener(t, e => { $('#drop').classList.remove('on'); if (t === 'drop' && e.dataTransfer.files.length) { e.preventDefault(); [...e.dataTransfer.files].forEach(addFile); } }));
    $('#cfile').addEventListener('change', e => { [...e.target.files].forEach(addFile); e.target.value = ''; });
    $('#ctb').addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); });
    $('#ctb').addEventListener('click', e => { const b = e.target.closest('button[data-cmd]'); if (!b) return; ed.focus(); const cmd = b.dataset.cmd;
      if (cmd === 'link') { const u = prompt('Link address (https://…)', 'https://'); if (u && /^(https?:|mailto:)/i.test(u.trim())) document.execCommand('createLink', false, u.trim()); }
      else document.execCommand(cmd, false, b.dataset.v || null); c.dirty = true; tbState(); });
    $('#ctb').addEventListener('change', e => { const t = e.target; if (t.dataset.cmd) { ed.focus(); document.execCommand(t.dataset.cmd, false, t.value); c.dirty = true; } });
    document.addEventListener('selectionchange', tbState);
    wireChips();
    clearInterval(c.auto); c.auto = setInterval(() => { if (S.cmp === c && c.dirty && !c.saving && !c.sending) saveDraft(true); }, 1000); // saved to Drafts every second
  }
  function tbState() { if (!$('#ctb')) return; ['bold', 'italic', 'underline', 'strikeThrough', 'insertUnorderedList', 'insertOrderedList'].forEach(k => { const b = $(`#ctb [data-cmd="${k}"]`); if (b) { try { b.classList.toggle('on', document.queryCommandState(k)); } catch (e) {} } }); }
  function wireChips() {
    $$('#cmp .chips input').forEach(inp => {
      const k = inp.dataset.k, ac = inp.parentElement.querySelector('.ac'); let hits = [], hi = 0;
      const commit = v => { (v || inp.value).split(/[,;\s]+/).map(s => s.trim()).filter(Boolean).forEach(s => { const mm = s.match(/^(.*)<([^>]+)>$/); const a = (mm ? mm[2] : s).trim(); if (!S.cmp[k].some(x => x.address.toLowerCase() === a.toLowerCase())) S.cmp[k].push({ address: a, name: mm ? mm[1].trim().replace(/^"|"$/g, '') : (contacts[a.toLowerCase()] || {}).n || '' }); }); inp.value = ''; S.cmp.dirty = true; refreshChips(k); };
      const pick = h => { if (!S.cmp[k].some(x => x.address === h.a)) S.cmp[k].push({ address: h.a, name: h.n }); inp.value = ''; ac.classList.remove('on'); S.cmp.dirty = true; refreshChips(k); };
      const show = () => { const v = inp.value.trim().toLowerCase(); if (!v) { ac.classList.remove('on'); return; }
        hits = Object.entries(contacts).filter(([a, c]) => a.includes(v) || (c.n || '').toLowerCase().includes(v)).sort((a, b) => b[1].c - a[1].c).slice(0, 7).map(([a, c]) => ({ a, n: c.n })); hi = 0;
        ac.innerHTML = hits.map((h, i) => `<div data-i="${i}" class="${i === hi ? 'on' : ''}">${avatar(h.n, h.a)}<span>${esc(h.n || h.a)}<small>${esc(h.a)}</small></span></div>`).join(''); ac.classList.toggle('on', hits.length > 0); };
      inp.addEventListener('input', show);
      inp.addEventListener('keydown', e => {
        if (ac.classList.contains('on') && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); hi = (hi + (e.key === 'ArrowDown' ? 1 : hits.length - 1)) % hits.length; $$('div', ac).forEach((d, i) => d.classList.toggle('on', i === hi)); return; }
        if (e.key === 'Enter' || e.key === ',' || e.key === ';' || (e.key === 'Tab' && inp.value.trim())) { if (ac.classList.contains('on') && hits[hi] && e.key !== ',' && e.key !== ';') { e.preventDefault(); pick(hits[hi]); } else if (inp.value.trim()) { e.preventDefault(); commit(); } }
        if (e.key === 'Backspace' && !inp.value && S.cmp[k].length) { S.cmp[k].pop(); refreshChips(k); }
      });
      inp.addEventListener('blur', () => setTimeout(() => { ac.classList.remove('on'); if (inp.value.trim()) commit(); }, 160));
      inp.addEventListener('paste', e => { const t = e.clipboardData.getData('text'); if (/[,;\s]/.test(t.trim())) { e.preventDefault(); commit(t); } });
      ac.addEventListener('mousedown', e => { const d = e.target.closest('[data-i]'); if (d) { e.preventDefault(); pick(hits[d.dataset.i]); } });
    });
  }
  function refreshChips(k) { const box = $(`#cmp .chips[data-k="${k}"]`); if (!box) return; $$('.chip', box).forEach(x => x.remove()); box.insertAdjacentHTML('afterbegin', S.cmp[k].map((x, i) => chip(x, k, i)).join('')); box.querySelector('input').focus(); }
  const MAXATT = 3.1 * 1048576;
  function addFile(f) {
    return new Promise(res => { const c = S.cmp; if (!c) return res();
      const used = c.atts.reduce((s, a) => s + a.size, 0); if (used + f.size > MAXATT) { toast(`“${esc(f.name)}” is too big — attachments are limited to 3 MB per email.`, { err: true }); return res(); }
      const r = new FileReader(); r.onload = () => { c.atts.push({ name: f.name, type: f.type || 'application/octet-stream', size: f.size, data: String(r.result).split(',')[1] || '' }); c.dirty = true; renderAtts(); res(); }; r.onerror = () => res(); r.readAsDataURL(f); });
  }
  function renderAtts() { const el = $('#cats'); if (!el || !S.cmp) return; el.innerHTML = S.cmp.atts.map((a, i) => `<span class="cat">${ic('clip')}<b>${esc(a.name)}</b><small>${fmtSize(a.size)}</small><button class="ib" style="width:24px;height:24px" data-a="rmAtt" data-i="${i}" aria-label="Remove">${ic('x')}</button></span>`).join(''); }
  function payload() {
    const c = S.cmp, ed = $('#ed'); ['to', 'cc', 'bcc'].forEach(k => { const i = $(`#in-${k}`); if (i && i.value.trim()) { i.value.split(/[,;\s]+/).filter(Boolean).forEach(a => c[k].push({ address: a.trim(), name: '' })); i.value = ''; } });
    return { to: c.to.map(fmtAddr), cc: c.cc.map(fmtAddr), bcc: c.bcc.map(fmtAddr), subject: c.subject, html: ed.innerHTML, text: ed.innerText, attachments: c.atts.map(a => ({ name: a.name, type: a.type, data: a.data })), brand: c.brand, inReplyTo: c.inReplyTo, references: c.references, answer: c.answer, draftUid: c.draftUid };
  }
  async function send() {
    const c = S.cmp; if (!c || c.sending) return; const p = payload();
    if (!p.to.length && !p.cc.length && !p.bcc.length) { toast('Add at least one recipient.', { err: true }); $('#in-to').focus(); return; }
    const bad = [...c.to, ...c.cc, ...c.bcc].find(x => !validA(x.address)); if (bad) { toast(`“${esc(bad.address)}” doesn't look like an email address.`, { err: true }); return; }
    if (!p.subject.trim() && !confirm('Send without a subject?')) return;
    c.sending = true; const b = $('[data-a=cSend]'); b.disabled = true; b.innerHTML = '<span class="spin"></span> Sending…';
    if (c.saveP) await c.saveP.catch(() => {}); p.draftUid = c.draftUid;
    try { await api('send', p); learn(c.to); learn(c.cc); clearInterval(c.auto); S.cmp = null; toast('✓ Message sent'); afterCompose(); if (['sent', 'drafts'].includes(curF().role)) loadList(); loadFolders().catch(() => {}); }
    catch (e) { fail(e); c.sending = false; b.disabled = false; b.innerHTML = ic('sent') + ' Send'; }
  }
  async function saveDraft(auto) {
    const c = S.cmp; if (!c) return; if (c.saveP) await c.saveP.catch(() => {}); if (S.cmp !== c || c.sending) return;
    c.saving = true; c.dirty = false; const st = $('#cst'); if (!auto && st) st.textContent = 'Saving…';
    let done; c.saveP = new Promise(r => { done = r; });
    try { const r = await api('draft', payload()); c.draftUid = r.uid || c.draftUid; if (st) st.textContent = 'Draft saved ' + new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' }); if (!auto) toast('Draft saved'); if (curF().role === 'drafts') loadList({ keep: true }); }
    catch (e) { c.dirty = true; if (st) st.textContent = ''; if (!auto) fail(e); } c.saving = false; done(); c.saveP = null;
  }
  function closeCompose(silent) { if (!S.cmp) return; clearInterval(S.cmp.auto); S.cmp = null; if (!silent) afterCompose(); }
  function afterCompose() { if (S.msg && S.open) renderMsg(); else showZero(); if (isMobile() && !S.open) $('#read').classList.remove('open'); }

  /* ================= settings ================= */
  async function loadSettings() { try { S.settings = await api('settings'); } catch (e) { S.settings = {}; } }
  function openSettings() {
    const s = S.settings, notif = 'Notification' in window ? Notification.permission : 'unsupported';
    const m = modal('Settings', `<div class="mb">
      <div class="full" style="font-weight:600">Signature &amp; identity</div>
      <label>Your name<input name="name" value="${esc(s.name || '')}" placeholder="Mohit Sanjay Rajput" maxlength="80"></label>
      <label>Role / title<input name="role" value="${esc(s.role || '')}" placeholder="Founder &amp; CEO" maxlength="80"></label>
      <label>Phone<input name="phone" value="${esc(s.phone || '')}" placeholder="+91 …" maxlength="40"></label>
      <label>Website<input name="web" value="${esc(s.web || 'https://telebuck.com')}" maxlength="100"></label>
      <label class="full">Extra signature line(s)<textarea name="sig" maxlength="4000" placeholder="e.g. Websites · ERP · CRM · Mobile apps">${esc(s.sig || '')}</textarea></label>
      <label class="full">Letterhead footer text<input name="footer" value="${esc(s.footer || '')}" placeholder="Telebuck · Websites, ERP, CRM, internal tools & mobile apps" maxlength="300"></label>
      <label class="sw ${s.sigOn !== false ? 'on' : ''}" data-t="sigOn" style="margin:0"><i></i>Add signature to new messages and replies</label>
      <label class="sw ${s.brand ? 'on' : ''}" data-t="brand" style="margin:0"><i></i>Use Telebuck letterhead by default</label>
      <div class="full"><div style="font-size:12.5px;color:var(--mu);margin-bottom:6px">Signature preview</div><div class="pv" id="pv"></div></div>
      <div class="full" style="font-weight:600;margin-top:6px">Appearance &amp; alerts</div>
      <label>Theme<select name="theme"><option value="black">Black (default)</option><option value="light">Light</option><option value="system">Match system</option></select></label>
      <label>New-mail sound<select name="sound"><option value="1">On</option><option value="0">Off</option></select></label>
      <div class="full" style="font-size:13px;color:var(--mu)">Desktop notifications: <b>${notif}</b> ${notif === 'default' ? '<button class="btn" data-a="notify" style="height:30px;margin-left:8px">Enable</button>' : ''}</div>
    </div>`, `<button class="btn" data-x>Cancel</button><button class="btn p" data-save>Save</button>`);
    const el = m.el, tg = { sigOn: s.sigOn !== false, brand: !!s.brand };
    el.querySelector('[name=theme]').value = LS.get('theme', 'black') === 'dark' ? 'black' : LS.get('theme', 'black'); el.querySelector('[name=sound]').value = LS.get('sound', 1) ? '1' : '0';
    const val = () => { const o = { ...tg }; $$('input[name],textarea[name]', el).forEach(i => o[i.name] = i.value.trim()); return o; };
    const pv = () => { $('#pv', el).innerHTML = sigHTML({ ...val(), sigOn: true }); }; pv();
    el.addEventListener('input', pv);
    $$('.sw[data-t]', el).forEach(w => w.addEventListener('click', e => { e.preventDefault(); tg[w.dataset.t] = !tg[w.dataset.t]; w.classList.toggle('on', tg[w.dataset.t]); }));
    el.querySelector('[data-save]').addEventListener('click', async () => {
      LS.set('theme', el.querySelector('[name=theme]').value); LS.set('sound', el.querySelector('[name=sound]').value === '1'); applyTheme();
      try { S.settings = await api('saveSettings', val()); toast('Settings saved'); m.close(); } catch (e) { fail(e); }
    });
  }
  function shortcuts() {
    modal('Keyboard shortcuts', `<div class="mb"><div class="kbd full">${[['N', 'New message'], ['R', 'Reply'], ['A', 'Reply all'], ['F', 'Forward'], ['E', 'Archive'], ['Del / #', 'Delete'], ['U', 'Mark unread'], ['S', 'Flag / unflag'], ['J / K', 'Next / previous message'], ['/', 'Search'], ['Ctrl + Enter', 'Send'], ['Esc', 'Close menu / back']].map(([k, d]) => `<span><kbd>${k}</kbd></span><span>${d}</span>`).join('')}</div></div>`);
  }

  /* ================= live new-mail ================= */
  let chime = null;
  function ding() { if (!LS.get('sound', 1)) return; try { chime = chime || new (window.AudioContext || window.webkitAudioContext)(); const t = chime.currentTime; [880, 1318].forEach((f, i) => { const o = chime.createOscillator(), g = chime.createGain(); o.frequency.value = f; o.type = 'sine'; g.gain.setValueAtTime(0.0001, t + i * .12); g.gain.exponentialRampToValueAtTime(0.12, t + i * .12 + .02); g.gain.exponentialRampToValueAtTime(0.0001, t + i * .12 + .35); o.connect(g).connect(chime.destination); o.start(t + i * .12); o.stop(t + i * .12 + .4); }); } catch (e) {} }
  async function poll() {
    try {
      const r = await api('poll', { since: S.uidNext });
      if (S.uidNext && r.fresh.length) {
        const f = r.fresh[r.fresh.length - 1], n = r.fresh.length;
        ding(); toast(`${ic('mail')} <b>${esc(who(f.from[0]))}</b>: ${esc(f.subject || '(no subject)')}${n > 1 ? ` (+${n - 1} more)` : ''}`, { action: 'Open', fn: () => { goFolder(role('inbox')).then(() => openMsg(f.uid)); }, ms: 8000 });
        if ('Notification' in window && Notification.permission === 'granted' && document.visibilityState !== 'visible') { try { const no = new Notification(who(f.from[0]) || 'New mail', { body: f.subject || '(no subject)', icon: '/_a/mark.png', tag: 'tbm' }); no.onclick = () => { focus(); goFolder(role('inbox')).then(() => openMsg(f.uid)); no.close(); }; } catch (e) {} }
      }
      // keep the open list in sync (new mail, or deletes from another device) without a page reload
      if (S.uidNext && (r.fresh.length || (S.inboxN != null && S.inboxN !== r.messages)) && S.cur === role('inbox') && !S.q && !S.page && !document.querySelector('.it.sel,.bulk.on')) await loadList({ keep: true });
      if (S.uidNext && r.fresh.length) loadFolders().catch(() => {});
      S.inboxN = r.messages; S.uidNext = r.uidNext; const ib = S.folders.find(x => x.role === 'inbox'); if (ib && ib.unseen !== r.unseen) { ib.unseen = r.unseen; renderFolders(); }
    } catch (e) {}
  }
  // one live loop every 2s: new mail appears instantly, and a freeze (423) or sign-out (401) locks the page at once
  let pollT = 0; const schedulePoll = () => { clearTimeout(pollT); pollT = setTimeout(async () => { await poll(); schedulePoll(); }, document.visibilityState === 'visible' ? 2000 : 5000); };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { poll(); schedulePoll(); } });

  /* ================= navigation ================= */
  async function goFolder(p) { if (!p) return; if (S.cmp && S.cmp.dirty && !confirm('Discard the message you are writing?')) return; closeCompose(true); S.cur = p; S.q = ''; $('#q').value = ''; $('#sb').classList.remove('has'); S.open = 0; S.msg = null; renderFolders(); showZero(); $('#nav').classList.remove('open'); await loadList(); }
  function step(d) { const i = S.items.findIndex(x => x.uid === S.open); const n = S.items[i < 0 ? 0 : i + d]; if (n) { openMsg(n.uid); const el = $(`.it[data-uid="${n.uid}"]`); if (el) el.scrollIntoView({ block: 'nearest' }); } }
  let qT = 0; $('#q').addEventListener('input', e => { $('#sb').classList.toggle('has', !!e.target.value); clearTimeout(qT); qT = setTimeout(() => { S.q = e.target.value.trim(); loadList(); }, 380); });
  $('#q').addEventListener('keydown', e => { if (e.key === 'Escape') { e.target.value = ''; e.target.dispatchEvent(new Event('input')); e.target.blur(); } });

  /* ================= event delegation ================= */
  document.addEventListener('click', async e => {
    const t = e.target.closest('[data-a]'); const it = e.target.closest('.it');
    if (it && (!t || t.dataset.a === 'ck')) {
      const uid = +it.dataset.uid;
      if ((t && t.dataset.a === 'ck') || e.ctrlKey || e.metaKey || S.sel.size) { S.sel.has(uid) ? S.sel.delete(uid) : S.sel.add(uid); it.classList.toggle('ckd', S.sel.has(uid)); updBulk(); return; }
      return openMsg(uid);
    }
    if (!t) return; const a = t.dataset.a, uid = it ? +it.dataset.uid : 0;
    switch (a) {
      case 'nav': $('#nav').classList.toggle('open'); break;
      case 'folder': goFolder(t.dataset.p); break;
      case 'new': $('#nav').classList.remove('open'); compose('new', null); break;
      case 'refresh': { const b = $('[data-a=refresh]'); b && (b.innerHTML = '<span class="spin"></span>'); try { await loadFolders(); await loadList({ keep: false }); await poll(); } catch (er) { fail(er); } b && (b.innerHTML = ic('refresh')); break; }
      case 'theme': { const dark = document.documentElement.dataset.theme === 'dark'; LS.set('theme', dark ? 'light' : 'black'); applyTheme(); break; }
      case 'notify': if ('Notification' in window) { const p = await Notification.requestPermission(); toast(p === 'granted' ? 'Desktop notifications on' : 'Notifications are blocked in this browser'); } break;
      case 'settings': openSettings(); break;
      case 'me': menu(t, [{ info: `<b style="color:var(--fg)">${esc(ME)}</b><br>Signed in · session until ${esc(new Date(BOOT.exp || Date.now()).toLocaleDateString([], { day: 'numeric', month: 'short' }))}` }, '-', { icon: 'gear', label: 'Settings', fn: openSettings }, { icon: 'keyboard', label: 'Keyboard shortcuts', fn: shortcuts }, { icon: document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon', label: 'Toggle theme', fn: () => { LS.set('theme', document.documentElement.dataset.theme === 'dark' ? 'light' : 'black'); applyTheme(); } }, '-', { icon: 'logout', label: 'Sign out', fn: async () => { try { await api('logout'); } catch (er) {} location.replace('/'); } }]); break;
      case 'qx': $('#q').value = ''; $('#q').dispatchEvent(new Event('input')); break;
      case 'filter': $$('.tab').forEach(x => x.classList.toggle('on', x === t)); S.filter = t.dataset.f; loadList(); break;
      case 'selall': if (S.sel.size === S.items.length) S.sel.clear(); else S.items.forEach(x => S.sel.add(x.uid)); renderList(); updBulk(); break;
      case 'more': S.loading = true; t.innerHTML = '<span class="spin"></span>'; loadList({ more: true, keep: true }).finally(() => S.loading = false); break;
      case 'bread': setFlag('seen', true, [...S.sel]); break; case 'bunread': setFlag('seen', false, [...S.sel]); break;
      case 'bflag': setFlag('flagged', !S.items.filter(x => S.sel.has(x.uid)).every(x => x.flagged), [...S.sel]); break;
      case 'barch': moveTo('archive', 'archived', [...S.sel]); break; case 'bjunk': moveTo('junk', 'moved to Junk', [...S.sel]); break;
      case 'bdel': moveTo('delete', curF().role === 'trash' ? 'deleted permanently' : 'deleted', [...S.sel]); break;
      case 'bmove': moveMenu(t, [...S.sel]); break; case 'bclear': S.sel.clear(); renderList(); updBulk(); break;
      case 'qdel': e.stopPropagation(); moveTo('delete', 'deleted', [uid]); break;
      case 'qflag': { e.stopPropagation(); const m = S.items.find(x => x.uid === uid); setFlag('flagged', !m.flagged, [uid]); break; }
      case 'qread': { e.stopPropagation(); const m = S.items.find(x => x.uid === uid); setFlag('seen', !m.seen, [uid]); break; }
      case 'back': S.open = 0; S.msg = null; $('#read').classList.remove('open'); $$('.it.on').forEach(x => x.classList.remove('on')); break;
      case 'reply': S.msg && compose('reply'); break; case 'replyAll': S.msg && compose('all'); break; case 'forward': S.msg && compose('fwd'); break;
      case 'archive': moveTo('archive', 'archived', [S.open]); break; case 'delete': moveTo('delete', curF().role === 'trash' ? 'deleted permanently' : 'deleted', [S.open]); break;
      case 'junk': moveTo('junk', 'moved to Junk', [S.open]); break; case 'notjunk': moveTo('inbox', 'moved to Inbox', [S.open]); break;
      case 'moveOne': moveMenu(t, [S.open]); break;
      case 'unread': await setFlag('seen', false, [S.open]); break;
      case 'flagOne': { const m = S.items.find(x => x.uid === S.open) || {}; setFlag('flagged', !m.flagged, [S.open]); break; }
      case 'print': { const w = $('#mbody iframe'); if (w) { try { w.contentWindow.print(); } catch (er) { print(); } } break; }
      case 'msgMore': menu(t, [{ icon: 'mailOpen', label: 'Mark as read', fn: () => setFlag('seen', true, [S.open]) }, { icon: 'image', label: 'Show pictures', fn: () => { S.msg._img = true; renderMsg(); } }, { icon: 'drafts', label: 'View source text', fn: () => modal('Message text', `<div class="mb"><pre class="full" style="white-space:pre-wrap;font:12.5px ui-monospace,Consolas,monospace">${esc(S.msg.text || '(HTML only)')}</pre></div>`) }, { icon: 'print', label: 'Print', fn: () => $('#mbody iframe') && $('#mbody iframe').contentWindow.print() }]); break;
      case 'showImg': S.msg._img = true; renderMsg(); break;
      case 'trustImg': { const s = ((S.msg.from[0] || {}).address || '').toLowerCase(); S.imgOk.add(s); LS.set('imgOk', [...S.imgOk]); renderMsg(); break; }
      case 'att': download(t.dataset.i); break;
      case 'showCc': S.cmp.showCc = true; S.cmp.html = $('#ed').innerHTML; renderCompose(); $('#in-cc').focus(); break;
      case 'showBcc': S.cmp.showBcc = true; S.cmp.html = $('#ed').innerHTML; renderCompose(); $('#in-bcc').focus(); break;
      case 'rmChip': S.cmp[t.dataset.k].splice(+t.dataset.i, 1); S.cmp.dirty = true; refreshChips(t.dataset.k); break;
      case 'rmAtt': S.cmp.atts.splice(+t.dataset.i, 1); renderAtts(); break;
      case 'cAttach': $('#cfile').click(); break;
      case 'cPop': S.cmp.pop = !S.cmp.pop; $('#cmp').classList.toggle('pop', S.cmp.pop); t.innerHTML = ic(S.cmp.pop ? 'shrink' : 'expand'); break;
      case 'cBrand': e.preventDefault(); S.cmp.brand = !S.cmp.brand; t.classList.toggle('on', S.cmp.brand); $('.lhp').classList.toggle('on', S.cmp.brand); break;
      case 'cSend': send(); break; case 'cDraft': saveDraft(); break;
      case 'cClose': if (S.cmp.dirty) await saveDraft(true); closeCompose(); break;
      case 'cDiscard': { if (!confirm('Discard this message?')) break; const cc = S.cmp; cc.sending = true; if (cc.saveP) await cc.saveP.catch(() => {}); const du = cc.draftUid; closeCompose(); if (du && role('drafts')) { try { await api('remove', { folder: role('drafts'), uids: [du] }); if (curF().role === 'drafts') loadList(); } catch (er) {} } toast('Draft discarded'); break; }
    }
  });
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && S.cmp) { e.preventDefault(); return send(); }
    if (e.key === 'Escape') { if (menuEl) return closeMenu(); const mk = $('.mask'); if (mk) return mk.remove(); if ($('#nav').classList.contains('open')) return $('#nav').classList.remove('open'); if (isMobile() && S.open && !S.cmp) return $('[data-a=back]') && $('[data-a=back]').click(); }
    const tg = e.target; if (tg.closest('input,textarea,select,[contenteditable=true]') || e.ctrlKey || e.metaKey || e.altKey || $('.mask')) return;
    const k = e.key; const map = { n: () => compose('new', null), r: () => S.msg && compose('reply'), a: () => S.msg && compose('all'), f: () => S.msg && compose('fwd'), e: () => S.open && moveTo('archive', 'archived', [S.open]), Delete: () => targets().length && moveTo('delete', 'deleted'), '#': () => targets().length && moveTo('delete', 'deleted'), u: () => S.open && setFlag('seen', false, [S.open]), s: () => { const m = S.items.find(x => x.uid === S.open); if (m) setFlag('flagged', !m.flagged, [S.open]); }, j: () => step(1), k: () => step(-1), ArrowDown: () => step(1), ArrowUp: () => step(-1), '/': () => $('#q').focus(), '?': shortcuts };
    if (map[k]) { e.preventDefault(); map[k](); }
  });
  $('#items').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList.contains('it')) openMsg(+e.target.dataset.uid); });
  addEventListener('beforeunload', e => { if (S.cmp && S.cmp.dirty) { e.preventDefault(); e.returnValue = ''; } });

  /* ================= boot ================= */
  showZero(); skeleton();
  (async () => {
    try { await Promise.all([loadFolders(), loadSettings()]); await loadList(); await poll(); schedulePoll(); }
    catch (e) { setConn(false); $('#items').innerHTML = `<div class="empty">${ic('junk')}<div><b style="color:var(--fg)">Couldn't reach the mail server</b><br>${esc(e.message)}</div><button class="more" data-a="refresh">Try again</button></div>`; schedulePoll(); }
  })();
})();
