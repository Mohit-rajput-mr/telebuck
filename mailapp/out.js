(() => {
  'use strict';
  /* ================= basics ================= */
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LS = { get: (k, d) => { try { const v = localStorage.getItem('tb.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem('tb.' + k, JSON.stringify(v)); } catch (e) {} } };
  const P = {send:"<path d=\"M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z\" /><path d=\"M20.7 3.3 9.34 14.66\" />",mail:"<path d=\"m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7\" /><rect x=\"2\" y=\"4\" width=\"20\" height=\"16\" rx=\"2\" />",users:"<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\" /><path d=\"M16 3.128a4 4 0 0 1 0 7.744\" /><path d=\"M22 21v-2a4 4 0 0 0-3-3.87\" /><circle cx=\"9\" cy=\"7\" r=\"4\" />",plus:"<path d=\"M5 12h14\" /><path d=\"M12 5v14\" />",upload:"<path d=\"M12 3v12\" /><path d=\"m17 8-5-5-5 5\" /><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" />",file:"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\" /><path d=\"M14 2v5a1 1 0 0 0 1 1h5\" /><path d=\"M8 13h2\" /><path d=\"M14 13h2\" /><path d=\"M8 17h2\" /><path d=\"M14 17h2\" />",clip:"<path d=\"m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551\" />",check:"<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"m16 9-5.5 5.5L8 12\" />",warn:"<path d=\"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3\" /><path d=\"M12 9v4\" /><path d=\"M12 17h.01\" />",err:"<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"m15 9-6 6\" /><path d=\"m9 9 6 6\" />",clock:"<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"M12 6v6l4 2\" />",play:"<path d=\"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z\" />",pause:"<rect x=\"14\" y=\"3\" width=\"5\" height=\"18\" rx=\"1\" /><rect x=\"5\" y=\"3\" width=\"5\" height=\"18\" rx=\"1\" />",stop:"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" />",trash:"<path d=\"M10 11v6\" /><path d=\"M14 11v6\" /><path d=\"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6\" /><path d=\"M3 6h18\" /><path d=\"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2\" />",eye:"<path d=\"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0\" /><circle cx=\"12\" cy=\"12\" r=\"3\" />",reply:"<path d=\"M20 18v-2a4 4 0 0 0-4-4H4\" /><path d=\"m9 17-5-5 5-5\" />",click:"<path d=\"M14 4.1 12 6\" /><path d=\"m5.1 8-2.9-.8\" /><path d=\"m6 12-1.9 2\" /><path d=\"M7.2 2.2 8 5.1\" /><path d=\"M9.037 9.69a.498.498 0 0 1 .653-.653l11 4.5a.5.5 0 0 1-.074.949l-4.349 1.041a1 1 0 0 0-.74.739l-1.04 4.35a.5.5 0 0 1-.95.074z\" />",bounce:"<path d=\"M22 12.532V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8.792\" /><path d=\"m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7\" /><path d=\"m16.5 16.5 5 5\" /><path d=\"m21.5 16.5-5 5\" />",back:"<path d=\"m15 18-6-6 6-6\" />",x:"<path d=\"M18 6 6 18\" /><path d=\"m6 6 12 12\" />",refresh:"<path d=\"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8\" /><path d=\"M21 3v5h-5\" /><path d=\"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16\" /><path d=\"M8 16H3v5\" />",shuffle:"<path d=\"m18 14 4 4-4 4\" /><path d=\"m18 2 4 4-4 4\" /><path d=\"M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22\" /><path d=\"M2 6h1.972a4 4 0 0 1 3.6 2.2\" /><path d=\"M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45\" />",cal:"<path d=\"M16 2v3\" /><path d=\"M17 15.5v1.7l1 .625\" /><path d=\"M21 8.936V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.935\" /><path d=\"M3 9h9.873\" /><path d=\"M8 2v3\" /><circle cx=\"17\" cy=\"17\" r=\"5\" />",dl:"<path d=\"M12 15V3\" /><path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" /><path d=\"m7 10 5 5 5-5\" />",server:"<rect width=\"20\" height=\"8\" x=\"2\" y=\"2\" rx=\"2\" ry=\"2\" /><rect width=\"20\" height=\"8\" x=\"2\" y=\"14\" rx=\"2\" ry=\"2\" /><line x1=\"6\" x2=\"6.01\" y1=\"6\" y2=\"6\" /><line x1=\"6\" x2=\"6.01\" y1=\"18\" y2=\"18\" />",key:"<path d=\"M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z\" /><circle cx=\"16.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\" />",test:"<path d=\"M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2\" /><path d=\"M6.453 15h11.094\" /><path d=\"M8.5 2h7\" />",logout:"<path d=\"m16 17 5-5-5-5\" /><path d=\"M21 12H9\" /><path d=\"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4\" />",moon:"<path d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\" />",sun:"<circle cx=\"12\" cy=\"12\" r=\"4\" /><path d=\"M12 2v2\" /><path d=\"M12 20v2\" /><path d=\"m4.93 4.93 1.41 1.41\" /><path d=\"m17.66 17.66 1.41 1.41\" /><path d=\"M2 12h2\" /><path d=\"M20 12h2\" /><path d=\"m6.34 17.66-1.41 1.41\" /><path d=\"m19.07 4.93-1.41 1.41\" />",info:"<circle cx=\"12\" cy=\"12\" r=\"10\" /><path d=\"M12 16v-4\" /><path d=\"M12 8h.01\" />",wand:"<path d=\"m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72\" /><path d=\"m14 7 3 3\" /><path d=\"M5 6v4\" /><path d=\"M19 14v4\" /><path d=\"M10 2v2\" /><path d=\"M7 8H3\" /><path d=\"M21 16h-4\" /><path d=\"M11 3H9\" />",chart:"<path d=\"M3 3v16a2 2 0 0 0 2 2h16\" /><path d=\"M18 17V9\" /><path d=\"M13 17V5\" /><path d=\"M8 17v-3\" />",};
  const ic = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ''}</svg>`;
  const theme = LS.get('theme', 'black'); document.documentElement.dataset.theme = theme === 'light' ? 'light' : 'dark';
  const fmtSize = n => n < 1024 ? n + ' B' : n < 1048576 ? (n / 1024).toFixed(0) + ' KB' : (n / 1048576).toFixed(1) + ' MB';
  const fmtT = t => t ? new Date(t).toLocaleString([], { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '—';
  const rel = t => { if (!t) return '—'; const d = t - Date.now(), a = Math.abs(d), m = Math.round(a / 60e3); const s = m < 1 ? 'less than a minute' : m < 60 ? m + ' min' : m < 1440 ? Math.round(m / 60) + ' h' : Math.round(m / 1440) + ' days'; return d > 0 ? 'in ' + s : s + ' ago'; };

  async function api(a, body = {}) {
    let r; try { r = await fetch('/api/mail/?a=' + a, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-TB': '1' }, body: JSON.stringify(body) }); }
    catch (e) { throw new Error('Network error — check your connection.'); }
    if (r.status === 401 || r.status === 423) { document.body.innerHTML = ''; location.reload(); throw new Error('Signed out'); }
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'Something went wrong'); return j;
  }
  function toast(html, o = {}) { let box = $('.toasts'); if (!box) { box = document.createElement('div'); box.className = 'toasts'; document.body.appendChild(box); }
    const t = document.createElement('div'); t.className = 'toast' + (o.err ? ' err' : ''); t.innerHTML = `<span>${html}</span>`; box.appendChild(t); setTimeout(() => t.remove(), o.ms || 4200); }
  const fail = e => toast(esc(e.message || e), { err: true, ms: 6500 });
  function modal(title, body, foot = '') { const w = document.createElement('div'); w.className = 'ov'; w.innerHTML = `<div class="modal"><div class="mh2"><h2>${title}</h2><button class="ib" data-x>${ic('x')}</button></div><div class="mb">${body}</div>${foot ? `<div class="mft">${foot}</div>` : ''}</div>`;
    document.body.appendChild(w); const close = () => w.remove(); w.addEventListener('click', e => { if (e.target === w || e.target.closest('[data-x]')) close(); }); return { el: w, close }; }
  const busy = (b, on, label) => { if (!b) return; if (on) { b.dataset.l = b.innerHTML; b.disabled = true; b.innerHTML = `<span class="spin"></span> ${label || ''}`; } else { b.disabled = false; b.innerHTML = b.dataset.l || b.innerHTML; } };

  /* ================= shell ================= */
  const S = { accts: [], camps: [], view: 'camps', cur: null, timer: 0 };
  document.getElementById('app').innerHTML = `
  <header class="top"><div class="brand"><img src="/_a/mark.svg" alt=""><b>Telebuck</b><small>Send</small></div>
    <nav class="ntabs"><a href="#/" data-v="camps">${ic('chart')}Campaigns</a><a href="#/accounts" data-v="accounts">${ic('users')}Sending accounts</a></nav>
    <span class="sp"></span><a class="btn p sm" href="#/new">${ic('plus')}New campaign</a>
    <button class="ib" id="thm" title="Theme">${ic(theme === 'light' ? 'moon' : 'sun')}</button><button class="ib" id="out" title="Sign out">${ic('logout')}</button></header>
  <main id="view"></main>`;
  $('#thm').onclick = () => { const n = document.documentElement.dataset.theme === 'dark' ? 'light' : 'black'; LS.set('theme', n); location.reload(); };
  $('#out').onclick = async () => { try { await api('logout'); } catch (e) {} location.reload(); };
  const V = () => $('#view');

  // live: freeze/sign-out watchdog + drive the sender while the dashboard is open
  setInterval(async () => { try { const r = await fetch('/api/mail/?a=ping', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-TB': '1' }, body: '{}' }); if (r.status === 423 || r.status === 401) { document.body.innerHTML = ''; location.reload(); } } catch (e) {} }, 3000);
  setInterval(() => { if (S.camps.some(c => c.status === 'running')) fetch('/api/mail/?a=tick', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: '{}' }).catch(() => {}); }, 60000);

  async function route() {
    clearInterval(S.timer); const h = location.hash.replace(/^#/, '') || '/';
    $$('.ntabs a').forEach(a => a.classList.toggle('on', (h.startsWith('/accounts') && a.dataset.v === 'accounts') || ((h === '/' || h.startsWith('/c/')) && a.dataset.v === 'camps')));
    try {
      if (h.startsWith('/accounts')) return await viewAccounts();
      if (h.startsWith('/new')) return await viewNew();
      if (h.startsWith('/c/')) return await viewCampaign(h.slice(3));
      return await viewCamps();
    } catch (e) { fail(e); }
  }
  addEventListener('hashchange', route);

  /* ================= campaigns list ================= */
  const badge = s => `<span class="bd ${s}">${{ running: 'Sending', paused: 'Paused', done: 'Finished', cancelled: 'Cancelled' }[s] || s}</span>`;
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  async function viewCamps() {
    V().innerHTML = `<div class="wrap"><div class="hd"><h1>Campaigns</h1></div><div id="cl" class="cl"><div class="ld"><span class="spin"></span> Loading…</div></div></div>`;
    const load = async () => {
      S.camps = await api('o.list'); const el = $('#cl'); if (!el) return;
      if (!S.camps.length) { el.innerHTML = `<div class="emp">${ic('send')}<h3>No campaigns yet</h3><p>Upload a sheet or write a template, check every email, then let Telebuck send them at random times inside your working hours.</p><a class="btn p" href="#/new">${ic('plus')}Create your first campaign</a></div>`; return; }
      el.innerHTML = S.camps.map(c => { const s = c.stats; return `<a class="cc" href="#/c/${c.id}"><div class="cc1"><b>${esc(c.name)}</b>${badge(c.status)}</div>
        <div class="bar"><i style="width:${pct(s.sent + s.failed, s.total)}%"></i></div>
        <div class="cc2"><span>${s.sent}/${s.total} sent</span><span>${ic('eye')} ${pct(s.opened, s.sent)}% opened</span><span>${ic('click')} ${s.clicked}</span><span>${ic('reply')} ${s.replied} replies</span>${s.bounced ? `<span class="r">${ic('bounce')} ${s.bounced}</span>` : ''}<span class="mu">${c.status === 'running' && s.next ? 'Next ' + rel(s.next) : 'Created ' + fmtT(c.createdAt)}</span></div>${c.note ? `<div class="note">${ic('warn')}${esc(c.note)}</div>` : ''}</a>`; }).join('');
    };
    await load(); S.timer = setInterval(() => load().catch(() => {}), 15000);
  }

  /* ================= accounts ================= */
  async function viewAccounts() {
    V().innerHTML = `<div class="wrap"><div class="hd"><h1>Sending accounts</h1></div>
      <div class="grid2"><section class="pnl"><h3>${ic('plus')} Connect an email account</h3><p class="mu">Just the email and password — Telebuck finds the server settings automatically and verifies them.</p>
        <form id="af" class="frm" autocomplete="off">
          <label>Email address<input name="email" type="email" required placeholder="you@company.com"></label>
          <label>Password <small class="mu">(or app password)</small><div class="pw"><input name="password" type="password" required autocomplete="new-password"><button type="button" class="ib" id="pe">${ic('eye')}</button></div></label>
          <div class="two"><label>Sender name<input name="name" placeholder="Mohit Rajput"></label><label>Max emails per day<input name="daily" type="number" min="1" max="500" value="40"></label></div>
          <details><summary>Manual server settings (only if auto-detect fails)</summary><div class="two"><label>SMTP host<input name="smtpHost" placeholder="smtp.example.com"></label><label>SMTP port<input name="smtpPort" type="number" placeholder="465"></label></div><div class="two"><label>IMAP host <small class="mu">(for reply tracking)</small><input name="imapHost" placeholder="imap.example.com"></label><label>IMAP port<input name="imapPort" type="number" placeholder="993"></label></div></details>
          <button class="btn p" id="ab">${ic('key')}Connect account</button>
          <p class="hint">${ic('info')}<span>Gmail, Yahoo and iCloud need an <b>App Password</b> (made in your account's security settings) when 2-step login is on. Passwords are stored encrypted and only used to send.</span></p>
        </form></section>
        <section class="pnl"><h3>${ic('server')} Connected</h3><div id="al"><div class="ld"><span class="spin"></span></div></div></section></div></div>`;
    $('#pe').onclick = () => { const i = $('#af [name=password]'); i.type = i.type === 'password' ? 'text' : 'password'; };
    const render = () => { const el = $('#al'); el.innerHTML = S.accts.length ? S.accts.map(a => `<div class="arow"><div class="acm">${ic('mail')}</div><div class="acb"><b>${esc(a.email)}</b><small>${esc(a.provider)} · ${esc(a.smtp)}${a.imap ? ' · reply tracking on' : ' · reply tracking off'}</small></div>
      <label class="dl">per day<input type="number" min="1" max="500" value="${a.daily}" data-id="${a.id}"></label><button class="ib" data-del="${a.id}" title="Remove">${ic('trash')}</button></div>`).join('') : '<p class="mu">No accounts yet. Connect one to start sending.</p>';
      $$('[data-del]', el).forEach(b => b.onclick = async () => { if (!confirm('Remove this account? Campaigns using it will pause.')) return; try { await api('o.acctDel', { id: b.dataset.del }); S.accts = S.accts.filter(x => x.id !== b.dataset.del); render(); toast('Account removed'); } catch (e) { fail(e); } });
      $$('.dl input', el).forEach(i => i.onchange = async () => { try { await api('o.acctUpd', { id: i.dataset.id, daily: +i.value }); toast('Daily limit saved'); } catch (e) { fail(e); } }); };
    $('#af').onsubmit = async e => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); const b = $('#ab'); busy(b, true, 'Finding server & verifying…');
      try { const a = await api('o.acctAdd', f); S.accts.push(a); render(); e.target.reset(); toast(`${ic('check')} Connected ${esc(a.email)} via ${esc(a.provider)}`); } catch (er) { fail(er); } busy(b, false); };
    S.accts = await api('o.accts'); render();
  }

  /* ================= new campaign wizard ================= */
  const W = { step: 1, mode: 'sheet', cols: [], rows: [], map: {}, tpl: { subject: '', body: '' }, files: [], allFiles: [], items: [], check: null, name: '', accounts: [], sched: { start: '', days: [1, 2, 3, 4, 5], from: '10:00', to: '18:00', gapMin: 3, gapMax: 9 }, random: true, trackOpen: true, trackClick: true, unsub: true, sig: true };
  const guess = (cols, re) => cols.find(c => re.test(c)) || '';
  function parseCSV(t) { const rows = []; let r = [], f = '', q = false; for (let i = 0; i < t.length; i++) { const c = t[i]; if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; } else if (c === '"') q = true; else if (c === ',' || c === '\t' || c === ';' && !t.includes(',')) { r.push(f); f = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; r.push(f); rows.push(r); r = []; f = ''; } else f += c; } if (f || r.length) { r.push(f); rows.push(r); } return rows.filter(x => x.some(v => String(v).trim())); }
  async function readSheet(file) {
    let grid; if (/\.(xlsx|xls|xlsm|ods)$/i.test(file.name)) { const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' }); grid = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: '', raw: false }); }
    else grid = parseCSV(await file.text());
    grid = grid.filter(r => r.some(v => String(v).trim())); if (grid.length < 1) throw new Error('The sheet is empty.');
    let head = grid[0].map((h, i) => String(h).trim() || 'Column ' + (i + 1)); let body = grid.slice(1);
    if (head.some(h => /@/.test(h))) { head = head.map((h, i) => /@/.test(h) ? 'email' : 'Column ' + (i + 1)); body = grid; } // no header row
    head = head.map((h, i) => head.indexOf(h) === i ? h : h + ' ' + (i + 1));
    return { cols: head, rows: body.map(r => Object.fromEntries(head.map((h, i) => [h, String(r[i] ?? '').trim()]))) };
  }
  const merge = (s, row) => String(s || '').replace(/\{\{\s*([^{}|]+?)\s*\}\}|\{([^{}|]+?)\}/g, (m, a, b) => { const k = (a || b).trim().toLowerCase(); const col = Object.keys(row).find(c => c.toLowerCase() === k || c.toLowerCase().replace(/\s+/g, '_') === k); if (col == null) return m; const v = row[col]; if (k === 'name' || k === 'first name' || k === 'first_name') return v; return v; });
  function buildItems() {
    const m = W.map, byName = Object.fromEntries(W.files.map(f => [f.name.toLowerCase(), f.id]));
    return W.rows.map(row => {
      const to = String(row[m.to] || '').trim(), name = m.name ? row[m.name] : '';
      const fileNames = m.files ? String(row[m.files] || '').split(/[,;\n]/).map(s => s.trim()).filter(Boolean) : [];
      const files = [...new Set([...W.allFiles, ...fileNames.map(n => byName[n.toLowerCase()] || 'missing-' + n)])];
      const r = { ...row, name: name || row.name || '', first_name: String(name || '').split(/\s+/)[0] };
      return W.mode === 'sheet' ? { to, name, subject: merge(row[m.subject] || '', r), body: merge(row[m.body] || '', r), files } : { to, name, subject: merge(W.tpl.subject, r), body: merge(W.tpl.body, r), files };
    });
  }
  async function viewNew() {
    if (!S.accts.length) S.accts = await api('o.accts').catch(() => []);
    const steps = ['Emails', 'Attachments', 'Check', 'Schedule & send'];
    V().innerHTML = `<div class="wrap"><div class="hd"><a class="ib" href="#/">${ic('back')}</a><h1>New campaign</h1></div><ol class="steps">${steps.map((s, i) => `<li class="${W.step === i + 1 ? 'on' : W.step > i + 1 ? 'dn' : ''}"><b>${i + 1}</b>${s}</li>`).join('')}</ol><div id="st"></div></div>`;
    ({ 1: step1, 2: step2, 3: step3, 4: step4 })[W.step]();
  }
  const go = n => { W.step = n; viewNew(); scrollTo(0, 0); };
  const nav = (back, next, label = 'Next') => `<div class="navb">${back ? `<button class="btn" id="bk">${ic('back')}Back</button>` : '<span></span>'}<button class="btn p" id="nx">${label}</button></div>`;

  function step1() {
    const el = $('#st'), cols = W.cols, colOpts = (k, req) => `<select data-map="${k}">${req ? '' : '<option value="">— none —</option>'}${cols.map(c => `<option ${W.map[k] === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>`;
    el.innerHTML = `<section class="pnl">
      <div class="seg"><button class="${W.mode === 'sheet' ? 'on' : ''}" data-m="sheet">${ic('file')}Sheet: one row per email</button><button class="${W.mode === 'tpl' ? 'on' : ''}" data-m="tpl">${ic('wand')}Template + recipient list</button></div>
      <p class="mu">${W.mode === 'sheet' ? 'Upload Excel or CSV with columns like <b>email, name, subject, body, attachment</b>. Each row becomes its own email.' : 'Upload or paste recipients, then write one subject and body. Use <b>{{name}}</b> or any column name to personalise, and <b>{Hi|Hello|Hey}</b> to vary words randomly per email.'}</p>
      <div class="dzn" id="dz">${ic('upload')}<div><b>${W.rows.length ? `${W.rows.length} rows loaded` : 'Drop your sheet here or click to choose'}</b><small>.xlsx, .xls, .csv</small></div><input type="file" id="sf" accept=".xlsx,.xls,.csv,.tsv,.txt,.ods" hidden></div>
      <div class="lnks"><a href="#" id="smp">${ic('dl')}Download a sample sheet</a>${W.mode === 'tpl' ? `<a href="#" id="pst">Or paste a list</a>` : ''}</div>
      ${W.rows.length ? `<div class="map"><h4>Match your columns</h4><div class="mapg">
        <label>Recipient email *${colOpts('to', true)}</label><label>Name${colOpts('name')}</label>
        ${W.mode === 'sheet' ? `<label>Subject *${colOpts('subject', true)}</label><label>Body / message *${colOpts('body', true)}</label>` : ''}<label>Attachment file name(s)${colOpts('files')}</label></div>
        <div class="tbl sm"><table><tr>${cols.slice(0, 6).map(c => `<th>${esc(c)}</th>`).join('')}</tr>${W.rows.slice(0, 4).map(r => `<tr>${cols.slice(0, 6).map(c => `<td>${esc(String(r[c]).slice(0, 60))}</td>`).join('')}</tr>`).join('')}</table></div></div>` : ''}
      ${W.mode === 'tpl' ? `<div class="frm tpl"><label>Subject *<input id="ts" value="${esc(W.tpl.subject)}" placeholder="{Quick question|Idea} for {{company}}"></label>
        <label>Body *<textarea id="tb" rows="12" placeholder="Hi {{name}},&#10;&#10;I'm Mohit from Telebuck…">${esc(W.tpl.body)}</textarea></label>
        ${cols.length ? `<div class="fchips">${['first_name', ...cols].map(c => `<button type="button" data-ins="${esc(c)}">{{${esc(c)}}}</button>`).join('')}</div>` : ''}</div>` : ''}
    </section>${nav(false, true)}`;
    $$('[data-m]', el).forEach(b => b.onclick = () => { W.mode = b.dataset.m; step1(); });
    const pick = async f => { try { const r = await readSheet(f); W.cols = r.cols; W.rows = r.rows; W.map = { to: guess(r.cols, /e-?mail|^to$|recipient/i), name: guess(r.cols, /^(full )?name$|first.?name|contact/i), subject: guess(r.cols, /subject|title/i), body: guess(r.cols, /body|message|content|text/i), files: guess(r.cols, /attach|file/i) }; if (!W.name) W.name = f.name.replace(/\.[^.]+$/, ''); toast(`${r.rows.length} rows loaded`); step1(); } catch (e) { fail(e); } };
    $('#dz').onclick = () => $('#sf').click(); $('#sf').onchange = e => e.target.files[0] && pick(e.target.files[0]);
    $('#dz').ondragover = e => { e.preventDefault(); $('#dz').classList.add('ov2'); }; $('#dz').ondragleave = () => $('#dz').classList.remove('ov2'); $('#dz').ondrop = e => { e.preventDefault(); $('#dz').classList.remove('ov2'); e.dataTransfer.files[0] && pick(e.dataTransfer.files[0]); };
    $('#smp').onclick = e => { e.preventDefault(); const csv = W.mode === 'sheet' ? 'email,name,subject,body,attachment\r\nasha@example.com,Asha Rao,"Website for your restaurant","Hi Asha,\n\nI saw your restaurant online and…\n\nRegards,\nMohit",proposal.pdf\r\n' : 'email,name,company\r\nasha@example.com,Asha Rao,Cafe Co\r\n';
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = W.mode === 'sheet' ? 'telebuck-emails-sample.csv' : 'telebuck-recipients-sample.csv'; a.click(); };
    if ($('#pst')) $('#pst').onclick = e => { e.preventDefault(); const m = modal('Paste recipients', `<p class="mu">One per line: <b>email, name, company</b> (name and company optional).</p><textarea id="pt" rows="10" style="width:100%" placeholder="asha@example.com, Asha Rao, Cafe Co"></textarea>`, `<button class="btn p" id="pok">Use list</button>`);
      $('#pok', m.el).onclick = () => { const rows = $('#pt', m.el).value.split(/\n/).map(l => l.split(/[,\t;]/).map(s => s.trim())).filter(r => r[0] && /@/.test(r[0])); if (!rows.length) return toast('No email addresses found', { err: true });
        W.cols = ['email', 'name', 'company']; W.rows = rows.map(r => ({ email: r[0], name: r[1] || '', company: r[2] || '' })); W.map = { to: 'email', name: 'name', files: '' }; m.close(); step1(); }; };
    $$('[data-map]', el).forEach(s => s.onchange = () => { W.map[s.dataset.map] = s.value; });
    if ($('#ts')) { $('#ts').oninput = e => W.tpl.subject = e.target.value; $('#tb').oninput = e => W.tpl.body = e.target.value;
      let last = $('#tb'); ['#ts', '#tb'].forEach(q => $(q).addEventListener('focus', e => last = e.target));
      $$('[data-ins]', el).forEach(b => b.onclick = () => { const t = last, v = `{{${b.dataset.ins}}}`, s = t.selectionStart ?? t.value.length; t.value = t.value.slice(0, s) + v + t.value.slice(t.selectionEnd ?? s); t.dispatchEvent(new Event('input')); t.focus(); t.selectionStart = t.selectionEnd = s + v.length; }); }
    $('#nx').onclick = () => {
      if (!W.rows.length) return toast('Upload a sheet or paste recipients first.', { err: true });
      if (!W.map.to) return toast('Choose which column has the email address.', { err: true });
      if (W.mode === 'sheet' && (!W.map.subject || !W.map.body)) return toast('Choose the subject and body columns.', { err: true });
      if (W.mode === 'tpl' && (!W.tpl.subject.trim() || !W.tpl.body.trim())) return toast('Write the subject and body.', { err: true });
      go(2);
    };
  }

  function step2() {
    const el = $('#st'); const wanted = W.map.files ? [...new Set(W.rows.flatMap(r => String(r[W.map.files] || '').split(/[,;\n]/).map(s => s.trim()).filter(Boolean)))] : [];
    const have = new Set(W.files.map(f => f.name.toLowerCase())); const missing = wanted.filter(n => !have.has(n.toLowerCase()));
    el.innerHTML = `<section class="pnl"><h3>${ic('clip')} Attachments <small class="mu">(optional)</small></h3>
      <p class="mu">Upload files once. Tick <b>Every email</b> to attach a file to all emails${W.map.files ? ', or name files in your sheet\'s <b>' + esc(W.map.files) + '</b> column to attach them per row' : ''}. Up to 3 MB each.</p>
      <div class="dzn" id="fz">${ic('upload')}<div><b>Drop files here or click to upload</b><small>PDF, images, documents…</small></div><input type="file" id="ff" multiple hidden></div>
      ${missing.length ? `<div class="note">${ic('warn')}Your sheet mentions files not uploaded yet: <b>${missing.map(esc).join(', ')}</b></div>` : ''}
      <div class="flist">${W.files.map(f => `<div class="fi2">${ic('clip')}<b>${esc(f.name)}</b><small>${fmtSize(f.size)}</small><label class="sw ${W.allFiles.includes(f.id) ? 'on' : ''}" data-all="${f.id}"><i></i>Every email</label><button class="ib" data-rm="${f.id}">${ic('x')}</button></div>`).join('')}</div>
    </section>${nav(true, true)}`;
    const up = async list => { for (const f of list) { if (f.size > 3.2 * 1048576) { toast(`${esc(f.name)} is over 3 MB`, { err: true }); continue; }
      const data = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(String(fr.result).split(',')[1] || ''); fr.readAsDataURL(f); });
      try { toast('Uploading ' + esc(f.name) + '…', { ms: 1500 }); const r = await api('o.file', { name: f.name, type: f.type, data }); W.files = W.files.filter(x => x.name.toLowerCase() !== f.name.toLowerCase()); W.files.push({ id: r.id, name: f.name, size: f.size }); } catch (e) { fail(e); } } step2(); };
    $('#fz').onclick = () => $('#ff').click(); $('#ff').onchange = e => up([...e.target.files]);
    $('#fz').ondragover = e => e.preventDefault(); $('#fz').ondrop = e => { e.preventDefault(); up([...e.dataTransfer.files]); };
    $$('[data-all]', el).forEach(l => l.onclick = () => { const id = l.dataset.all; W.allFiles = W.allFiles.includes(id) ? W.allFiles.filter(x => x !== id) : [...W.allFiles, id]; step2(); });
    $$('[data-rm]', el).forEach(b => b.onclick = () => { W.files = W.files.filter(f => f.id !== b.dataset.rm); W.allFiles = W.allFiles.filter(x => x !== b.dataset.rm); step2(); });
    $('#bk').onclick = () => go(1); $('#nx').onclick = () => { W.check = null; go(3); };
  }

  function previewHtml(x) {
    const body = /<(p|div|br|a|b|strong|ul|ol|li|table|span|h[1-6])\b/i.test(x.body) ? x.body : esc(x.body).replace(/\n/g, '<br>');
    const nm = id => (W.files.find(f => f.id === id) || { name: id.replace(/^missing-/, '') + ' (missing)' }).name;
    return `<div class="pv"><div class="pvh"><div><small>To</small><b>${esc(x.name ? x.name + ' <' + x.to + '>' : x.to)}</b></div><div><small>Subject</small><b>${esc(x.subject)}</b></div>${x.files.length ? `<div><small>Attachments</small><b>${x.files.map(f => esc(nm(f))).join(', ')}</b></div>` : ''}</div>
      <iframe sandbox="" srcdoc="${esc(`<body style="font:14.5px/1.6 Arial,sans-serif;color:#1b1b1f;margin:16px">${body}</body>`)}"></iframe><p class="mu" style="margin-top:8px">{A|B} choices are picked randomly for each recipient when sending; your signature and an unsubscribe line are added automatically.</p></div>`;
  }
  async function step3() {
    const el = $('#st'); W.items = buildItems();
    el.innerHTML = `<section class="pnl"><div class="ld"><span class="spin"></span> Checking ${W.items.length} emails — addresses, mail servers, subject, body, fields, attachments…</div></section>`;
    try { W.check = await api('o.check', { items: W.items, accounts: ['x'] }); } catch (e) { el.innerHTML = `<section class="pnl"><div class="note">${ic('err')}${esc(e.message)}</div></section>${nav(true, false)}`; $('#bk').onclick = () => go(2); $('#nx').remove(); return; }
    const c = W.check; let filt = 'all';
    const draw = () => {
      const rows = c.rows.filter(r => filt === 'all' || (filt === 'err' ? r.issues.some(x => x.lvl === 'err') : filt === 'warn' ? r.issues.some(x => x.lvl === 'warn') && !r.issues.some(x => x.lvl === 'err') : !r.issues.length));
      el.innerHTML = `<section class="pnl"><h3>${ic('check')} Check every email before sending</h3>
        <div class="pills"><button class="pl ${filt === 'all' ? 'on' : ''}" data-f="all">All ${c.rows.length}</button><button class="pl ok ${filt === 'ok' ? 'on' : ''}" data-f="ok">${ic('check')}${c.rows.filter(r => !r.issues.length).length} perfect</button><button class="pl wn ${filt === 'warn' ? 'on' : ''}" data-f="warn">${ic('warn')}${c.warn} warnings</button><button class="pl er ${filt === 'err' ? 'on' : ''}" data-f="err">${ic('err')}${c.err} errors (won't send)</button></div>
        <div class="tbl"><table><tr><th>#</th><th>To</th><th>Subject</th><th>Result</th><th></th></tr>${rows.slice(0, 500).map(r => { const x = W.items[r.i], e = r.issues.some(q => q.lvl === 'err'), w = r.issues.length && !e;
          return `<tr class="${e ? 'er' : w ? 'wn' : ''}"><td>${r.i + 1}</td><td>${esc(x.to || '—')}</td><td>${esc(x.subject).slice(0, 70)}</td><td>${r.issues.length ? r.issues.map(q => `<div class="iss ${q.lvl}">${ic(q.lvl === 'err' ? 'err' : 'warn')}${esc(q.m)}</div>`).join('') : `<span class="iss ok">${ic('check')}Ready</span>`}</td><td><button class="btn sm" data-pv="${r.i}">${ic('eye')}Preview</button></td></tr>`; }).join('')}</table></div>
        ${c.err ? `<p class="hint">${ic('info')}<span>Rows with errors are skipped. Fix them in your sheet and upload again if you want them sent.</span></p>` : ''}</section>${nav(true, true, c.ok ? `Continue with ${c.ok} emails` : 'Nothing to send')}`;
      $$('[data-f]', el).forEach(b => b.onclick = () => { filt = b.dataset.f; draw(); });
      $$('[data-pv]', el).forEach(b => b.onclick = () => { const i = +b.dataset.pv, r = c.rows[i]; modal('Preview · email ' + (i + 1), (r.issues.length ? r.issues.map(q => `<div class="iss ${q.lvl}">${ic(q.lvl === 'err' ? 'err' : 'warn')}${esc(q.m)}</div>`).join('') : '') + previewHtml(W.items[i])); });
      $('#bk').onclick = () => go(2); $('#nx').onclick = () => { if (!c.ok) return toast('Every row has an error — fix the sheet first.', { err: true }); go(4); };
    };
    draw();
  }

  function step4() {
    const el = $('#st'), s = W.sched, ok = W.check ? W.check.ok : 0; if (!W.accounts.length && S.accts.length) W.accounts = [S.accts[0].id];
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const est = () => { const per = S.accts.filter(a => W.accounts.includes(a.id)).reduce((n, a) => n + a.daily, 0); const [fh, fm] = s.from.split(':').map(Number), [th, tm] = s.to.split(':').map(Number); const win = (th * 60 + tm) - (fh * 60 + fm);
      const byGap = Math.max(1, Math.floor(win / ((+s.gapMin + +s.gapMax) / 2))); const perDay = Math.min(per || 1, byGap); const d = Math.ceil(ok / perDay); return `${ok} emails · about ${perDay}/day · ~${d} sending day${d > 1 ? 's' : ''}`; };
    el.innerHTML = `<section class="pnl frm"><div class="two"><label>Campaign name<input id="cn" value="${esc(W.name)}" placeholder="December outreach"></label><label>Start<input id="cs" type="datetime-local" value="${esc(s.start)}"><small class="mu">Empty = start now</small></label></div>
      <h4>${ic('mail')} Send from</h4>${S.accts.length ? `<div class="acl">${S.accts.map(a => `<label class="ck"><input type="checkbox" value="${a.id}" ${W.accounts.includes(a.id) ? 'checked' : ''}><span><b>${esc(a.email)}</b><small>${a.daily}/day · ${esc(a.provider)}</small></span></label>`).join('')}</div><p class="mu">With several accounts, emails rotate between them.</p>` : `<div class="note">${ic('warn')}No sending account yet. <a href="#/accounts">Connect one</a> first.</div>`}
      <h4>${ic('cal')} Random time distribution</h4>
      <div class="days">${days.map((d, i) => `<button type="button" class="${s.days.includes(i) ? 'on' : ''}" data-d="${i}">${d}</button>`).join('')}</div>
      <div class="four"><label>From<input id="hf" type="time" value="${s.from}"></label><label>To<input id="ht" type="time" value="${s.to}"></label><label>Random gap — min (minutes)<input id="gn" type="number" min="1" value="${s.gapMin}"></label><label>max (minutes)<input id="gx" type="number" min="1" value="${s.gapMax}"></label></div>
      <p class="est" id="est">${ic('clock')}${est()}</p>
      <h4>${ic('chart')} Options</h4><div class="opts">
        <label class="sw ${W.random ? 'on' : ''}" data-o="random"><i></i>${ic('shuffle')}Shuffle sending order</label>
        <label class="sw ${W.trackOpen ? 'on' : ''}" data-o="trackOpen"><i></i>Track opens</label>
        <label class="sw ${W.trackClick ? 'on' : ''}" data-o="trackClick"><i></i>Track link clicks</label>
        <label class="sw ${W.unsub ? 'on' : ''}" data-o="unsub"><i></i>Unsubscribe link</label>
        <label class="sw ${W.sig ? 'on' : ''}" data-o="sig"><i></i>Add my signature</label></div>
      <h4>${ic('test')} Send a test first</h4><div class="tst"><input id="tt" type="email" placeholder="your@email.com" value="${esc(LS.get('testTo', ''))}"><button class="btn" id="tb2">${ic('send')}Send test of email 1</button></div>
    </section>${nav(true, true, `${ic('send')}Launch campaign`)}`;
    const upd = () => { $('#est').innerHTML = ic('clock') + est(); };
    $('#cn').oninput = e => W.name = e.target.value; $('#cs').oninput = e => s.start = e.target.value;
    ['hf:from', 'ht:to', 'gn:gapMin', 'gx:gapMax'].forEach(p => { const [id, k] = p.split(':'); $('#' + id).oninput = e => { s[k] = e.target.value; upd(); }; });
    $$('.acl input', el).forEach(i => i.onchange = () => { W.accounts = $$('.acl input:checked', el).map(x => x.value); upd(); });
    $$('[data-d]', el).forEach(b => b.onclick = () => { const d = +b.dataset.d; s.days = s.days.includes(d) ? s.days.filter(x => x !== d) : [...s.days, d]; b.classList.toggle('on'); upd(); });
    $$('[data-o]', el).forEach(l => l.onclick = () => { const k = l.dataset.o; W[k] = !W[k]; l.classList.toggle('on', W[k]); });
    const ready = () => W.items.filter((x, i) => !W.check.rows[i].issues.some(q => q.lvl === 'err'));
    $('#tb2').onclick = async () => { const to = $('#tt').value.trim(); if (!W.accounts[0]) return toast('Choose a sending account first.', { err: true }); LS.set('testTo', to); const b = $('#tb2'); busy(b, true, 'Sending…');
      try { await api('o.test', { acct: W.accounts[0], to, item: ready()[0] }); toast(`${ic('check')} Test sent to ${esc(to)}`); } catch (e) { fail(e); } busy(b, false); };
    $('#bk').onclick = () => go(3);
    $('#nx').onclick = async () => {
      if (!W.accounts.length) return toast('Choose at least one sending account.', { err: true });
      if (+s.gapMax < +s.gapMin) return toast('Max gap must be at least the min gap.', { err: true });
      const b = $('#nx'); busy(b, true, 'Scheduling…');
      try {
        const r = await api('o.launch', { name: W.name || 'Campaign', items: ready(), accounts: W.accounts, sched: { start: s.start ? new Date(s.start).getTime() : 0, tzOff: -new Date().getTimezoneOffset(), days: s.days, from: s.from, to: s.to, gapMin: +s.gapMin, gapMax: +s.gapMax }, random: W.random, trackOpen: W.trackOpen, trackClick: W.trackClick, unsub: W.unsub, sig: W.sig });
        toast(`${ic('check')} Campaign launched — first email ${rel(r.first)}, last ${fmtT(r.last)}`, { ms: 7000 });
        Object.assign(W, { step: 1, cols: [], rows: [], map: {}, tpl: { subject: '', body: '' }, files: [], allFiles: [], items: [], check: null, name: '' }); location.hash = '#/c/' + r.id;
      } catch (e) { fail(e); busy(b, false); }
    };
  }

  /* ================= campaign detail ================= */
  const stChip = r => r.rep ? `<span class="sc rp">${ic('reply')}Replied</span>` : r.bnc ? `<span class="sc bn">${ic('bounce')}Bounced</span>` : ({ q: `<span class="sc q">${ic('clock')}Scheduled</span>`, w: `<span class="sc q"><span class="spin"></span>Sending</span>`, s: `<span class="sc s">${ic('check')}Sent</span>`, r: `<span class="sc rp">${ic('reply')}Replied</span>`, f: `<span class="sc f">${ic('err')}Failed</span>`, x: `<span class="sc x">Cancelled</span>` })[r.st] || r.st;
  async function viewCampaign(id) {
    let c = null, filt = 'all';
    V().innerHTML = `<div class="wrap"><div class="ld"><span class="spin"></span> Loading…</div></div>`;
    const draw = () => {
      const s = c.stats, rows = c.rows.filter(r => filt === 'all' || (filt === 'q' && r.st === 'q') || (filt === 's' && (r.st === 's' || r.st === 'r')) || (filt === 'o' && r.opens) || (filt === 'r' && r.rep) || (filt === 'f' && (r.st === 'f' || r.bnc)));
      if (c.status === 'cancelled') c.rows.forEach(r => { if (r.st === 'q') r.st = 'x'; });
      V().innerHTML = `<div class="wrap"><div class="hd"><a class="ib" href="#/">${ic('back')}</a><h1>${esc(c.name)}</h1>${badge(c.status)}<span class="sp"></span>
        ${c.status === 'running' ? `<button class="btn" data-op="pause">${ic('pause')}Pause</button>` : ''}${c.status === 'paused' ? `<button class="btn p" data-op="resume">${ic('play')}Resume</button>` : ''}${['running', 'paused'].includes(c.status) ? `<button class="btn" data-op="cancel">${ic('stop')}Cancel</button>` : ''}
        <button class="btn" id="csv">${ic('dl')}Export</button>${c.status !== 'running' ? `<button class="ib" data-op="delete" title="Delete">${ic('trash')}</button>` : ''}</div>
        ${c.note ? `<div class="note">${ic('warn')}${esc(c.note)}</div>` : ''}
        <div class="tiles"><div><small>Total</small><b>${s.total}</b></div><div><small>Sent</small><b>${s.sent}</b><i>${pct(s.sent, s.total)}%</i></div><div><small>Scheduled</small><b>${s.queued}</b><i>${s.next ? 'next ' + rel(s.next) : '—'}</i></div><div><small>Opened</small><b>${s.opened}</b><i>${pct(s.opened, s.sent)}%</i></div><div><small>Clicked</small><b>${s.clicked}</b><i>${pct(s.clicked, s.sent)}%</i></div><div><small>Replied</small><b>${s.replied}</b><i>${pct(s.replied, s.sent)}%</i></div><div class="${s.bounced + s.failed ? 'r' : ''}"><small>Bounced / failed</small><b>${s.bounced + s.failed}</b></div></div>
        <p class="mu sch">${ic('cal')}${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].filter((d, i) => c.sched.days.includes(i)).join(', ')} · ${String(c.sched.from / 60 | 0).padStart(2, '0')}:${String(c.sched.from % 60).padStart(2, '0')}–${String(c.sched.to / 60 | 0).padStart(2, '0')}:${String(c.sched.to % 60).padStart(2, '0')} · random gap ${c.sched.gapMin}–${c.sched.gapMax} min${c.random ? ' · shuffled' : ''}${s.last ? ' · last email ~' + fmtT(s.last) : ''}</p>
        <div class="pills">${[['all', 'All'], ['q', 'Scheduled'], ['s', 'Sent'], ['o', 'Opened'], ['r', 'Replied'], ['f', 'Failed / bounced']].map(([k, l]) => `<button class="pl ${filt === k ? 'on' : ''}" data-f="${k}">${l}</button>`).join('')}</div>
        <div class="tbl"><table><tr><th>#</th><th>To</th><th>Subject</th><th>From</th><th>Time</th><th>Status</th><th>${ic('eye')}</th><th>${ic('click')}</th></tr>
        ${rows.map(r => `<tr data-pv="${r.i}"><td>${r.i + 1}</td><td>${esc(r.name ? r.name : r.to)}<small>${r.name ? esc(r.to) : ''}</small></td><td>${esc(r.subject).slice(0, 60)}${r.files ? ' ' + ic('clip', 'xs') : ''}</td><td><small>${esc(r.from)}</small></td><td>${r.sentAt ? fmtT(r.sentAt) : r.st === 'q' ? fmtT(r.at) + `<small>${rel(r.at)}</small>` : '—'}</td><td>${stChip(r)}${r.err && r.st !== 's' ? `<small class="r">${esc(r.err)}</small>` : ''}</td><td>${r.opens ? ic('check', 'ok') : ''}</td><td>${r.clicks ? ic('check', 'ok') : ''}</td></tr>`).join('')}</table></div></div>`;
      $$('[data-f]').forEach(b => b.onclick = () => { filt = b.dataset.f; draw(); });
      $$('[data-op]').forEach(b => b.onclick = async () => { const op = b.dataset.op; if (op === 'cancel' && !confirm('Cancel this campaign? Scheduled emails will not be sent.')) return; if (op === 'delete' && !confirm('Delete this campaign and its stats?')) return;
        busy(b, true); try { const r = await api('o.ctl', { id, op }); if (r.deleted) { location.hash = '#/'; return; } toast('Campaign ' + r.status); await load(); } catch (e) { fail(e); busy(b, false); } });
      $$('tr[data-pv]').forEach(tr => tr.onclick = async () => { try { const p = await api('o.preview', { id, i: +tr.dataset.pv }); modal('Email ' + (+tr.dataset.pv + 1), `<div class="pv"><div class="pvh"><div><small>To</small><b>${esc(p.to)}</b></div><div><small>Subject</small><b>${esc(p.subject)}</b></div></div><iframe sandbox="" srcdoc="${esc('<body style="font:14.5px/1.6 Arial,sans-serif;margin:16px">' + p.html + '</body>')}"></iframe></div>`); } catch (e) { fail(e); } });
      $('#csv').onclick = () => { const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"'; const lines = [['#', 'to', 'name', 'subject', 'from', 'scheduled', 'sent', 'status', 'opened', 'clicked', 'replied', 'bounced', 'error'].join(',')].concat(c.rows.map(r => [r.i + 1, r.to, r.name, r.subject, r.from, r.at ? new Date(r.at).toISOString() : '', r.sentAt ? new Date(r.sentAt).toISOString() : '', r.st, r.opens ? 'yes' : '', r.clicks ? 'yes' : '', r.rep ? 'yes' : '', r.bnc ? 'yes' : '', r.err || ''].map(q).join(',')));
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/csv' })); a.download = c.name.replace(/[^\w-]+/g, '-') + '.csv'; a.click(); };
    };
    const load = async () => { c = await api('o.get', { id }); if (location.hash === '#/c/' + id) draw(); };
    await load(); S.timer = setInterval(() => { if (!$('.ov')) load().catch(() => {}); }, 15000);
  }

  route();
})();
