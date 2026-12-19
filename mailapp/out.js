(() => {
  'use strict';
  /* ============ basics ============ */
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LS = { get: (k, d) => { try { const v = localStorage.getItem('tbs.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem('tbs.' + k, JSON.stringify(v)); } catch (e) {} } };
  const P = {send:"<path d=\"M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z\" /><path d=\"M20.7 3.3 9.34 14.66\" />",mail:"<path d=\"m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7\" /><rect x=\"2\" y=\"4\" width=\"20\" height=\"16\" rx=\"2\" />",users:"<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\" /><path d=\"M16 3.128a4 4 0 0 1 0 7.744\" /><path d=\"M22 21v-2a4 4 0 0 0-3-3.87\" /><circle cx=\"9\" cy=\"7\" r=\"4\" />",plus:"<path d=\"M5 12h14\" /><path d=\"M12 5v14\" />",upload:"<path d=\"M12 3v12\" /><path d=\"m17 8-5-5-5 5\" /><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" />",file:"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\" /><path d=\"M14 2v5a1 1 0 0 0 1 1h5\" /><path d=\"M8 13h2\" /><path d=\"M14 13h2\" /><path d=\"M8 17h2\" /><path d=\"M14 17h2\" />",clip:"<path d=\"m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551\" />",check:"<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"m16 9-5.5 5.5L8 12\" />",warn:"<path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\" /><path d=\"M12 9v4\" /><path d=\"M12 17h.01\" />",err:"<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"m15 9-6 6\" /><path d=\"m9 9 6 6\" />",clock:"<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"M12 6v6l4 2\" />",play:"<path d=\"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z\" />",pause:"<rect x=\"14\" y=\"3\" width=\"5\" height=\"18\" rx=\"1\" /><rect x=\"5\" y=\"3\" width=\"5\" height=\"18\" rx=\"1\" />",stop:"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" />",trash:"<path d=\"M10 11v6\" /><path d=\"M14 11v6\" /><path d=\"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6\" /><path d=\"M3 6h18\" /><path d=\"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2\" />",eye:"<path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\" /><circle cx=\"12\" cy=\"12\" r=\"3\" />",reply:"<path d=\"M20 18v-2a4 4 0 0 0-4-4H4\" /><path d=\"m9 17-5-5 5-5\" />",click:"<path d=\"M14 4.1 12 6\" /><path d=\"m5.1 8-2.9-.8\" /><path d=\"m6 12-1.9 2\" /><path d=\"M7.2 2.2 8 5.1\" /><path d=\"M9.037 9.69a.498.498 0 0 1 .653-.653l11 4.5a.5.5 0 0 1-.074.949l-4.349 1.041a1 1 0 0 0-.74.739l-1.04 4.35a.5.5 0 0 1-.95.074z\" />",bounce:"<path d=\"M22 12.532V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8.792\" /><path d=\"m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7\" /><path d=\"m16.5 16.5 5 5\" /><path d=\"m21.5 16.5-5 5\" />",back:"<path d=\"m15 18-6-6 6-6\" />",x:"<path d=\"M18 6 6 18\" /><path d=\"m6 6 12 12\" />",refresh:"<path d=\"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8\" /><path d=\"M21 3v5h-5\" /><path d=\"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16\" /><path d=\"M8 16H3v5\" />",shuffle:"<path d=\"m18 14 4 4-4 4\" /><path d=\"m18 2 4 4-4 4\" /><path d=\"M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22\" /><path d=\"M2 6h1.972a4 4 0 0 1 3.6 2.2\" /><path d=\"M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45\" />",cal:"<path d=\"M16 2v3\" /><path d=\"M17 15.5v1.7l1 .625\" /><path d=\"M21 8.936V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.935\" /><path d=\"M3 9h9.873\" /><path d=\"M8 2v3\" /><circle cx=\"17\" cy=\"17\" r=\"5\" />",dl:"<path d=\"M12 15V3\" /><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" /><path d=\"m7 10 5 5 5-5\" />",server:"<rect width=\"20\" height=\"8\" x=\"2\" y=\"2\" rx=\"2\" ry=\"2\" /><rect width=\"20\" height=\"8\" x=\"2\" y=\"14\" rx=\"2\" ry=\"2\" /><line x1=\"6\" x2=\"6.01\" y1=\"6\" y2=\"6\" /><line x1=\"6\" x2=\"6.01\" y1=\"18\" y2=\"18\" />",key:"<path d=\"M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z\" /><circle cx=\"16.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\" />",test:"<path d=\"M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2\" /><path d=\"M6.453 15h11.094\" /><path d=\"M8.5 2h7\" />",logout:"<path d=\"m16 17 5-5-5-5\" /><path d=\"M21 12H9\" /><path d=\"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4\" />",moon:"<path d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\" />",sun:"<circle cx=\"12\" cy=\"12\" r=\"4\" /><path d=\"M12 2v2\" /><path d=\"M12 20v2\" /><path d=\"m4.93 4.93 1.41 1.41\" /><path d=\"m17.66 17.66 1.41 1.41\" /><path d=\"M2 12h2\" /><path d=\"M20 12h2\" /><path d=\"m6.34 17.66-1.41 1.41\" /><path d=\"m19.07 4.93-1.41 1.41\" />",info:"<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"M12 16v-4\" /><path d=\"M12 8h.01\" />",wand:"<path d=\"m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72\" /><path d=\"m14 7 3 3\" /><path d=\"M5 6v4\" /><path d=\"M19 14v4\" /><path d=\"M10 2v2\" /><path d=\"M7 8H3\" /><path d=\"M21 16h-4\" /><path d=\"M11 3H9\" />",chart:"<path d=\"M3 3v16a2 2 0 0 0 2 2h16\" /><path d=\"M18 17V9\" /><path d=\"M13 17V5\" /><path d=\"M8 17v-3\" />",};
  Object.assign(P, {
    dash: '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
    pen: '<path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z"/>',
    pulse: '<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>',
    layers: '<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"/><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"/>',
    inbox: '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
    plug: '<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/>',
    sliders: '<line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/>',
    menu: '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>',
    ext: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>'
  });
  const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ''}</svg>`;
  const fmtSize = n => n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(0) + ' KB' : (n / 1048576).toFixed(1) + ' MB';
  const fmtT = t => t ? new Date(t).toLocaleString([], { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '—';
  const clock = t => t ? new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }) : '';
  const dur = ms => { ms = Math.max(0, ms | 0); const s = Math.round(ms / 1000); if (s < 60) return s + 's'; const m = Math.floor(s / 60); if (m < 60) return m + 'm ' + String(s % 60).padStart(2, '0') + 's'; const h = Math.floor(m / 60); if (h < 48) return h + 'h ' + String(m % 60).padStart(2, '0') + 'm'; return Math.round(h / 24) + ' days'; };
  const cd = ms => { const s = Math.max(0, Math.round(ms / 1000)); return s >= 3600 ? dur(ms) : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const nf = n => Number(n || 0).toLocaleString();
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  const isoFix = s => String(s).replace(/\d{4}-\d\d-\d\dT[\d:.]+Z/g, x => fmtT(Date.parse(x)));
  const isHtml = s => /<(p|div|br|a|b|strong|i|em|ul|ol|li|table|span|h[1-6]|img)\b/i.test(s);
  const textToHtml = t => esc(t).split(/\r?\n\r?\n/).map(p => `<p style="margin:0 0 14px">${p.replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)\]'"])/g, '<a href="$1">$1</a>').replace(/\r?\n/g, '<br>')}</p>`).join('');
  const spin = s => { let t = String(s ?? ''), n = 0; while (/\{([^{}]*\|[^{}]*)\}/.test(t) && n++ < 50) t = t.replace(/\{([^{}]*\|[^{}]*)\}/g, (m, g) => g.split('|')[0]); return t; };
  const validEmail = a => /^[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[a-z]{2,}$/i.test(a);

  async function api(a, body = {}) {
    let r; try { r = await fetch('/api/mail/?a=' + a, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-TB': '1' }, body: JSON.stringify(body) }); }
    catch (e) { throw new Error('Network error — check your connection.'); }
    if (r.status === 401 || r.status === 423) { document.body.innerHTML = ''; location.reload(); throw new Error('Signed out'); }
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'Something went wrong'); return j;
  }
  const tick = () => fetch('/api/mail/?a=tick', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: '{}' }).catch(() => {});
  function toast(msg, kind = '') { let box = $('.toasts'); if (!box) { box = document.createElement('div'); box.className = 'toasts'; document.body.appendChild(box); }
    const t = document.createElement('div'); t.className = 'toast ' + kind; t.innerHTML = `<i></i><span>${msg}</span>`; box.appendChild(t); setTimeout(() => t.remove(), kind === 'er' ? 6500 : 4200); }
  const fail = e => toast(esc(e.message || e), 'er');
  function modal(html, wide) { const w = document.createElement('div'); w.className = 'mbg'; w.innerHTML = `<div class="modal ${wide ? 'wide' : ''}" role="dialog">${html}</div>`;
    document.body.appendChild(w); const close = () => { w.remove(); removeEventListener('keydown', k); }; const k = e => { if (e.key === 'Escape') close(); };
    addEventListener('keydown', k); w.addEventListener('mousedown', e => { if (e.target === w) close(); }); w.addEventListener('click', e => { if (e.target.closest('[data-x]')) close(); }); return { el: w, close }; }
  const busy = (b, on, label) => { if (!b) return; if (on) { b.dataset.l = b.innerHTML; b.disabled = true; b.innerHTML = `<span class="spin"></span>${label ? ' ' + label : ''}`; } else { b.disabled = false; if (b.dataset.l) b.innerHTML = b.dataset.l; } };
  const sw = (id, on, label) => `<label class="sw"><input type="checkbox" id="${id}" ${on ? 'checked' : ''}><span class="tk"></span>${label}</label>`;
  const pill = s => { const m = { running: ['ok live', 'Sending'], paused: ['wa', 'Paused'], done: ['', 'Finished'], stopped: ['', 'Stopped'] }[s] || ['', s]; return `<span class="pill ${m[0]}"><i></i>${m[1]}</span>`; };

  /* ============ defaults (Settings) ============ */
  const DEF = { pace: { min: 5, max: 120, random: true, hourly: 200, daily: 1500, window: { on: false, days: [1, 2, 3, 4, 5], from: '09:00', to: '19:00' } }, shuffle: true, trackOpen: false, trackClick: false, unsub: true, sig: true };
  const cfg = () => { const c = LS.get('cfg', {}); return { ...DEF, ...c, pace: { ...DEF.pace, ...(c.pace || {}), window: { ...DEF.pace.window, ...((c.pace || {}).window || {}) } } }; };
  const tzOff = -new Date().getTimezoneOffset();
  const avgGap = p => p.random === false ? p.min : p.min + (p.max - p.min) * 0.151;
  const gapTxt = s => s < 60 ? s + 's' : (s % 60 ? (s / 60).toFixed(1) + 'm' : s / 60 + 'm');

  /* ============ shell ============ */
  const S = { accts: null, camps: [], reps: [], timers: [], lastTick: 0 };
  const NAV = [['', 'dash', 'Dashboard'], ['compose', 'pen', 'Compose'], ['monitor', 'pulse', 'Monitor'], ['campaigns', 'layers', 'Campaigns'], ['replies', 'inbox', 'Replies']];
  const CONF = [['connection', 'plug', 'Connection'], ['settings', 'sliders', 'Settings']];
  const ni = ([h, i, t]) => `<a class="ni" href="#/${h}" data-r="${h}">${ic(i)}<span>${t}</span><span class="bd" hidden></span></a>`;
  document.getElementById('app').innerHTML = `<div class="shell">
    <nav class="nav" id="nav"><a class="brand" href="#/"><img src="/_a/mark.svg" alt=""><span><b>Telebuck Send</b><small>v2</small></span></a>
      ${NAV.map(ni).join('')}<div class="ng eb">Configuration</div>${CONF.map(ni).join('')}
      <div class="nf"><div style="min-width:0;flex:1"><div class="eb">Signed in</div><div class="tr" style="font-size:12.5px;color:var(--tx2)">${esc((window.__TB || {}).me || 'Telebuck')}</div></div><button class="btn ic gh" id="out" title="Sign out" aria-label="Sign out">${ic('logout')}</button></div></nav>
    <div class="main"><header class="top"><button class="btn ic gh navbtn" id="nb" aria-label="Menu">${ic('menu')}</button><div class="crumb" id="crumb"></div><span class="sp"></span><span id="livep"></span><a class="btn pr sm" href="#/compose">${ic('plus')}New campaign</a></header>
      <div class="view" id="view"></div>
      <footer class="foot"><span class="sig"><span></span>Telebuck Send · <b>Telebuck Technology Services</b></span><span>Human-paced outreach · random 5s–2m gaps · no tracking by default</span></footer></div></div>`;
  const V = () => $('#view');
  $('#out').onclick = async () => { try { await api('logout'); } catch (e) {} location.reload(); };
  const closeNav = () => { $('#nav').classList.remove('open'); const s = $('.scrim'); if (s) s.remove(); };
  $('#nb').onclick = () => { $('#nav').classList.add('open'); const s = document.createElement('div'); s.className = 'scrim'; s.onclick = closeNav; document.body.appendChild(s); };

  // watchdog (freeze / sign-out) + keep the sender moving while the console is open
  setInterval(async () => { try { const r = await fetch('/api/mail/?a=ping', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-TB': '1' }, body: '{}' }); if (r.status === 423 || r.status === 401) { document.body.innerHTML = ''; location.reload(); } } catch (e) {} }, 3000);
  const maybeTick = (force) => { const due = S.camps.some(c => c.status === 'running' && c.stats.next && c.stats.next < Date.now() + 4000); if ((force || due) && Date.now() - S.lastTick > 20000) { S.lastTick = Date.now(); tick(); } };
  setInterval(() => { if (S.camps.some(c => c.status === 'running')) maybeTick(Date.now() - S.lastTick > 60000); }, 5000);
  async function refreshNav() {
    try { S.camps = await api('o.list'); } catch (e) { return; }
    const run = S.camps.filter(c => c.status === 'running').length; const mb = $('[data-r="monitor"] .bd'); mb.hidden = !run; mb.textContent = run;
    $('#livep').innerHTML = run ? `<span class="pill ok live"><i></i>${run} sending</span>` : '';
    const reps = S.camps.reduce((s, c) => s + (c.stats.replied || 0), 0), rb = $('[data-r="replies"] .bd'); rb.hidden = !reps; rb.textContent = reps; rb.className = 'bd wa';
  }
  setInterval(refreshNav, 15000);

  async function route() {
    S.timers.forEach(t => clearInterval(t)); S.timers = []; closeNav();
    const h = location.hash.replace(/^#\/?/, ''), [r, arg] = h.split('/');
    $$('.ni').forEach(a => a.classList.toggle('on', a.dataset.r === (r || '')));
    $('#crumb').innerHTML = `<span class="dim">Send /</span> <b>${esc(([...NAV, ...CONF].find(n => n[0] === (r || '')) || NAV[0])[2])}</b>`;
    scrollTo(0, 0);
    try {
      if (!S.accts) S.accts = await api('o.accts').catch(() => []);
      await ({ '': vDash, compose: vCompose, monitor: vMonitor, campaigns: vCamps, replies: vReplies, connection: vConn, settings: vSettings }[r] || vDash)(arg);
    } catch (e) { fail(e); }
  }
  addEventListener('hashchange', route);
  const every = (fn, ms) => S.timers.push(setInterval(fn, ms));

  /* ============ Dashboard ============ */
  async function vDash() {
    V().innerHTML = `<section class="hero"><div class="eb">Telebuck Send · Outreach console</div><h1 class="disp">Send like a person,<br><em>not like a machine.</em></h1>
      <p class="lede">Write once, personalise every email, check each one before it leaves, then let Telebuck send them one by one with random, human-like gaps — from your own mailbox.</p>
      <div class="row wrap mt2"><a class="btn pr lg" href="#/compose">${ic('pen')}Compose a campaign</a><a class="btn lg" href="#/monitor">${ic('pulse')}Open monitor</a></div></section>
      <div class="g g4" id="kp">${'<div class="stat"><span class="lb">&nbsp;</span><div class="v">—</div></div>'.repeat(4)}</div>
      <div class="g gs mt"><div class="card"><div class="ch"><div><div class="eb">Last 14 days</div><h3 class="hs" style="margin-top:4px">Emails sent per day</h3></div><span class="mono dim" id="tot14"></span></div><div class="bars" id="bars"></div><div class="btw mt dim" style="font-size:11px" id="barsx"></div></div>
        <div class="card"><div class="ch"><div><div class="eb">Mailboxes</div><h3 class="hs" style="margin-top:4px">Sending from</h3></div><a class="btn sm" href="#/connection">${ic('plug')}Manage</a></div><div class="col" id="mbx"></div></div></div>
      <div class="mt2"><div class="btw" style="margin-bottom:12px"><h3 class="hm">Active campaigns</h3><a class="btn sm gh" href="#/campaigns">All campaigns ${ic('right')}</a></div><div class="g g3" id="act"></div></div>
      <div class="card mt2"><div class="eb" style="margin-bottom:16px">How sending works</div><div class="rules">
        <div class="rule"><span class="n">1</span><div><b>One at a time</b>Each email leaves on its own, never in a burst.</div></div>
        <div class="rule"><span class="n">2</span><div><b>Random gaps</b>5 s to 2 min between emails — mostly short, sometimes long, like a real person.</div></div>
        <div class="rule"><span class="n">3</span><div><b>Safe limits</b>Per-mailbox hourly and daily caps, plus an optional working-hours window.</div></div>
        <div class="rule"><span class="n">4</span><div><b>Retries &amp; replies</b>Temporary errors retry with back-off; replies and bounces are picked up automatically.</div></div></div></div>`;
    const draw = () => { if (!$('#kp')) return;
      const C = S.camps, sum = k => C.reduce((s, c) => s + (c.stats[k] || 0), 0), run = C.filter(c => c.status === 'running');
      $('#kp').innerHTML = [['Sent today', sum('today'), 'across all mailboxes'], ['Total sent', sum('sent'), `${nf(sum('failed'))} failed · ${nf(sum('skipped'))} skipped`], ['Replies', sum('replied'), `${nf(sum('bounced'))} bounced`], ['Sending now', run.length, `${nf(run.reduce((s, c) => s + c.stats.pending, 0))} emails queued`]]
        .map(([l, v, f]) => `<div class="stat"><span class="lb">${l}</span><div class="v">${nf(v)}</div><div class="ft">${f}</div></div>`).join('');
      const days = []; for (let i = 13; i >= 0; i--) { const d = new Date(Date.now() - i * 864e5); const k = new Date(d.getTime() + tzOff * 60e3).toISOString().slice(0, 10); days.push([k, C.reduce((s, c) => s + ((c.stats.days || {})[k] || 0), 0), d]); }
      const mx = Math.max(1, ...days.map(d => d[1])); $('#bars').innerHTML = days.map((d, i) => `<i class="${i === 13 ? 'td' : ''}" style="height:${Math.max(2, d[1] / mx * 100)}%" title="${d[2].toLocaleDateString([], { day: 'numeric', month: 'short' })}: ${d[1]}"></i>`).join('');
      $('#barsx').innerHTML = `<span>${days[0][2].toLocaleDateString([], { day: 'numeric', month: 'short' })}</span><span>Today</span>`; $('#tot14').textContent = nf(days.reduce((s, d) => s + d[1], 0)) + ' sent';
      $('#act').innerHTML = run.length ? run.map(c => `<a class="lane" href="#/monitor/${c.id}"><div class="btw">${pill(c.status)}<span class="mono dim" data-next="${c.stats.next || 0}"></span></div><div class="nm tr">${esc(c.name)}</div><div class="prog"><b style="width:${pct(c.stats.sent + c.stats.failed + c.stats.skipped, c.stats.total)}%"></b></div><div class="btw mt" style="font-size:12px"><span class="mu">${nf(c.stats.sent)} / ${nf(c.stats.total)} sent</span><span class="dim">${c.stats.replied ? nf(c.stats.replied) + ' replies' : ''}</span></div></a>`).join('')
        : `<div class="card empty" style="grid-column:1/-1"><div class="big">Nothing sending right now</div><div>Compose a campaign and it will show up here live.</div></div>`;
      const A = S.accts || []; $('#mbx').innerHTML = A.length ? A.map(a => `<div class="file"><span class="ext">${ic('mail')}</span><div style="min-width:0;flex:1"><div class="tr">${esc(a.email)}</div><div class="dim" style="font-size:11.5px">${esc(a.provider)} · ${a.daily}/day${a.imap ? ' · replies on' : ''}</div></div></div>`).join('') : `<div class="co">No mailbox connected yet. <a href="#/connection" style="text-decoration:underline">Connect one</a> — just email and password.</div>`;
      countdowns();
    };
    if (S.camps.length) draw(); await refreshNav(); draw(); every(async () => { await refreshNav(); if ($('#kp')) draw(); }, 5000); every(countdowns, 1000);
  }
  function countdowns() { $$('[data-next]').forEach(el => { const t = +el.dataset.next; el.textContent = !t ? '' : t > Date.now() ? 'next in ' + cd(t - Date.now()) : 'sending…'; }); }

  /* ============ Compose ============ */
  const W0 = () => ({ name: '', from: [], src: 'paste', paste: '', cols: [], rows: [], map: {}, perRow: false, subject: '', body: '', fmt: 'text', files: [], pv: 0 });
  let W = Object.assign(W0(), LS.get('draft', {}));
  let saveT = 0; const saveDraft = () => { clearTimeout(saveT); saveT = setTimeout(() => LS.set('draft', W), 400); };
  function parseCSV(t) { const rows = []; let r = [], f = '', q = false; const semi = !t.includes(',') && t.includes(';'); for (let i = 0; i < t.length; i++) { const c = t[i]; if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; } else if (c === '"') q = true; else if (c === ',' || c === '\t' || (semi && c === ';')) { r.push(f); f = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; r.push(f); rows.push(r); r = []; f = ''; } else f += c; } if (f || r.length) { r.push(f); rows.push(r); } return rows.filter(x => x.some(v => String(v).trim())); }
  function fromGrid(grid, defCols) {
    grid = grid.filter(r => r.some(v => String(v).trim())); if (!grid.length) return { cols: [], rows: [] };
    let head, body; if (grid[0].some(h => /@/.test(h))) { const n = Math.max(...grid.map(r => r.length)); head = Array.from({ length: n }, (_, i) => (defCols || [])[i] || (i ? 'column ' + (i + 1) : 'email')); body = grid; }
    else { head = grid[0].map((h, i) => String(h).trim() || 'column ' + (i + 1)); body = grid.slice(1); }
    head = head.map((h, i) => head.indexOf(h) === i ? h : h + ' ' + (i + 1));
    return { cols: head, rows: body.map(r => Object.fromEntries(head.map((h, i) => [h, String(r[i] ?? '').trim()]))) };
  }
  const guess = (cols, re) => cols.find(c => re.test(c)) || '';
  const autoMap = cols => ({ to: guess(cols, /e-?mail|^to$|recipient/i) || cols[0], name: guess(cols, /^(full.?)?name$|first.?name|contact/i), subject: guess(cols, /subject|title/i), body: guess(cols, /body|message|content|text/i), files: guess(cols, /attach|file/i) });
  function recipients() {
    if (W.src === 'paste') { const g = fromGrid(parseCSV(W.paste || ''), ['email', 'name', 'company']); return { cols: g.cols, rows: g.rows, map: autoMap(g.cols) }; }
    return { cols: W.cols, rows: W.rows, map: W.map };
  }
  const fieldOf = (row, k) => { const col = Object.keys(row).find(c => c.toLowerCase() === k || c.toLowerCase().replace(/\s+/g, '_') === k); return col == null ? null : row[col]; };
  const merge = (s, row) => String(s || '').replace(/\{\{\s*([^{}|]+?)\s*\}\}|\{([a-z_][^{}|]*?)\}/gi, (m, a, b) => { const v = fieldOf(row, (a || b).trim().toLowerCase()); return v == null ? m : v; });
  function buildItems() {
    const R = recipients(), m = R.map, byName = Object.fromEntries(W.files.map(f => [f.name.toLowerCase(), f.id]));
    const all = W.files.filter(f => f.all !== false).map(f => f.id), per = W.src === 'sheet' && W.perRow && m.subject && m.body;
    return R.rows.map(row => {
      const to = String(row[m.to] || '').trim(), name = m.name ? row[m.name] || '' : '';
      const r = { ...row, email: to, name, first_name: String(name).split(/\s+/)[0] || '' };
      const named = m.files ? String(row[m.files] || '').split(/[,;\n]/).map(s => s.trim()).filter(Boolean).map(n => byName[n.toLowerCase()] || 'missing-' + n) : [];
      const sub = per && row[m.subject] ? row[m.subject] : W.subject, bod = per && row[m.body] ? row[m.body] : W.body;
      return { to, name, subject: merge(sub, r), body: merge(W.fmt === 'text' && isHtml(bod) ? bod : bod, r), files: [...new Set([...all, ...named])] };
    });
  }
  async function vCompose() {
    const c = cfg(); W.pace = W.pace || c.pace; ['shuffle', 'trackOpen', 'trackClick', 'unsub', 'sig'].forEach(k => { if (W[k] == null) W[k] = c[k]; });
    const A = S.accts || []; W.from = W.from.filter(id => A.some(a => a.id === id)); if (!W.from.length && A.length) W.from = [A[0].id];
    V().innerHTML = `<div class="btw" style="margin-bottom:26px"><div><div class="eb">New campaign</div><h1 class="hl" style="margin-top:6px">Compose</h1></div><div class="row"><button class="btn sm gh" id="clr">${ic('trash')}Clear draft</button></div></div>
    <div class="g gs"><div class="stack">
      <div class="card"><div class="g g2"><div class="fd"><span class="lb">Campaign name</span><input class="inp" id="nm" value="${esc(W.name)}" placeholder="e.g. Restaurants · Nashik · Dec"></div>
        <div class="fd"><span class="lb">Send from</span><div class="row wrap" id="fromc">${A.length ? A.map(a => `<button type="button" class="chip ${W.from.includes(a.id) ? 'on' : ''}" data-from="${a.id}">${W.from.includes(a.id) ? ic('check') : ic('mail')}${esc(a.email)}</button>`).join('') : `<a class="co er" href="#/connection" style="display:block">No mailbox connected — connect one first ${ic('right')}</a>`}</div>${A.length > 1 ? '<p class="hint">Pick more than one to share the load — each mailbox keeps its own limits.</p>' : ''}</div></div></div>
      <div class="card"><div class="ch"><h3 class="hs">Recipients</h3><div class="tabs"><button class="tab ${W.src === 'paste' ? 'on' : ''}" data-src="paste">Paste list</button><button class="tab ${W.src === 'sheet' ? 'on' : ''}" data-src="sheet">Upload sheet</button></div></div><div id="rcp"></div></div>
      <div class="card"><div class="ch"><h3 class="hs">Message</h3><div class="tabs"><button class="tab ${W.fmt === 'text' ? 'on' : ''}" data-fmt="text">Text</button><button class="tab ${W.fmt === 'html' ? 'on' : ''}" data-fmt="html">HTML</button></div></div>
        <div class="stack"><div class="fd"><span class="lb">Subject</span><input class="inp" id="sj" value="${esc(W.subject)}" placeholder="{Quick question|An idea} for {{company}}"></div>
        <div class="fd"><span class="lb">Body</span><textarea class="inp ${W.fmt === 'html' ? 'code' : ''}" id="bd" rows="13" placeholder="${W.fmt === 'html' ? '&lt;p&gt;Hi {{first_name}},&lt;/p&gt;' : 'Hi {{first_name}},&#10;&#10;I\'m Mohit from Telebuck…'}">${esc(W.body)}</textarea></div>
        <div class="row wrap" id="mf"></div><p class="hint">Click a field to insert it. <span class="mono">{Hi|Hello|Hey}</span> picks one option at random for every email. Your signature${W.unsub ? ' and an unsubscribe line are' : ' is'} added automatically.</p></div></div>
      <div class="card"><div class="ch"><h3 class="hs">Attachments <span class="dim" style="font-size:12px">· optional</span></h3></div><div class="drop" id="fz"><div class="big">Drop files or click to upload</div><div class="dim" style="font-size:12px">PDF, images, documents · up to 3 MB each</div><input type="file" id="ff" multiple hidden></div><div class="col mt" id="fl"></div></div>
    </div>
    <div class="stack" style="position:sticky;top:76px">
      <div class="card" style="padding:16px"><div class="btw" style="margin-bottom:12px"><span class="eb">Live preview</span><div class="row"><button class="btn ic sm gh" id="pvp" aria-label="Previous">${ic('left')}</button><span class="mono dim" id="pvn"></span><button class="btn ic sm gh" id="pvx" aria-label="Next">${ic('right')}</button></div></div><div id="pv"></div></div>
      <div class="card" style="padding:18px"><div class="btw"><span class="eb">Pacing</span><button class="btn sm gh" id="pace">${ic('sliders')}Adjust</button></div><div id="pcs" style="margin-top:10px"></div></div>
      <div class="row"><button class="btn" id="tst" style="flex:1">${ic('test')}Send test</button><button class="btn pr" id="pf" style="flex:1.4">${ic('check')}Run preflight</button></div>
    </div></div>`;
    const rerender = () => { saveDraft(); drawPv(); drawPace(); };
    $('#nm').oninput = e => { W.name = e.target.value; saveDraft(); };
    $$('[data-from]').forEach(b => b.onclick = () => { const id = b.dataset.from; W.from = W.from.includes(id) ? W.from.filter(x => x !== id) : [...W.from, id]; saveDraft(); vCompose(); });
    $$('[data-src]').forEach(b => b.onclick = () => { W.src = b.dataset.src; saveDraft(); vCompose(); });
    $$('[data-fmt]').forEach(b => b.onclick = () => { W.fmt = b.dataset.fmt; saveDraft(); vCompose(); });
    $('#clr').onclick = () => { if (!confirm('Clear this draft?')) return; W = W0(); LS.set('draft', W); vCompose(); };
    let last = $('#bd'); ['#sj', '#bd'].forEach(q => $(q).addEventListener('focus', e => last = e.target));
    $('#sj').oninput = e => { W.subject = e.target.value; rerender(); }; $('#bd').oninput = e => { W.body = e.target.value; rerender(); };
    const drawFields = () => { const R = recipients(); const f = [...new Set(['first_name', 'name', 'email', ...R.cols.filter(c => c !== R.map.to)])].filter(c => !/^column \d+$/.test(c));
      $('#mf').innerHTML = f.map(c => `<button type="button" class="chip" data-ins="${esc(c)}">{{${esc(c)}}}</button>`).join('');
      $$('[data-ins]').forEach(b => b.onclick = () => { const t = last, v = `{{${b.dataset.ins}}}`, s = t.selectionStart ?? t.value.length; t.value = t.value.slice(0, s) + v + t.value.slice(t.selectionEnd ?? s); t.dispatchEvent(new Event('input')); t.focus(); t.selectionStart = t.selectionEnd = s + v.length; }); };
    // recipients panel
    const drawRcp = () => {
      const el = $('#rcp'), stat = '<div id="rst"></div>';
      if (W.src === 'paste') { el.innerHTML = `<textarea class="inp code" id="pst" rows="7" placeholder="email, name, company&#10;asha@example.com, Asha Rao, Cafe Co&#10;ravi@example.in, Ravi Patil, Patil Traders">${esc(W.paste)}</textarea><p class="hint" style="margin-top:8px">One per line. Optional first line with column names — any column becomes a <span class="mono">{{field}}</span>.</p>${stat}`;
        $('#pst').oninput = e => { W.paste = e.target.value; saveDraft(); clearTimeout(drawRcp.t); drawRcp.t = setTimeout(() => { drawStat(); drawFields(); drawPv(); drawPace(); }, 250); }; drawStat();
        return; }
      const sel = (k, req) => `<select class="inp" data-map="${k}">${req ? '' : '<option value="">— none —</option>'}${W.cols.map(c => `<option ${W.map[k] === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>`;
      el.innerHTML = `<div class="drop" id="dz"><div class="big">${W.rows.length ? esc(W.sheet || 'Sheet') + ' · ' + nf(W.rows.length) + ' rows' : 'Drop an Excel or CSV file'}</div><div class="dim" style="font-size:12px">${W.rows.length ? 'Click or drop to replace' : '.xlsx · .xls · .csv — first row = column names'}</div><input type="file" id="sf" accept=".xlsx,.xls,.csv,.tsv,.txt,.ods" hidden></div>
        <div class="row" style="margin-top:8px"><a href="#" class="dim" style="font-size:12px;text-decoration:underline" id="smp">Download a sample sheet</a></div>
        ${W.rows.length ? `<div class="g g3 mt"><div class="fd"><span class="lb">Email column</span>${sel('to', true)}</div><div class="fd"><span class="lb">Name column</span>${sel('name')}</div><div class="fd"><span class="lb">Attachment names</span>${sel('files')}</div></div>
        <div class="g g2 mt"><div class="fd"><span class="lb">Subject column</span>${sel('subject')}</div><div class="fd"><span class="lb">Body column</span>${sel('body')}</div></div>
        <div class="mt">${sw('pr', W.perRow, 'Use each row\'s own subject &amp; body (falls back to the message below when a cell is empty)')}</div>` : ''}${stat}`;
      const pick = async f => { try { let grid; if (/\.(xlsx|xls|xlsm|ods)$/i.test(f.name)) { const wb = XLSX.read(await f.arrayBuffer(), { type: 'array' }); grid = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: '', raw: false }); } else grid = parseCSV(await f.text());
        const g = fromGrid(grid); if (!g.rows.length) throw new Error('The sheet has no rows.'); if (g.rows.length > 3000) throw new Error('Up to 3,000 rows per campaign.'); W.cols = g.cols; W.rows = g.rows; W.map = autoMap(g.cols); W.perRow = !!(W.map.subject && W.map.body); W.sheet = f.name; if (!W.name) W.name = f.name.replace(/\.[^.]+$/, ''); toast(nf(g.rows.length) + ' rows loaded', 'ok'); saveDraft(); vCompose(); } catch (e) { fail(e); } };
      $('#dz').onclick = () => $('#sf').click(); $('#sf').onchange = e => e.target.files[0] && pick(e.target.files[0]);
      $('#dz').ondragover = e => { e.preventDefault(); $('#dz').classList.add('ov'); }; $('#dz').ondragleave = () => $('#dz').classList.remove('ov'); $('#dz').ondrop = e => { e.preventDefault(); $('#dz').classList.remove('ov'); e.dataTransfer.files[0] && pick(e.dataTransfer.files[0]); };
      $('#smp').onclick = e => { e.preventDefault(); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['email,name,company,subject,body,attachment\r\nasha@example.com,Asha Rao,Cafe Co,"A website for Cafe Co","Hi Asha,\n\nI came across Cafe Co and…\n\nRegards",proposal.pdf\r\n'], { type: 'text/csv' })); a.download = 'telebuck-send-sample.csv'; a.click(); };
      $$('[data-map]').forEach(s => s.onchange = () => { W.map[s.dataset.map] = s.value; rerender(); drawFields(); });
      if ($('#pr')) $('#pr').onchange = e => { W.perRow = e.target.checked; rerender(); };
      drawStat();
    };
    const drawStat = () => { const R = recipients(), n = R.rows.length, bad = R.rows.filter(r => !validEmail(String(r[R.map.to] || '').trim())).length;
      $('#rst').innerHTML = `<div class="row wrap" style="margin-top:12px"><span class="pill ${n ? 'ok' : ''}"><i></i>${nf(n)} recipient${n === 1 ? '' : 's'}</span>${bad ? `<span class="pill er"><i></i>${bad} invalid address${bad === 1 ? '' : 'es'}</span>` : ''}${R.cols.length ? `<span class="dim" style="font-size:12px">Fields: ${R.cols.map(esc).join(', ')}</span>` : ''}</div>`; };
    // attachments
    const drawFiles = () => { $('#fl').innerHTML = W.files.map(f => `<div class="file"><span class="ext">${esc((f.name.split('.').pop() || '').slice(0, 4))}</span><div style="min-width:0;flex:1"><div class="tr">${esc(f.name)}</div><div class="dim" style="font-size:11.5px">${fmtSize(f.size)}</div></div>${sw('fa' + f.id, f.all !== false, '<span style="font-size:12px">Every email</span>')}<button class="btn ic sm gh" data-rm="${f.id}" aria-label="Remove">${ic('x')}</button></div>`).join('');
      W.files.forEach(f => { $('#fa' + f.id).onchange = e => { f.all = e.target.checked; rerender(); }; }); $$('[data-rm]').forEach(b => b.onclick = () => { W.files = W.files.filter(f => f.id !== b.dataset.rm); drawFiles(); rerender(); }); };
    const up = async list => { for (const f of list) { if (f.size > 3.2 * 1048576) { toast(esc(f.name) + ' is over 3 MB', 'er'); continue; }
      const data = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(String(fr.result).split(',')[1] || ''); fr.readAsDataURL(f); });
      try { const r = await api('o.file', { name: f.name, type: f.type, data }); W.files = W.files.filter(x => x.name.toLowerCase() !== f.name.toLowerCase()); W.files.push({ id: r.id, name: f.name, size: f.size, all: !(recipients().map.files) }); toast('Uploaded ' + esc(f.name), 'ok'); } catch (e) { fail(e); } } drawFiles(); rerender(); };
    $('#fz').onclick = () => $('#ff').click(); $('#ff').onchange = e => up([...e.target.files]);
    $('#fz').ondragover = e => { e.preventDefault(); $('#fz').classList.add('ov'); }; $('#fz').ondragleave = () => $('#fz').classList.remove('ov'); $('#fz').ondrop = e => { e.preventDefault(); $('#fz').classList.remove('ov'); up([...e.dataTransfer.files]); };
    // preview
    const drawPv = () => { const items = buildItems(), n = items.length; W.pv = Math.min(W.pv || 0, Math.max(0, n - 1)); const x = items[W.pv] || { to: 'recipient@example.com', name: '', subject: merge(W.subject, {}), body: merge(W.body, {}), files: [] };
      const from = (S.accts || []).find(a => a.id === W.from[0]); const body = isHtml(x.body) ? x.body : textToHtml(x.body);
      const fname = id => (W.files.find(f => f.id === id) || { name: id.replace(/^missing-/, '') + ' (not uploaded)' }).name;
      $('#pvn').textContent = n ? `${W.pv + 1} / ${n}` : '—';
      $('#pv').innerHTML = `<div class="pvh"><div><span>From</span><b>${esc(from ? from.email : '—')}</b></div><div><span>To</span><b>${esc(x.name ? x.name + ' <' + x.to + '>' : x.to)}</b></div><div><span>Subject</span><b>${esc(spin(x.subject)) || '<span class="dim">(no subject)</span>'}</b></div>${x.files.length ? `<div><span>Files</span><b>${x.files.map(f => esc(fname(f))).join(', ')}</b></div>` : ''}</div>
        <iframe class="pvf" sandbox="" title="Email preview" srcdoc="${esc(`<body style="font:14.5px/1.6 Arial,Helvetica,sans-serif;color:#1b1b1f;margin:18px;word-wrap:break-word">${spin(body) || '<p style="color:#999">Start writing — the preview updates as you type.</p>'}${W.unsub ? '<p style="margin-top:26px;font-size:11px;color:#999">If you\'d rather not hear from us, <u>unsubscribe</u>.</p>' : ''}</body>`)}"></iframe>`; };
    $('#pvp').onclick = () => { W.pv = Math.max(0, (W.pv || 0) - 1); drawPv(); }; $('#pvx').onclick = () => { W.pv = (W.pv || 0) + 1; drawPv(); };
    const drawPace = () => { const p = W.pace, n = buildItems().length, est = n * avgGap(p) * 1000;
      $('#pcs').innerHTML = `<div style="font-size:13px;color:var(--tx2)">${p.random ? 'Random' : 'Fixed'} gap <b style="font-weight:500;color:var(--tx)">${gapTxt(p.min)}${p.random ? '–' + gapTxt(p.max) : ''}</b> · ${nf(p.hourly)}/hour · ${nf(p.daily)}/day</div>
        <div class="dim" style="font-size:12px;margin-top:6px">${p.window.on ? `Only ${p.window.days.map(d => 'SuMoTuWeThFrSa'.substr(d * 2, 2)).join(' ')} · ${p.window.from}–${p.window.to}` : 'Any time of day'} · ${W.shuffle ? 'shuffled order' : 'list order'}${W.trackOpen || W.trackClick ? ' · tracking on' : ''}</div>
        ${n ? `<div class="hr" style="margin:14px 0"></div><div class="btw" style="font-size:12.5px"><span class="mu">${nf(n)} emails · about</span><span class="mono">${dur(est)}</span></div>` : ''}`; };
    $('#pace').onclick = () => paceModal(W, () => { saveDraft(); drawPace(); drawPv(); });
    $('#tst').onclick = () => testModal(buildItems()[W.pv || 0]);
    $('#pf').onclick = () => preflight();
    drawRcp(); drawFields(); drawFiles(); drawPv(); drawPace();
  }
  function paceForm(o, pre) {
    const p = o.pace, w = p.window;
    return `<div class="g g2"><div class="fd"><span class="lb">Shortest gap (seconds)</span><input class="inp" type="number" min="2" max="3600" id="${pre}mn" value="${p.min}"></div><div class="fd"><span class="lb">Longest gap (seconds)</span><input class="inp" type="number" min="2" max="7200" id="${pre}mx" value="${p.max}"></div>
      <div class="fd"><span class="lb">Max per hour · per mailbox</span><input class="inp" type="number" min="1" max="2000" id="${pre}hr" value="${p.hourly}"></div><div class="fd"><span class="lb">Max per day · per mailbox</span><input class="inp" type="number" min="1" max="10000" id="${pre}dy" value="${p.daily}"></div></div>
      <div class="col mt">${sw(pre + 'rd', p.random, 'Random gaps (55% short 5–10s, 25% 10–30s, 15% 30–80s, 5% up to the max)')}${sw(pre + 'wn', w.on, 'Only send inside a time window')}</div>
      <div id="${pre}wb" class="mt" ${w.on ? '' : 'hidden'}><div class="days">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d, i) => `<button type="button" class="chip ${w.days.includes(i) ? 'on' : ''}" data-day="${i}">${d}</button>`).join('')}</div>
        <div class="g g2 mt"><div class="fd"><span class="lb">From</span><input class="inp" type="time" id="${pre}wf" value="${w.from}"></div><div class="fd"><span class="lb">Until</span><input class="inp" type="time" id="${pre}wt" value="${w.to}"></div></div><p class="hint" style="margin-top:6px">Times are in your time zone (UTC${tzOff >= 0 ? '+' : '−'}${String(Math.floor(Math.abs(tzOff) / 60)).padStart(2, '0')}:${String(Math.abs(tzOff) % 60).padStart(2, '0')}).</p></div>
      ${'shuffle' in o ? `<div class="hr"></div><div class="col">${sw(pre + 'sh', o.shuffle, 'Shuffle the order of recipients')}${sw(pre + 'us', o.unsub, 'Add an unsubscribe line + one-click unsubscribe header')}${sw(pre + 'sg', o.sig, 'Add my email signature')}${sw(pre + 'to', o.trackOpen, 'Track opens (adds a 1×1 image — can hurt delivery)')}${sw(pre + 'tc', o.trackClick, 'Track link clicks (rewrites links — can hurt delivery)')}</div>` : ''}`;
  }
  function bindPace(root, o, pre) {
    const g = id => $('#' + pre + id, root); g('wn').onchange = e => { g('wb').hidden = !e.target.checked; };
    $$('[data-day]', root).forEach(b => b.onclick = () => b.classList.toggle('on'));
    return () => { const mn = Math.max(2, +g('mn').value || 5), mx = Math.max(mn, +g('mx').value || 120);
      o.pace = { min: mn, max: mx, random: g('rd').checked, hourly: Math.max(1, +g('hr').value || 200), daily: Math.max(1, +g('dy').value || 1500), window: { on: g('wn').checked, days: $$('[data-day].on', root).map(b => +b.dataset.day), from: g('wf').value || '09:00', to: g('wt').value || '19:00' } };
      if (o.pace.window.on && (!o.pace.window.days.length || o.pace.window.to <= o.pace.window.from)) throw new Error('Pick at least one day, and an end time after the start time.');
      if (g('sh')) { o.shuffle = g('sh').checked; o.unsub = g('us').checked; o.sig = g('sg').checked; o.trackOpen = g('to').checked; o.trackClick = g('tc').checked; } };
  }
  function paceModal(o, done) {
    const m = modal(`<div class="eb">Pacing &amp; options</div><h2 class="hm" style="margin:6px 0 20px">How this campaign sends</h2>${paceForm(o, 'p')}<div class="row mt2" style="justify-content:flex-end"><button class="btn gh" data-x>Cancel</button><button class="btn pr" id="ok">Save</button></div>`);
    const read = bindPace(m.el, o, 'p'); $('#ok', m.el).onclick = () => { try { read(); m.close(); done(); } catch (e) { fail(e); } };
  }
  function testModal(item) {
    const A = S.accts || []; if (!A.length) return toast('Connect a mailbox first.', 'er'); if (!item) return toast('Add a recipient and a message first.', 'er');
    const m = modal(`<div class="eb">Send test</div><h2 class="hm" style="margin:6px 0 8px">Send this email to yourself</h2><p class="mu" style="margin:0 0 18px;font-size:13px">Uses recipient ${esc(item.to)}'s version, with “[TEST]” in the subject.</p>
      <div class="stack"><div class="fd"><span class="lb">From</span><select class="inp" id="ta">${A.map(a => `<option value="${a.id}" ${W.from[0] === a.id ? 'selected' : ''}>${esc(a.email)}</option>`).join('')}</select></div><div class="fd"><span class="lb">Send to</span><input class="inp" id="tt" type="email" value="${esc(LS.get('testTo', ''))}" placeholder="you@example.com"></div></div>
      <div class="row mt2" style="justify-content:flex-end"><button class="btn gh" data-x>Cancel</button><button class="btn pr" id="ok">${ic('send')}Send test</button></div>`);
    $('#ok', m.el).onclick = async e => { const b = e.currentTarget, to = $('#tt', m.el).value.trim(); LS.set('testTo', to); busy(b, true, 'Sending…'); try { await api('o.test', { acct: $('#ta', m.el).value, to, item }); toast('Test sent to ' + esc(to), 'ok'); m.close(); } catch (er) { fail(er); busy(b, false); } };
  }
  async function preflight() {
    const items = buildItems();
    if (!W.from.length) return toast('Choose a mailbox to send from.', 'er');
    if (!items.length) return toast('Add at least one recipient.', 'er');
    const m = modal(`<div class="row"><span class="spin"></span><span class="mu">Checking ${nf(items.length)} emails — addresses, mail servers, duplicates, subject, body, fields, attachments…</span></div>`, true);
    let c; try { c = await api('o.check', { items, accounts: W.from }); } catch (e) { m.close(); return fail(e); }
    const errs = c.rows.filter(r => r.issues.some(q => q.lvl === 'err')), warns = c.rows.filter(r => r.issues.some(q => q.lvl === 'warn') && !r.issues.some(q => q.lvl === 'err'));
    const sendable = items.length - errs.length, est = sendable * avgGap(W.pace) * 1000, A = (S.accts || []).filter(a => W.from.includes(a.id));
    const line = (l, t, d) => `<div class="ck" data-l="${l}"><span class="mk">${l === 'ok' ? '✓' : l === 'warn' ? '!' : '×'}</span><div><div class="t">${t}</div>${d ? `<div class="d">${d}</div>` : ''}</div></div>`;
    const list = (rows, lvl) => rows.slice(0, 80).map(r => `<div><span class="mono">#${r.i + 1}</span> ${esc(items[r.i].to || '—')} — ${r.issues.filter(q => q.lvl === lvl).map(q => esc(q.m)).join(' · ')}</div>`).join('') + (rows.length > 80 ? `<div>…and ${rows.length - 80} more</div>` : '');
    const subjOk = items.every(x => x.subject.trim()), unf = items.some(x => /\{\{[^}]+\}\}/.test(x.subject + x.body));
    const startDef = new Date(Date.now() + 3600e3 - new Date().getTimezoneOffset() * 60e3).toISOString().slice(0, 16);
    m.el.querySelector('.modal').innerHTML = `<div class="eb">Preflight</div><h2 class="hl" style="margin:6px 0 4px">${nf(sendable)} ready to send</h2><p class="mu" style="margin:0 0 18px;font-size:13px">${c.ok - warns.length >= 0 ? nf(c.ok - warns.length) : 0} perfect · ${nf(warns.length)} with warnings · ${nf(errs.length)} will be skipped</p>
      <div class="card" style="padding:6px 18px;background:var(--s2)">
        ${line(A.length ? 'ok' : 'err', 'Sending mailbox' + (A.length > 1 ? 'es' : ''), A.map(a => esc(a.email) + ' · ' + a.daily + '/day').join('<br>') || 'None selected')}
        ${c.global.map(g => line(g.lvl, esc(g.m))).join('')}
        ${line(errs.length ? (sendable ? 'warn' : 'err') : 'ok', errs.length ? `${nf(errs.length)} email${errs.length === 1 ? '' : 's'} can't be sent and will be skipped` : 'Every address is valid, unique and has a mail server', errs.length ? list(errs, 'err') : '')}
        ${line(warns.length ? 'warn' : 'ok', warns.length ? `${nf(warns.length)} email${warns.length === 1 ? '' : 's'} have warnings — they will still send` : 'Subject and body look clean — no spam triggers found', warns.length ? list(warns, 'warn') : '')}
        ${line(subjOk && !unf ? 'ok' : 'err', subjOk && !unf ? 'Every email has a subject and all fields are filled' : 'Some emails have an empty subject or unfilled {{fields}}')}
        ${line(W.unsub ? 'ok' : 'warn', W.unsub ? 'Unsubscribe line and one-click header included' : 'No unsubscribe line — recipients may mark you as spam')}
        ${line('ok', `Paced: ${W.pace.random ? 'random ' + gapTxt(W.pace.min) + '–' + gapTxt(W.pace.max) : 'every ' + gapTxt(W.pace.min)} · max ${W.pace.hourly}/h, ${W.pace.daily}/day`, `About ${dur(est)} for all ${nf(sendable)} emails${W.pace.window.on ? ', plus pauses outside the sending window' : ''}.`)}
      </div>
      <div class="g g2 mt2"><div class="fd"><span class="lb">Start</span><div class="tabs"><button class="tab on" data-when="now">Right away</button><button class="tab" data-when="later">Schedule</button></div></div><div class="fd" id="lw" hidden><span class="lb">Start at</span><input class="inp" type="datetime-local" id="sa" value="${startDef}"></div></div>
      <div class="row mt2" style="justify-content:flex-end"><button class="btn gh" data-x>Back to editing</button><button class="btn pr lg" id="go" ${sendable && A.length && !c.global.some(g => g.lvl === 'err') ? '' : 'disabled'}>${ic('send')}Start sending ${nf(sendable)}</button></div>`;
    let when = 'now'; $$('[data-when]', m.el).forEach(b => b.onclick = () => { when = b.dataset.when; $$('[data-when]', m.el).forEach(x => x.classList.toggle('on', x === b)); $('#lw', m.el).hidden = when === 'now'; });
    $('#go', m.el).onclick = async e => { const b = e.currentTarget; busy(b, true, 'Starting…');
      const bad = new Set(errs.map(r => r.i)), start = when === 'later' ? new Date($('#sa', m.el).value).getTime() || 0 : 0;
      try { const r = await api('o.launch', { name: W.name || 'Campaign ' + new Date().toLocaleDateString(), accounts: W.from, items: items.map((x, i) => ({ ...x, skip: bad.has(i) })), pace: { ...W.pace, tzOff }, start, shuffle: W.shuffle, trackOpen: W.trackOpen, trackClick: W.trackClick, unsub: W.unsub, sig: W.sig });
        m.close(); W = W0(); LS.set('draft', W); toast('Campaign started', 'ok'); S.lastTick = Date.now(); tick(); location.hash = '#/monitor/' + r.id; } catch (er) { fail(er); busy(b, false); } };
  }

  /* ============ Monitor ============ */
  async function vMonitor(id) {
    await refreshNav();
    if (!id) { const c = S.camps.find(x => x.status === 'running') || S.camps[0]; if (!c) { V().innerHTML = `<div class="card empty"><div class="big">Nothing to monitor yet</div><div style="margin-bottom:18px">Start a campaign and watch every email go out live.</div><a class="btn pr" href="#/compose">${ic('pen')}Compose</a></div>`; return; } id = c.id; history.replaceState(null, '', '#/monitor/' + id); }
    let c = null, filt = 'all', lastLog = '';
    V().innerHTML = `<div class="btw wrap" style="margin-bottom:24px"><div style="min-width:0"><div class="eb">Live monitor</div><div class="row" style="margin-top:6px"><select class="inp" id="cs" style="width:auto;max-width:420px;font-size:15px;padding:8px 34px 8px 12px">${S.camps.map(x => `<option value="${x.id}" ${x.id === id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select><span id="sp"></span></div></div><div class="row wrap" id="ctl"></div></div>
      <div id="note"></div>
      <div class="card"><div class="row wrap" style="gap:28px;align-items:center"><div class="ring" id="ring"><div><b id="pc">0%</b><small>complete</small></div></div>
        <div style="flex:1;min-width:260px"><div class="kv" id="kv1"></div><div class="meter mt" id="mt"></div><div class="kv mt" id="kv2"></div></div></div></div>
      <div class="g g2 mt"><div class="card"><div class="ch"><h3 class="hs">Activity</h3><span class="pill live ok" id="lv"><i></i>Live</span></div><div class="feed" id="feed"></div></div>
        <div class="card" style="padding:18px"><div class="ch"><h3 class="hs">Recipients</h3><div class="tabs" id="ft"></div></div><div class="tw"><div class="ts" style="max-height:430px"><table class="dt"><thead><tr><th>#</th><th>Recipient</th><th>State</th><th>When</th></tr></thead><tbody id="rows"></tbody></table></div></div></div></div>`;
    $('#cs').onchange = e => { location.hash = '#/monitor/' + e.target.value; };
    const stateOf = r => r.bnc ? ['f', 'Bounced'] : r.rep ? ['r', 'Replied'] : r.st === 's' ? ['s', 'Sent'] : r.st === 'f' ? ['f', 'Failed'] : r.st === 'w' ? ['w', 'Sending'] : r.st === 'x' ? ['x', 'Skipped'] : r.retryAt ? ['y', 'Retrying'] : ['p', 'Queued'];
    const draw = () => {
      const s = c.stats, done = s.sent + s.failed + s.skipped, run = c.status === 'running';
      $('#sp').innerHTML = pill(c.status); $('#lv').hidden = !run;
      $('#ctl').innerHTML = `${run ? `<button class="btn" data-op="pause">${ic('pause')}Pause</button>` : ''}${c.status === 'paused' ? `<button class="btn pr" data-op="resume">${ic('play')}Resume</button>` : ''}${s.failed ? `<button class="btn" data-op="retry">${ic('refresh')}Retry ${s.failed} failed</button>` : ''}${run || c.status === 'paused' ? `<button class="btn dg" data-op="stop">${ic('stop')}Stop</button>` : `<button class="btn dg" data-op="delete">${ic('trash')}Delete</button>`}<button class="btn gh" id="csv">${ic('dl')}Export</button>`;
      $('#note').innerHTML = c.note ? `<div class="co wa" style="margin-bottom:14px">${esc(c.note)}</div>` : c.status === 'running' && c.startAt > Date.now() ? `<div class="co" style="margin-bottom:14px">Scheduled — the first email goes out ${fmtT(c.startAt)}.</div>` : '';
      const p = pct(done, s.total); $('#ring').style.setProperty('--p', p); $('#pc').textContent = p + '%';
      $('#kv1').innerHTML = [['Sent', s.sent], ['Queued', s.pending + s.sending], ['Failed', s.failed], ['Replies', s.replied]].map(([k, v]) => `<div><span>${k}</span><b>${nf(v)}</b></div>`).join('');
      $('#mt').innerHTML = `<span class="ms" style="width:${pct(s.sent, s.total)}%"></span><span class="mf" style="width:${pct(s.failed, s.total)}%"></span><span class="mw" style="width:${pct(s.sending, s.total)}%"></span>`;
      const el = (s.ended || Date.now()) - (s.started || c.createdAt);
      $('#kv2').innerHTML = `<div><span>Next send</span><b class="mono" style="font-size:19px" data-next="${run ? s.next : 0}">${run ? '' : '—'}</b></div><div><span>Rate</span><b>${nf(s.rate)}<small class="dim" style="font-size:12px"> /h</small></b></div><div><span>Time left</span><b>${s.pending && run ? '~' + dur(s.eta) : '—'}</b></div><div><span>Elapsed</span><b>${s.started ? dur(el) : '—'}</b></div>`;
      const logKey = (c.log || []).length + ':' + ((c.log || []).slice(-1)[0] || {}).t;
      if (logKey !== lastLog) { lastLog = logKey; $('#feed').innerHTML = (c.log || []).slice().reverse().map(l => `<div class="fr" data-k="${esc(l.k)}"><span class="t">${clock(l.t)}</span><span class="d"></span><span class="m">${esc(isoFix(l.m))}</span></div>`).join('') || '<div class="dim" style="padding:12px 2px">Waiting for the first event…</div>'; }
      const cnt = { all: c.rows.length, p: 0, s: 0, f: 0, r: 0, x: 0 }; c.rows.forEach(r => { const k = stateOf(r)[0]; cnt[k === 'y' || k === 'w' ? 'p' : k]++; });
      $('#ft').innerHTML = [['all', 'All'], ['p', 'Queued'], ['s', 'Sent'], ['r', 'Replied'], ['f', 'Failed'], ['x', 'Skipped']].filter(([k]) => k === 'all' || cnt[k]).map(([k, t]) => `<button class="tab ${filt === k ? 'on' : ''}" data-f="${k}">${t} <span class="dim">${cnt[k]}</span></button>`).join('');
      $$('[data-f]').forEach(b => b.onclick = () => { filt = b.dataset.f; draw(); });
      const rows = c.rows.filter(r => { const k = stateOf(r)[0]; return filt === 'all' || (filt === 'p' ? 'pyw'.includes(k) : k === filt); });
      $('#rows').innerHTML = rows.slice(0, 600).map(r => { const [k, t] = stateOf(r); return `<tr data-go="${r.i}" title="${esc(r.err || '')}"><td class="dim num">${r.i + 1}</td><td style="max-width:240px"><div class="tr">${esc(r.to)}</div>${r.err && k !== 's' ? `<div class="tr" style="font-size:11px;color:var(--er)">${esc(r.err)}</div>` : ''}</td><td><span class="st ${k}"><i></i>${t}${r.tries > 1 ? ' · ' + r.tries : ''}</span></td><td class="dim" style="white-space:nowrap;font-size:12px">${r.sentAt ? clock(r.sentAt) : r.retryAt ? 'retry ' + clock(r.retryAt) : ''}</td></tr>`; }).join('') + (rows.length > 600 ? `<tr><td colspan="4" class="dim">…${rows.length - 600} more — export to see all</td></tr>` : '');
      $$('#rows tr[data-go]').forEach(tr => tr.onclick = () => pvModal(id, +tr.dataset.go));
      $$('[data-op]').forEach(b => b.onclick = async () => { const op = b.dataset.op; if ((op === 'stop' || op === 'delete') && !confirm(op === 'stop' ? 'Stop this campaign? Queued emails will not be sent.' : 'Delete this campaign and its history?')) return;
        busy(b, true); try { const r = await api('o.ctl', { id, op }); if (r.deleted) { toast('Campaign deleted'); location.hash = '#/campaigns'; return; } toast('Campaign ' + r.status, 'ok'); if (r.status === 'running') { S.lastTick = 0; maybeTick(true); } await load(); } catch (e) { fail(e); busy(b, false); } });
      $('#csv').onclick = () => { const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"'; const lines = [['#', 'to', 'name', 'subject', 'state', 'sent at', 'tries', 'replied', 'bounced', 'opened', 'clicked', 'error'].join(',')].concat(c.rows.map(r => [r.i + 1, r.to, r.name, r.subject, stateOf(r)[1], r.sentAt ? new Date(r.sentAt).toISOString() : '', r.tries, r.rep ? 'yes' : '', r.bnc ? 'yes' : '', r.opened ? 'yes' : '', r.clicked ? 'yes' : '', r.err].map(q).join(',')));
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/csv' })); a.download = c.name.replace(/[^\w-]+/g, '-') + '.csv'; a.click(); };
      countdowns();
    };
    const load = async () => { const prev = c && c.status; c = await api('o.get', { id }); if (prev && prev !== c.status) refreshNav(); if (location.hash === '#/monitor/' + id && $('#ring')) draw(); if (c.status === 'running' && c.stats.next && c.stats.next < Date.now() + 4000) maybeTick(); };
    await load(); every(() => { if (!$('.mbg')) load().catch(() => {}); }, 3000); every(countdowns, 1000);
  }
  async function pvModal(id, i) {
    try { const p = await api('o.preview', { id, i }); modal(`<div class="btw" style="margin-bottom:14px"><span class="eb">Email #${i + 1}</span><button class="btn ic sm gh" data-x aria-label="Close">${ic('x')}</button></div><div class="pvh"><div><span>To</span><b>${esc(p.to)}</b></div><div><span>Subject</span><b>${esc(p.subject)}</b></div></div><iframe class="pvf" sandbox="" title="Email" srcdoc="${esc(`<body style="font:14.5px/1.6 Arial,Helvetica,sans-serif;color:#1b1b1f;margin:18px">${p.html}</body>`)}"></iframe>`, true); } catch (e) { fail(e); }
  }

  /* ============ Campaigns ============ */
  async function vCamps() {
    V().innerHTML = `<div class="btw" style="margin-bottom:24px"><div><div class="eb">History</div><h1 class="hl" style="margin-top:6px">Campaigns</h1></div></div><div id="cl"><div class="row mu"><span class="spin"></span>Loading…</div></div>`;
    const draw = () => { const el = $('#cl'); if (!el) return;
      if (!S.camps.length) { el.innerHTML = `<div class="card empty"><div class="big">No campaigns yet</div><div style="margin-bottom:18px">Your campaigns and their results will be listed here.</div><a class="btn pr" href="#/compose">${ic('pen')}Compose</a></div>`; return; }
      el.innerHTML = `<div class="tw"><div class="ts" style="max-height:none"><table class="dt"><thead><tr><th>Campaign</th><th>Status</th><th style="width:22%">Progress</th><th class="n">Sent</th><th class="n">Failed</th><th class="n">Replies</th><th>Created</th></tr></thead><tbody>
        ${S.camps.map(c => { const s = c.stats; return `<tr data-go="${c.id}"><td style="max-width:280px"><div class="tr">${esc(c.name)}</div>${c.note ? `<div class="tr" style="font-size:11.5px;color:var(--wa)">${esc(c.note)}</div>` : ''}</td><td>${pill(c.status)}</td><td><div class="prog"><b style="width:${pct(s.sent + s.failed + s.skipped, s.total)}%"></b></div><div class="dim mono" style="font-size:10.5px;margin-top:5px" ${c.status === 'running' ? `data-next="${s.next}"` : ''}></div></td><td class="n">${nf(s.sent)}<span class="dim"> / ${nf(s.total)}</span></td><td class="n">${s.failed ? `<span style="color:var(--er)">${nf(s.failed)}</span>` : '<span class="dim">0</span>'}</td><td class="n">${nf(s.replied)}</td><td class="dim" style="white-space:nowrap">${fmtT(c.createdAt)}</td></tr>`; }).join('')}</tbody></table></div></div>`;
      $$('tr[data-go]').forEach(tr => tr.onclick = () => { location.hash = '#/monitor/' + tr.dataset.go; }); countdowns(); };
    await refreshNav(); draw(); every(async () => { await refreshNav(); draw(); }, 5000); every(countdowns, 1000);
  }

  /* ============ Replies ============ */
  async function vReplies() {
    let all = [], f = 'all', cur = 0;
    V().innerHTML = `<div class="btw wrap" style="margin-bottom:24px"><div><div class="eb">Inbox</div><h1 class="hl" style="margin-top:6px">Replies</h1></div><div class="tabs" id="rt"></div></div><div id="rw"><div class="row mu"><span class="spin"></span>Loading…</div></div>`;
    const draw = () => {
      const list = all.filter(r => f === 'all' || r.kind === f); $('#rt').innerHTML = [['all', 'All'], ['reply', 'Replies'], ['bounce', 'Bounces']].map(([k, t]) => `<button class="tab ${f === k ? 'on' : ''}" data-f="${k}">${t} <span class="dim">${k === 'all' ? all.length : all.filter(r => r.kind === k).length}</span></button>`).join('');
      $$('#rt [data-f]').forEach(b => b.onclick = () => { f = b.dataset.f; cur = 0; draw(); });
      if (!list.length) { $('#rw').innerHTML = `<div class="card empty"><div class="big">No ${f === 'bounce' ? 'bounces' : 'replies'} yet</div><div>Telebuck checks the sending mailboxes every few minutes and links each reply to its campaign.</div></div>`; return; }
      cur = Math.min(cur, list.length - 1); const r = list[cur];
      $('#rw').innerHTML = `<div class="rsplit"><div class="rlist">${list.map((x, i) => `<button class="ri ${i === cur ? 'on' : ''}" data-i="${i}"><div class="btw"><span class="w tr">${esc(x.name || x.to)}</span><span class="dim" style="font-size:11px;white-space:nowrap">${fmtT(x.at)}</span></div><div class="sn">${x.kind === 'bounce' ? '<span style="color:var(--er)">Bounced</span> · ' : ''}${esc(x.rx || x.rs || x.subject)}</div></button>`).join('')}</div>
        <div class="card rd"><div class="row wrap" style="margin-bottom:14px">${r.kind === 'bounce' ? '<span class="pill er"><i></i>Bounce</span>' : '<span class="pill ok"><i></i>Reply</span>'}<a class="pill" href="#/monitor/${r.cid}">${esc(r.camp)}</a></div>
          <h2 class="hm" style="margin-bottom:4px">${esc(r.rs || 'Re: ' + r.subject)}</h2><div class="mu" style="font-size:12.5px;margin-bottom:18px">${esc(r.name ? r.name + ' · ' : '')}${esc(r.to)} · ${fmtT(r.at)}</div>
          <pre class="rq">${esc(r.rx || (r.kind === 'bounce' ? 'The receiving server rejected this email — the address probably does not exist.' : 'Open the sending mailbox to read the full reply.'))}</pre>
          <div class="hr"></div><div class="dim" style="font-size:12px;margin-bottom:12px">In reply to: “${esc(r.subject)}”</div>
          <div class="row wrap"><a class="btn sm" href="mailto:${esc(r.to)}?subject=${encodeURIComponent('Re: ' + (r.rs || r.subject).replace(/^re:\s*/i, ''))}">${ic('reply')}Reply</a><button class="btn sm gh" id="sup">${ic('stop')}Don't email again</button></div></div></div>`;
      $$('.ri').forEach(b => b.onclick = () => { cur = +b.dataset.i; draw(); });
      $('#sup').onclick = async () => { try { await api('o.supp', { op: 'add', email: r.to }); toast(esc(r.to) + ' added to the do-not-email list', 'ok'); } catch (e) { fail(e); } };
    };
    const load = async () => { all = await api('o.replies'); if ($('#rw')) draw(); };
    await load(); every(() => load().catch(() => {}), 20000);
  }

  /* ============ Connection ============ */
  async function vConn() {
    V().innerHTML = `<div style="margin-bottom:24px"><div class="eb">Configuration</div><h1 class="hl" style="margin-top:6px">Connection</h1><p class="lede" style="margin-top:8px">Connect any mailbox with just its address and password — the server settings are found and verified automatically.</p></div>
      <div class="g gs"><div class="card"><h3 class="hs" style="margin-bottom:18px">Connected mailboxes</h3><div class="col" id="al"></div></div>
        <div class="card"><h3 class="hs" style="margin-bottom:18px">Add a mailbox</h3><form id="af" class="stack" autocomplete="off">
          <div class="fd"><span class="lb">Email address</span><input class="inp" name="email" type="email" required placeholder="you@company.com"></div>
          <div class="fd"><span class="lb">Password or app password</span><div style="position:relative"><input class="inp" name="password" type="password" required autocomplete="new-password" style="padding-right:44px"><button type="button" class="btn ic sm gh" id="pe" style="position:absolute;right:4px;top:4px" aria-label="Show password">${ic('eye')}</button></div></div>
          <div class="g g2"><div class="fd"><span class="lb">Sender name</span><input class="inp" name="name" placeholder="Mohit Rajput"></div><div class="fd"><span class="lb">Max per day</span><input class="inp" name="daily" type="number" min="1" max="500" value="100"></div></div>
          <details><summary class="mu" style="cursor:pointer;font-size:12.5px">Manual server settings (only if auto-detect fails)</summary><div class="g g2 mt"><div class="fd"><span class="lb">SMTP host</span><input class="inp" name="smtpHost" placeholder="smtp.example.com"></div><div class="fd"><span class="lb">SMTP port</span><input class="inp" name="smtpPort" type="number" placeholder="465"></div><div class="fd"><span class="lb">IMAP host</span><input class="inp" name="imapHost" placeholder="imap.example.com"></div><div class="fd"><span class="lb">IMAP port</span><input class="inp" name="imapPort" type="number" placeholder="993"></div></div></details>
          <button class="btn pr" id="ab">${ic('plug')}Connect mailbox</button>
          <p class="hint">Gmail, Outlook, Yahoo and iCloud need an <b>app password</b> when 2-step sign-in is on. Passwords are stored encrypted and used only to send and to read replies.</p></form></div></div>`;
    $('#pe').onclick = () => { const i = $('#af [name=password]'); i.type = i.type === 'password' ? 'text' : 'password'; };
    const render = () => { const el = $('#al'), A = S.accts || [];
      el.innerHTML = A.length ? A.map(a => `<div class="file" style="flex-wrap:wrap"><span class="ext">${ic('mail')}</span><div style="min-width:0;flex:1"><div class="tr">${esc(a.email)}</div><div class="dim" style="font-size:11.5px">${esc(a.provider)} · ${esc(a.smtp)} · ${a.imap ? 'reply tracking on' : 'reply tracking off'}</div><div class="dim" style="font-size:11.5px" id="ts${a.id}"></div></div>
        <label class="row" style="font-size:11.5px;color:var(--dim)">per day <input class="inp" style="width:78px;padding:6px 8px" type="number" min="1" max="500" value="${a.daily}" data-daily="${a.id}"></label><button class="btn sm" data-test="${a.id}">Test</button><button class="btn ic sm gh" data-del="${a.id}" aria-label="Remove">${ic('trash')}</button></div>`).join('') : '<div class="dim">No mailbox yet.</div>';
      $$('[data-del]', el).forEach(b => b.onclick = async () => { if (!confirm('Remove this mailbox? Campaigns using it will pause.')) return; try { await api('o.acctDel', { id: b.dataset.del }); S.accts = S.accts.filter(x => x.id !== b.dataset.del); render(); toast('Mailbox removed'); } catch (e) { fail(e); } });
      $$('[data-daily]', el).forEach(i => i.onchange = async () => { try { await api('o.acctUpd', { id: i.dataset.daily, daily: +i.value }); toast('Daily limit saved', 'ok'); } catch (e) { fail(e); } });
      $$('[data-test]', el).forEach(b => b.onclick = async () => { busy(b, true); try { const r = await api('o.acctTest', { id: b.dataset.test }); $('#ts' + b.dataset.test).innerHTML = r.ok ? '<span style="color:var(--ok)">✓ Connected — the server accepted the login</span>' : `<span style="color:var(--er)">× ${esc(r.error)}</span>`; } catch (e) { fail(e); } busy(b, false); }); };
    $('#af').onsubmit = async e => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); const b = $('#ab'); busy(b, true, 'Finding server & verifying…');
      try { const a = await api('o.acctAdd', f); S.accts = [...(S.accts || []).filter(x => x.id !== a.id), a]; render(); e.target.reset(); toast(`Connected ${esc(a.email)} via ${esc(a.provider)}`, 'ok'); } catch (er) { fail(er); } busy(b, false); };
    S.accts = await api('o.accts'); render();
  }

  /* ============ Settings ============ */
  async function vSettings() {
    const c = cfg();
    V().innerHTML = `<div style="margin-bottom:24px"><div class="eb">Configuration</div><h1 class="hl" style="margin-top:6px">Settings</h1><p class="lede" style="margin-top:8px">Defaults for new campaigns. Each campaign can still be adjusted before it starts.</p></div>
      <div class="g gs"><div class="card"><h3 class="hs" style="margin-bottom:18px">Pacing &amp; sending defaults</h3><div id="pfm">${paceForm(c, 's')}</div><div class="row mt2"><button class="btn pr" id="sv">Save defaults</button><button class="btn gh" id="rs">Reset</button></div></div>
        <div class="card"><h3 class="hs" style="margin-bottom:6px">Do-not-email list</h3><p class="hint" style="margin-bottom:14px">People who unsubscribed, plus any address you add. They are skipped automatically in every campaign.</p>
          <form class="row" id="saf"><input class="inp" id="se" type="email" placeholder="name@example.com" required><button class="btn">${ic('plus')}Add</button></form><div class="col mt" id="sl"><div class="row mu"><span class="spin"></span></div></div></div></div>`;
    const read = bindPace($('#pfm'), c, 's');
    $('#sv').onclick = () => { try { read(); LS.set('cfg', c); toast('Defaults saved', 'ok'); } catch (e) { fail(e); } };
    $('#rs').onclick = () => { LS.set('cfg', {}); vSettings(); toast('Defaults reset'); };
    const draw = list => { $('#sl').innerHTML = list.length ? list.map(x => `<div class="file"><div style="min-width:0;flex:1"><div class="tr">${esc(x.e)}</div><div class="dim" style="font-size:11.5px">${fmtT(x.at)}</div></div><button class="btn ic sm gh" data-un="${esc(x.key)}" aria-label="Remove">${ic('x')}</button></div>`).join('') : '<div class="dim">Nobody on the list.</div>';
      $$('[data-un]').forEach(b => b.onclick = async () => { try { draw(await api('o.supp', { op: 'remove', email: b.dataset.un })); toast('Removed'); } catch (e) { fail(e); } }); };
    $('#saf').onsubmit = async e => { e.preventDefault(); try { draw(await api('o.supp', { op: 'add', email: $('#se').value })); $('#se').value = ''; toast('Added', 'ok'); } catch (er) { fail(er); } };
    draw(await api('o.supp', { op: 'list' }));
  }

  refreshNav(); route();
})();
