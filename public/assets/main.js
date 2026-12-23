/* Telebuck main site interactions — transform/opacity only, rAF-throttled, observer-driven */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* preloader (once per session) */
const pl = $('.pl');
const start = () => { document.documentElement.classList.add('ready'); $$('.hero .ln, .ph .ln, .hero [data-r], .ph [data-r], .hx .ln, .hx [data-r]').forEach(l => l.classList.add('vis')); };
if (pl) {
  if (reduce || sessionStorage.getItem('tb-pre')) { pl.remove(); start(); }
  else {
    sessionStorage.setItem('tb-pre', '1');
    const b = $('.bar i', pl), n = $('[data-pc]', pl), t0 = performance.now(), D = 1100;
    (function tick(t) { const p = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - p, 3); b.style.transform = `scaleX(${e})`; n.textContent = String(Math.round(e * 100)).padStart(2, '0');
      if (p < 1) requestAnimationFrame(tick); else { pl.classList.add('out'); setTimeout(start, 250); setTimeout(() => pl.remove(), 1100); } })(t0);
  }
} else requestAnimationFrame(start);

/* reveal */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
const watch = (root = document) => $$('[data-r]:not(.vis), .ln:not(.vis), .gc:not(.vis)', root).forEach(el => { if (!el.closest('.hero') && !el.closest('.hx') && !el.closest('.ph')) io.observe(el); });
watch();

/* counters */
const cio = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; cio.unobserve(e.target);
  const el = e.target, raw = el.dataset.count, m = raw.match(/^([^\d]*)([\d.,]+)(.*)$/); if (!m || reduce) return;
  const to = parseFloat(m[2].replace(/,/g, '')), t0 = performance.now(), D = 1400;
  (function f(t) { const p = Math.min(1, (t - t0) / D), v = to * (1 - Math.pow(1 - p, 4)); el.textContent = m[1] + (m[2].includes(',') ? Math.round(v).toLocaleString('en-US') : Math.round(v)) + m[3]; if (p < 1) requestAnimationFrame(f); })(t0);
}), { threshold: .4 });
$$('[data-count]').forEach(el => cio.observe(el));

/* header, progress, parallax, statement, horizontal — single rAF scroll loop */
const hd = $('.hd'), prog = $('.prog'), par = $('[data-par]'), words = $$('[data-words] span'), hz = $('[data-hz]');
let lastY = scrollY, ticking = false, hzW = 0;
const sizeHz = () => { if (!hz || innerWidth <= 800) { if (hz) hz.style.height = ''; return; } const tr = $('.tr', hz); hzW = tr.scrollWidth - innerWidth + 48; hz.style.height = (innerHeight + Math.max(0, hzW)) + 'px'; };
function frame() {
  ticking = false; const y = scrollY, H = document.documentElement.scrollHeight - innerHeight;
  if (hd) { hd.classList.toggle('hide', y > 300 && y > lastY && !document.body.classList.contains('menu')); hd.classList.toggle('sc', y > 40); }
  lastY = y;
  if (prog) prog.style.transform = `scaleX(${H > 0 ? y / H : 0})`;
  if (par && !reduce && y < innerHeight * 1.2) par.style.transform = `translate3d(0,${y * .18}px,0) scale(${1 + y * .00012})`;
  if (words.length) { const r = words[0].parentElement.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * .85 - r.top) / (r.height + innerHeight * .35))), k = Math.round(p * words.length); words.forEach((w, i) => w.classList.toggle('on', i < k)); }
  if (hz && hzW > 0 && innerWidth > 800) { const r = hz.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / (hz.offsetHeight - innerHeight))); $('.tr', hz).style.transform = `translate3d(${-p * hzW}px,0,0)`; }
}
const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', () => { sizeHz(); onScroll(); }, { passive: true });
addEventListener('load', sizeHz); sizeHz(); frame();

/* mobile menu */
const bg = $('.burger'), mn = $('.mnav');
bg && bg.addEventListener('click', () => { const on = mn.classList.toggle('on'); document.body.classList.toggle('menu', on); document.body.style.overflow = on ? 'hidden' : ''; });

/* clock */
const ck = $('[data-clock]'); if (ck) { const f = () => ck.textContent = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) + ' local'; f(); setInterval(f, 30000); }
$$('[data-top]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); }));

/* cursor + magnetic + follow circle */
const cur = $('.cur');
if (cur && fine && !reduce) {
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, run = false;
  const loop = () => { cx += (x - cx) * .22; cy += (y - cy) * .22; cur.style.transform = `translate3d(${cx}px,${cy}px,0)`; run = Math.abs(x - cx) + Math.abs(y - cy) > .3; if (run) requestAnimationFrame(loop); };
  addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; if (!run) { run = true; requestAnimationFrame(loop); } }, { passive: true });
  document.addEventListener('pointerover', e => { const t = e.target.closest('[data-cur],.wc,.wk'); cur.classList.toggle('big', !!t); if (t) $('span', cur).textContent = t.dataset.cur || 'Open'; });
  $$('[data-mag]').forEach(b => { b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .35}px)`; }); b.addEventListener('pointerleave', () => b.style.transform = ''); });
  const fc = $('[data-follow]'), sp = fc && fc.parentElement;
  if (fc) { let fx = 0, fy = 0; sp.addEventListener('pointermove', e => { const r = sp.getBoundingClientRect(); fx = (e.clientX - r.left - r.width * .3) * .25; fy = (e.clientY - r.top - r.height * .3) * .25; fc.style.transform = `translate3d(${fx}px,${fy}px,0)`; }, { passive: true }); fc.style.transition = 'transform .9s cubic-bezier(.2,.7,.2,1)'; }
} else if (cur) cur.remove();

/* lazy image fade */
const imgDone = i => i.removeAttribute('data-l');
const lazy = (root = document) => $$('img[data-l]', root).forEach(i => { if (i.complete && i.naturalWidth) return imgDone(i); i.addEventListener('load', () => imgDone(i), { once: true }); i.addEventListener('error', () => { if (!i.dataset.retry) { i.dataset.retry = 1; i.src = i.src.split('?')[0] + '?r=' + Date.now(); } else imgDone(i); }); });
lazy();


/* ---------- animated dot-sphere (canvas, pauses off-screen) ---------- */
function Orb(cv) {
  const kind = cv.dataset.orb, ink = kind === 'ink', ctx = cv.getContext('2d');
  const N = kind === 'hero' ? 1100 : 700, P = [], GA = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) { const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), t = GA * i; P.push([Math.cos(t) * r, y, Math.sin(t) * r]); }
  const SAT = [[1.42, 0, .9, '#FF6D00', 6], [1.55, 2.1, .6, '#6028F0', 6], [1.3, 4.2, 1.25, ink ? '#0b0b0b' : '#FF7A00', 4]];
  let W = 0, H = 0, dpr = 1, on = false, ry = 0, tx = 0, ty = 0, mx = 0, my = 0, t0 = performance.now();
  const size = () => { const r = cv.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); };
  const rot = (p, a, b) => { let [x, y, z] = p; const ca = Math.cos(a), sa = Math.sin(a); [x, z] = [x * ca - z * sa, x * sa + z * ca]; const cb = Math.cos(b), sb = Math.sin(b); [y, z] = [y * cb - z * sb, y * sb + z * cb]; return [x, y, z]; };
  function draw(now) {
    if (!W) size();
    const dt = Math.min(50, now - t0); t0 = now; ry += dt * .00018; tx += (mx - tx) * .05; ty += (my - ty) * .05;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const R = Math.min(W, H) * (kind === 'hero' ? .46 : .4), cx = W * .5, cy = H * (kind === 'hero' ? .42 : .5), a = ry + tx * .6, b = -.35 + ty * .4;
    const base = ink ? '11,11,11' : '240,240,236';
    for (let i = 0; i < N; i++) {
      const q = rot(P[i], a, b), s = 1 / (1.9 - q[2] * .55), al = .14 + (q[2] + 1) * .42, d = (q[2] > .2 ? 2.3 : 1.4) * s;
      ctx.fillStyle = 'rgba(' + base + ',' + al.toFixed(2) + ')'; ctx.fillRect(cx + q[0] * R * s - d / 2, cy + q[1] * R * s - d / 2, d, d);
    }
    SAT.forEach(([rr, ph, sp, col, sz], k) => {
      const ang = now * .00035 * sp + ph, p = rot([Math.cos(ang) * rr, Math.sin(ang * .7 + k) * .45, Math.sin(ang) * rr], 0, b), s = 1 / (1.9 - p[2] * .45);
      const px = cx + p[0] * R * s, py = cy + p[1] * R * s, n = Math.hypot(p[0], p[1], p[2]), u = [p[0] / n, p[1] / n, p[2] / n], us = 1 / (1.9 - u[2] * .55);
      ctx.strokeStyle = 'rgba(' + base + ',.28)'; ctx.lineWidth = 1; ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(cx + u[0] * R * us, cy + u[1] * R * us); ctx.lineTo(px, py); ctx.stroke(); ctx.setLineDash([]);
      const h = sz * 2.4 * s, c = sz * s; ctx.strokeStyle = col; ctx.globalAlpha = .6; ctx.strokeRect(px - h, py - h, h * 2, h * 2); ctx.globalAlpha = 1; ctx.fillStyle = col; ctx.fillRect(px - c, py - c, c * 2, c * 2);
    });
    if (on && !reduce) requestAnimationFrame(draw);
  }
  new IntersectionObserver(es => { const v = es[0].isIntersecting; if (v && !on) { on = true; t0 = performance.now(); requestAnimationFrame(draw); } on = v; }).observe(cv);
  addEventListener('resize', () => { size(); if (reduce) draw(performance.now()); }, { passive: true });
  if (fine) addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  size(); draw(performance.now());
}
$$('canvas[data-orb]').forEach(Orb);


/* ---------- location-based currency ---------- */
const CUR = { USD: ['$', 1, 'en-US', 'United States'], INR: ['₹', 30, 'en-IN', 'India'], GBP: ['£', .8, 'en-GB', 'United Kingdom'], EUR: ['€', .92, 'de-DE', 'Europe'], AED: ['AED ', 3.67, 'en-US', 'UAE'], AUD: ['A$', 1.5, 'en-AU', 'Australia'], CAD: ['C$', 1.36, 'en-CA', 'Canada'], SGD: ['S$', 1.35, 'en-SG', 'Singapore'] };
const guessCur = () => {
  let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  const lang = (navigator.language || '').toUpperCase();
  if (/Kolkata|Calcutta/.test(tz) || lang.endsWith('-IN')) return 'INR';
  if (/London|Belfast|Guernsey|Jersey|Isle_of_Man/.test(tz) || lang.endsWith('-GB')) return 'GBP';
  if (/Dubai|Muscat/.test(tz) || lang.endsWith('-AE')) return 'AED';
  if (/^Australia\//.test(tz)) return 'AUD';
  if (/Singapore/.test(tz)) return 'SGD';
  if (/Toronto|Vancouver|Edmonton|Winnipeg|Halifax|Regina|St_Johns|Montreal/.test(tz)) return 'CAD';
  if (/^Europe\//.test(tz)) return 'EUR';
  return 'USD';
};
let curK = (() => { try { const s = localStorage.getItem('tb-cur'); if (s && CUR[s]) return s; } catch (e) {} return guessCur(); })();
const fmtP = (usd, per = '') => { const [sym, r, loc] = CUR[curK]; let v = usd * r; const step = curK === 'INR' ? (v >= 10000 ? 1000 : 100) : v >= 1000 ? 50 : v >= 100 ? 5 : 1; v = Math.round(v / step) * step; return sym + v.toLocaleString(loc) + per; };

/* budget ranges in the visitor's currency (India starts at ₹5,000) */
const paintBudget = () => { const b = document.querySelector('[data-budget]'); if (!b) return; const keep = b.selectedIndex;
  const L = curK === 'INR' ? ['₹5,000 – ₹15,000', '₹15,000 – ₹50,000', '₹50,000 – ₹1.5 lakh', '₹1.5 lakh – ₹5 lakh', '₹5 lakh – ₹15 lakh', '₹15 lakh+']
    : [[500, 1500], [1500, 5000], [5000, 15000], [15000, 50000], [50000]].map(([a, z]) => z ? fmtP(a) + ' – ' + fmtP(z) : fmtP(a) + '+');
  b.innerHTML = [...L, 'Not sure yet'].map(x => `<option>${x}</option>`).join(''); b.selectedIndex = keep > 0 && keep < L.length + 1 ? keep : 1; };
const paintCur = () => {
  $$('[data-p]').forEach(e => e.textContent = fmtP(+e.dataset.p, e.dataset.per || ''));
  const sel = $('[data-currency]'); if (sel) { if (!sel.options.length) sel.innerHTML = Object.entries(CUR).map(([k, v]) => `<option value="${k}">${k} — ${v[3]}</option>`).join(''); sel.value = curK; }
  const n = $('[data-curnote]'); if (n) n.textContent = curK === guessCur() ? '· detected from your location' : '';
  document.dispatchEvent(new Event('tb-cur'));
};
const csel = $('[data-currency]'); if (csel) csel.addEventListener('change', () => { curK = csel.value; try { localStorage.setItem('tb-cur', curK); } catch (e) {} paintCur(); paintBudget(); });
paintBudget();
paintCur();

/* ---------- estimate builder ---------- */
const EST = $('.estg');
if (EST && window.PRICING) {
  const PD = window.PRICING, F = n => $$(`[name=${n}]`, EST);
  const val = n => (F(n).find(i => i.checked) || {}).value;
  const calc = () => {
    const t = val('type'), s = +val('size'), c = val('care'), f = F('feat').filter(i => i.checked).map(i => i.value);
    const T = PD.TYPES.find(x => x[0] === t), S = PD.SIZES[s][1], C = PD.CARE.find(x => x[0] === c);
    const wk = Math.round(T[3] * (0.6 + S * 0.5) + f.length * .5), wks = Math.max(1, wk - 1) + '–' + (wk + 1) + ' weeks';
    $('[data-ty]').textContent = T[1]; $('[data-wk]').textContent = wks; const w2 = $('[data-wk2]'); if (w2) w2.textContent = wks;
    const lines = [T[1] + ' · ' + PD.SIZES[s][0], ...f.map(k => PD.FEATURES.find(x => x[0] === k)[1]), C[1] + ' plan'];
    $('[data-list]').innerHTML = lines.map(l => `<span>✓ ${esc(l)}</span>`).join('');
    const msg = `Project plan from telebuck.com\n${lines.join('\n')}\nTimeline: ${wks} approx.`;
    $('[data-send]').href = '/contact/?s=' + encodeURIComponent(T[1]) + '&est=' + encodeURIComponent(msg);
    $('[data-see]').href = '/work/?f=' + encodeURIComponent(PD.map[t]);
    $$('.feats input', EST).forEach(i => { const off = (i.value === 'book' && t === 'booking') || (i.value === 'appx' && t === 'app') || (i.value === 'pay' && t === 'shop'); i.disabled = off; if (off) i.checked = false; i.closest('label').classList.toggle('off', off); });
  };
  EST.addEventListener('change', calc); document.addEventListener('tb-cur', calc);
  const load = ([t, s, f, c]) => { F('type').forEach(i => i.checked = i.value === t); F('size').forEach(i => i.checked = +i.value === s); F('feat').forEach(i => i.checked = f.includes(i.value)); F('care').forEach(i => i.checked = i.value === c); calc(); $('#estimate').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); };
  $$('[data-pick]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); load([a.dataset.pick, 0, [], 'biz']); }));
  $$('[data-load]').forEach(b => b.addEventListener('click', () => load(JSON.parse(b.dataset.load))));
  const bar = $('[data-sumbar]'), sum = $('[data-sum]');
  if (bar && 'IntersectionObserver' in window) { let inEst = false, sumVis = false; const upd = () => bar.classList.toggle('on', inEst && !sumVis);
    new IntersectionObserver(es => { inEst = es[0].isIntersecting; upd(); }).observe($('.steps', EST));
    new IntersectionObserver(es => { sumVis = es[0].isIntersecting; upd(); }).observe(sum); }
  calc();
}
/* ---------- WORK GALLERY ---------- */
const G = $('[data-grid]');
if (G && window.WORK) {
  const ALL = window.WORK, PAGE = 24, qs = new URLSearchParams(location.search);
  const st = { f: qs.get('f') || 'All', i: qs.get('i') || '', q: qs.get('q') || '', n: PAGE };
  const sel = $('[data-ind]'), inp = $('[data-q]'), more = $('[data-more]'), cnt = $('[data-cnt]'), empty = $('[data-empty]');
  sel.value = st.i; inp.value = st.q;
  const U = (id, w) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=60`;
  const TV = window.THV ? '?v=' + window.THV : '';
  const thumb = x => { const d = x.t === 'Website' ? 's/' : '', n = x.s.split('/')[2];
    return `<img src="/assets/thumbs/${d}${n}.jpg${TV}" srcset="/assets/thumbs/${d}m/${n}.webp${TV} 480w, /assets/thumbs/${d}w/${n}.webp${TV} 960w" sizes="(max-width:700px) 92vw, 440px" alt="" loading="eager" decoding="async" data-l${x.t === 'Mobile app' ? ' class="mobt"' : ''}>`; };
  const card = (x, k) => `<a class="wc" href="${x.s}" style="animation-delay:${(k % PAGE % 6) * .05}s"><div class="im">${thumb(x)}<div class="ov"><div class="tg"><span>${esc(x.t)}</span>${x.t === 'Website' ? `<span>${esc(x.a)}</span>` : `<span>${esc(x.a)}</span>`}</div><div style="display:flex;justify-content:space-between;align-items:flex-end;gap:10px"><div class="nm">${esc(x.n)}</div>${x.t === 'Website' ? `<div class="sw">${x.c.map(c => `<i style="background:${c}"></i>`).join('')}</div>` : ''}</div></div><span class="go"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 17L17 7M8 7h9v9"/></svg></span></div><div class="bt"><b>${esc(x.i)}</b><span>${x.t === 'Website' ? 'Client + Admin' : esc(x.t) + ' demo'}</span></div></a>`;
  let list = [], shown = 0;
  const filter = () => { const q = st.q.toLowerCase().trim();
    list = ALL.filter(x => (st.f === 'All' || x.t === st.f) && (!st.i || x.k === st.i) && (!q || (x.n + ' ' + x.i + ' ' + x.t + ' ' + x.d + ' ' + x.g).toLowerCase().includes(q))); };
  const paint = (reset) => {
    if (reset) { G.innerHTML = ''; shown = 0; }
    const next = list.slice(shown, st.n); G.insertAdjacentHTML('beforeend', next.map((x, k) => card(x, shown + k)).join('')); shown += next.length; lazy(G);
    more.hidden = shown >= list.length; empty.hidden = list.length > 0;
    cnt.textContent = `Showing ${shown} of ${list.length} sample${list.length === 1 ? '' : 's'}`;
    $$('[data-f]').forEach(b => b.classList.toggle('on', b.dataset.f === st.f));
  };
  const sync = () => { const p = new URLSearchParams(); if (st.f !== 'All') p.set('f', st.f); if (st.i) p.set('i', st.i); if (st.q) p.set('q', st.q); history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : '')); };
  const go = () => { st.n = PAGE; filter(); paint(true); sync(); };
  $$('[data-f]').forEach(b => b.addEventListener('click', () => { st.f = b.dataset.f; if (st.f !== 'All' && st.f !== 'Website') { st.i = ''; sel.value = ''; } go(); }));
  sel.addEventListener('change', () => { st.i = sel.value; if (st.i) st.f = 'Website'; go(); });
  let qt; inp.addEventListener('input', () => { clearTimeout(qt); qt = setTimeout(() => { st.q = inp.value; go(); }, 140); });
  more.addEventListener('click', () => { st.n += PAGE; paint(); });
  new IntersectionObserver(es => { if (es[0].isIntersecting && !more.hidden) { st.n += PAGE; paint(); } }, { rootMargin: '600px' }).observe(more);
  if (st.i) st.f = 'Website';
  filter(); paint(true);
}

/* ---------- CONTACT ---------- */
const cf = $('[data-contact]');
if (cf) {
  const s = new URLSearchParams(location.search).get('s');
  if (s) { const k = s.toLowerCase(), want = /market|seo|ads/.test(k) ? 'Digital marketing' : /^ai|automat/.test(k) ? 'AI automation' : /store|commerce/.test(k) ? 'E-commerce' : /erp|crm/.test(k) ? 'ERP / CRM' : /app/.test(k) ? 'Mobile app' : /tool/.test(k) ? 'Internal tool' : /web/.test(k) ? 'Website' : ''; if (want) $$('input[name=svc]', cf).forEach(i => i.checked = i.value === want); }
  const est = new URLSearchParams(location.search).get('est'); if (est) cf.querySelector('[name=msg]').value = est + '\n\nAbout my business: ';
  cf.addEventListener('submit', async e => { e.preventDefault(); const d = new FormData(cf), o = Object.fromEntries(d); o.svc = d.getAll('svc').join(', '); o.at = new Date().toISOString(); o.page = location.pathname;
    try { const k = 'tb-enquiries', a = JSON.parse(localStorage.getItem(k) || '[]'); a.push(o); localStorage.setItem(k, JSON.stringify(a)); } catch (x) {}
    const btn = cf.querySelector('[type=submit]'), lbl = btn && btn.innerHTML; if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
    let ok = false, err = '';
    try { const r = await fetch('/api/contact/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(o) }); const j = await r.json().catch(() => ({})); ok = r.ok && j.ok; err = j.error || ''; } catch (x) {}
    if (!ok && /valid (email|phone)/.test(err)) { if (btn) { btn.disabled = false; btn.innerHTML = lbl; } alert(err); return; }
    const first = esc((o.name || '').split(' ')[0]);
    if (ok) { cf.parentElement.innerHTML = `<div class="okm"><b>✓</b><h3 class="h3" style="margin:18px 0 10px">Thanks, ${first}!</h3><p class="mu">We received your enquiry and sent a confirmation to ${esc(o.email)}. We reply within 24 hours.</p></div>`; return; }
    const body = `Name: ${o.name}\nEmail: ${o.email}\nPhone: ${o.phone || ''}\nCompany: ${o.company}\nServices: ${o.svc}\nBudget: ${o.budget}\nTimeline: ${o.timeline}\n\n${o.msg}`;
    cf.parentElement.innerHTML = `<div class="okm"><b>!</b><h3 class="h3" style="margin:18px 0 10px">Almost there, ${first}</h3><p class="mu">We couldn't send it automatically. Tap below to send it from your email app.</p><a class="btn ac" style="margin-top:26px" href="mailto:contact@telebuck.com?subject=${encodeURIComponent('Project enquiry — ' + o.svc)}&body=${encodeURIComponent(body)}">Send via email ↗</a></div>`;
  });
}

/* Luxury accent: muted palette, random per section, re-picked on each interaction (not on home) */
(() => {
  if (document.body.dataset.page === '/' ) return;
  const PAL = ['#C9785D', '#A8555F', '#7C93B5', '#8FAE8B', '#C98F9B', '#A08BBF', '#CDB07E', '#6FA3A0'];
  const pick = (not) => { let c; do c = PAL[Math.random() * PAL.length | 0]; while (c === not); return c; };
  const set = (el) => { const c = pick(el.style.getPropertyValue('--ac')); el.style.setProperty('--ac', c); el.style.setProperty('--ac2', c); };
  document.querySelectorAll('main section, section').forEach(set);
  const root = document.documentElement; set(root);
  document.addEventListener('change', (e) => { const s = e.target.closest('section'); if (s) set(s); });
  document.addEventListener('click', (e) => { if (e.target.closest('a[href],input,label,select')) return; const s = e.target.closest('button') && e.target.closest('section'); if (s) set(s); });
})();

/* work filter bar: hide on scroll down, reappear under header on scroll up; keep active chip in view */
(() => {
  const fb = document.querySelector('.fbar'), hd = document.querySelector('.hd'); if (!fb) return;
  const ph = document.createElement('div'); fb.before(ph);
  let raf = 0; const upd = () => { raf = 0; const stuck = ph.getBoundingClientRect().top < 0;
    const hidden = hd && hd.classList.contains('hide');
    if (hd) document.documentElement.style.setProperty('--hdh', hd.offsetHeight + 'px');
    fb.classList.toggle('up', stuck && hidden); fb.classList.toggle('dn', stuck && !hidden); };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => requestAnimationFrame(upd)); }, { passive: true });
  const fs = fb.querySelector('.fscroll');
  fb.addEventListener('click', e => { const c = e.target.closest('.chip'); if (c && fs) setTimeout(() => c.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }), 30); });
  if (fs) { const on = fs.querySelector('.chip.on'); if (on) fs.scrollLeft = on.offsetLeft - 20; }
})();

/* ===== Telebuck OS home interactions ===== */
(() => {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* module bay: auto-cycle, pause on hover/visibility */
  const bay = document.querySelector('.bay');
  if (bay) {
    const bs = [...bay.querySelectorAll('.mb')], ss = [...bay.querySelectorAll('.sch')], nm = bay.querySelector('[data-mname]');
    let cur = 0, tm = 0, vis = false, hold = false;
    const set = i => { cur = (i + bs.length) % bs.length; bs.forEach((b, k) => { b.classList.toggle('on', k === cur); b.setAttribute('aria-selected', k === cur); }); ss.forEach((x, k) => x.classList.toggle('on', k === cur)); if (nm) nm.textContent = bs[cur].querySelector('b').textContent.toUpperCase();
      const pr = bs[cur].querySelector('.pr'); pr.style.animation = 'none'; pr.offsetWidth; pr.style.animation = ''; arm(); };
    const arm = () => { clearTimeout(tm); if (vis && !hold && !RM) tm = setTimeout(() => set(cur + 1), 5000); };
    bs.forEach((b, i) => b.addEventListener('click', () => { set(i); if (innerWidth < 900) b.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' }); }));
    bay.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hold = true; bay.classList.add('paused'); clearTimeout(tm); } });
    bay.addEventListener('pointerleave', () => { hold = false; bay.classList.remove('paused'); set(cur); });
    new IntersectionObserver(es => { vis = es[0].isIntersecting; bay.classList.toggle('paused', !vis); vis ? set(cur) : clearTimeout(tm); }, { threshold: .3 }).observe(bay);
  }
  /* terminal: type lines when visible */
  const tw = document.querySelector('[data-term]');
  if (tw) {
    const L = JSON.parse(tw.dataset.term), pre = tw.querySelector('pre'), cls = { '$': 'c1', '›': '', '✓': 'c2', '⏻': 'c3' };
    const esc = t => t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
    const full = () => L.map(([a, b]) => `<b class="${cls[a] || ''}">${a}</b>${esc(b)}`).join('\n');
    if (RM) pre.innerHTML = full();
    else new IntersectionObserver((es, o) => { if (!es[0].isIntersecting) return; o.disconnect(); let li = 0, ci = 0, done = '';
      const step = () => { if (li >= L.length) { pre.innerHTML = done + '<span class="cur"></span>'; return; }
        const [a, b] = L[li]; ci += li === 0 ? 1 : 3; const part = b.slice(0, ci);
        pre.innerHTML = done + `<b class="${cls[a] || ''}">${a}</b>${esc(part)}<span class="cur"></span>`;
        if (ci >= b.length) { done += `<b class="${cls[a] || ''}">${a}</b>${esc(b)}\n`; li++; ci = 0; setTimeout(step, li === 1 ? 380 : 170); } else setTimeout(step, li === 0 ? 38 : 14); };
      step(); }, { threshold: .35 }).observe(tw);
  }
  /* stacking cards + circuit progress: one rAF on scroll */
  const cards = [...document.querySelectorAll('.sc')], circ = document.querySelector('[data-circ]'), nodes = circ ? [...circ.querySelectorAll('.cn')] : [];
  if ((cards.length || circ) && !RM) {
    let raf = 0;
    const tick = () => { raf = 0; const vh = innerHeight;
      cards.forEach((c, i) => { const nx = cards[i + 1]; const inn = c.firstElementChild; if (!nx) { inn.style.transform = ''; return; }
        const r = c.getBoundingClientRect(), rn = nx.getBoundingClientRect(); const k = Math.max(0, Math.min(1, 1 - (rn.top - r.top) / Math.max(1, r.height)));
        inn.style.transform = k ? `scale(${1 - k * .05})` : ''; inn.style.filter = k ? `brightness(${1 - k * .35})` : ''; });
      if (circ) { const r = circ.getBoundingClientRect(), p = Math.max(0, Math.min(1, (vh * .6 - r.top) / r.height)); circ.style.setProperty('--p', p.toFixed(3));
        nodes.forEach(n => n.classList.toggle('lit', n.getBoundingClientRect().top + 30 < vh * .6)); } };
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true }); addEventListener('resize', tick); tick();
  } else if (circ) { circ.style.setProperty('--p', 1); nodes.forEach(n => n.classList.add('lit')); }
  /* featured work cards: reveal on view + cursor glare/tilt */
  { const scs = [...document.querySelectorAll('.sc')];
    if (RM) scs.forEach(c => c.classList.add('on'));
    else { const io2 = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io2.unobserve(e.target); } }), { threshold: .2 }); scs.forEach(c => io2.observe(c)); }
    if (matchMedia('(hover:hover) and (min-width:901px)').matches) scs.forEach(c => { const im = c.querySelector('.sci'); if (!im) return;
      im.addEventListener('pointermove', e => { const r = im.getBoundingClientRect(); im.style.setProperty('--gx', (e.clientX - r.left) + 'px'); im.style.setProperty('--gy', (e.clientY - r.top) + 'px'); }, { passive: true }); }); }
  /* featured work: 3D ring driven by page scroll (pinned), plus drag / arrows / dots */
  { const box = document.querySelector('[data-c3]');
    if (box) { const pin = box.querySelector('.c3pin'), ring = box.querySelector('.c3r'), cs = [...ring.children], N = cs.length, st = 360 / N, dots = [...box.querySelectorAll('[data-d]')], stage = box.querySelector('.c3s'), num = box.querySelector('[data-cnum]');
      let cur = 0, tgt = 0, idx = -1, drag = false, moved = false, sx = 0, dOff = 0, raf = 0, vis = false;
      const geo = () => { const w = ring.offsetWidth; box.style.setProperty('--rad', Math.round(w / 2 / Math.tan(Math.PI / N) + 34) + 'px'); box.style.setProperty('--st', st + 'deg'); };
      const span = () => Math.max(1, pin.offsetHeight - innerHeight);
      const prog = () => Math.min(1, Math.max(0, -pin.getBoundingClientRect().top / span()));
      const paint = () => { ring.style.setProperty('--ang', cur.toFixed(2) + 'deg');
        const k = ((Math.round(-cur / st) % N) + N) % N;
        cs.forEach((c, i) => { let d = ((i * st + cur) % 360 + 360) % 360; if (d > 180) d -= 360; const a = Math.min(1, Math.abs(d) / 110);
          c.style.setProperty('--o', (1 - a * .85).toFixed(2)); c.style.setProperty('--b', (1 - a * .6).toFixed(2)); });
        if (k !== idx) { idx = k; cs.forEach((c, i) => { c.classList.toggle('on', i === idx); c.tabIndex = i === idx ? 0 : -1; }); dots.forEach((d, i) => d.setAttribute('aria-selected', i === idx)); if (num) num.textContent = String(idx + 1).padStart(2, '0'); } };
      const loop = () => { raf = 0; tgt = -prog() * (N - 1) * st + dOff; cur += (tgt - cur) * (RM ? 1 : .12); paint(); if (Math.abs(tgt - cur) > .02 || drag) raf = requestAnimationFrame(loop); };
      const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
      const go = i => { i = Math.max(0, Math.min(N - 1, i)); dOff = 0; const top = pin.getBoundingClientRect().top + scrollY; scrollTo({ top: top + span() * i / (N - 1), behavior: 'instant' }); kick(); };
      geo(); tgt = cur = -prog() * (N - 1) * st; paint();
      addEventListener('resize', () => { geo(); kick(); });
      addEventListener('scroll', kick, { passive: true });
      box.querySelector('[data-cprev]').onclick = () => go(idx - 1); box.querySelector('[data-cnext]').onclick = () => go(idx + 1);
      dots.forEach((d, i) => d.onclick = () => go(i));
      box.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { go(idx + 1); e.preventDefault(); } if (e.key === 'ArrowLeft') { go(idx - 1); e.preventDefault(); } });
      stage.addEventListener('pointerdown', e => { if (e.button) return; drag = true; moved = false; sx = e.clientX; kick(); });
      addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - sx; if (Math.abs(dx) > 6) moved = true; if (moved) { dOff = dx * .3; kick(); } }, { passive: true });
      addEventListener('pointerup', () => { if (!drag) return; drag = false; if (moved) go(Math.round(-(cur) / st)); });
      cs.forEach((c, i) => c.addEventListener('click', e => { if (moved || i !== idx) { e.preventDefault(); if (!moved) go(i); } }));
      stage.addEventListener('dragstart', e => e.preventDefault());
    } }
  /* HUD coordinates follow pointer over map */
  const co = document.querySelector('[data-coord]'), map = co && co.closest('.hmap');
  if (co && map) map.addEventListener('pointermove', e => { const r = map.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    co.textContent = `${(90 - y * 180).toFixed(2).padStart(6, '0')}${y < .5 ? 'N' : 'S'} · ${(x * 360 - 180).toFixed(2)}${x > .5 ? 'E' : 'W'}`; }, { passive: true });
  /* CTA idea → contact message */
  const ta = document.querySelector('.form textarea, form textarea'), idea = new URLSearchParams(location.search).get('idea');
  if (ta && idea && !ta.value) ta.value = 'Project idea: ' + idea;
})();

/* inner pages: draw schematics/gantt on view, services nav spy */
(() => {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { threshold: .3 });
  document.querySelectorAll('[data-draw]').forEach(el => io.observe(el));
  const nav = document.querySelector('[data-svn]'); if (!nav) return;
  const links = [...nav.querySelectorAll('a')], secs = links.map(a => document.querySelector(a.getAttribute('href')));
  const spy = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const i = secs.indexOf(e.target); links.forEach((a, k) => a.classList.toggle('on', k === i));
    if (innerWidth < 1000) nav.scrollTo({ left: links[i].offsetLeft - 24, behavior: 'smooth' }); }), { rootMargin: '-40% 0px -55% 0px' });
  secs.forEach(s => s && spy.observe(s));
})();
})();/* hero: white strip between black corners follows the cursor; accent shifts orange -> purple */
(() => {
  const hx = document.querySelector('.hx'), sp = hx && hx.querySelector('.hxsp'); if (!sp) return;
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches, desk = matchMedia('(min-width:901px)').matches, SK = 13, W = 68;
  let c = 50, tc = 50, w = 0, tw = W, run = false;
  const set = () => {
    const h = w / 2, P = x => x.toFixed(2);
    hx.style.setProperty('--l1', P(c - h + SK)); hx.style.setProperty('--r1', P(c + h + SK));
    hx.style.setProperty('--l2', P(c - h - SK)); hx.style.setProperty('--r2', P(c + h - SK));
    hx.style.setProperty('--hp', P(Math.min(100, Math.max(0, (c - 20) / 60 * 100))));
  };
  const tick = () => { c += (tc - c) * .08; w += (tw - w) * .07; set(); if (Math.abs(tc - c) > .05 || Math.abs(tw - w) > .05) requestAnimationFrame(tick); else { c = tc; w = tw; set(); run = false; } };
  const go = () => { if (!run) { run = true; requestAnimationFrame(tick); } };
  if (reduce) { w = W; set(); } else go();
  if (desk) {
    hx.addEventListener('pointermove', e => { const r = hx.getBoundingClientRect(); tc = Math.min(80, Math.max(20, (e.clientX - r.left) / r.width * 100)); go(); });
    hx.addEventListener('pointerleave', () => { tc = 50; go(); });
  } else if (!reduce) { // touch: accent breathes between brand colours
    let t0 = performance.now(), vis = true; new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) requestAnimationFrame(loop); }).observe(hx);
    const loop = t => { if (!vis) return; hx.style.setProperty('--hp', ((Math.sin((t - t0) / 2200) + 1) * 50).toFixed(1)); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
})();
/* moving strip: page headers (full) + the head of every section (white on dark, black on light); follows the cursor on desktop */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches, desk = matchMedia('(min-width:901px)').matches;
  const headOf = sec => { const wrap = sec.querySelector(':scope > .wrap'); if (!wrap) return null; const h2 = wrap.querySelector('h2'); if (!h2) return null; let e = h2; while (e.parentElement && e.parentElement !== wrap) e = e.parentElement; return e.parentElement === wrap ? e : null; };
  if (!desk) return; // phones: only the home hero keeps the strip
  const hosts = [...document.querySelectorAll('.ph'), ...document.querySelectorAll('main section.sec')].filter(x => !x.closest('.hx') && !x.matches('.cta2,.svx'));
  hosts.forEach(host => {
    const isPh = host.classList.contains('ph'), isLt = host.classList.contains('lt');
    const head = isPh ? null : headOf(host); if (!isPh && !head) return;
    const sp = document.createElement('div'); sp.className = 'sfx'; sp.setAttribute('aria-hidden', 'true'); host.prepend(sp);
    if (head) { host.classList.add('sfxhost'); head.classList.add('sfxh');
      const full = head.matches('.shx,.sh'), h2 = head.querySelector('h2');
      const fit = () => { const top = host.getBoundingClientRect().top, el = full ? head : h2; host.style.setProperty('--sfh', Math.min(host.offsetHeight, el.getBoundingClientRect().bottom - top + 28) + 'px'); };
      fit(); addEventListener('resize', fit); addEventListener('load', fit); setTimeout(fit, 1500); }
    const W = desk ? 56 : 72, SK = desk ? (isPh ? 9 : 6) : 4; let c = 50, tc = 50, w = 0, tw = W, run = false, seen = false;
    const set = () => { const h = w / 2, P = x => x.toFixed(2); host.style.setProperty('--l1', P(c - h + SK)); host.style.setProperty('--r1', P(c + h + SK)); host.style.setProperty('--l2', P(c - h - SK)); host.style.setProperty('--r2', P(c + h - SK)); };
    const tick = () => { c += (tc - c) * .08; w += (tw - w) * .07; set(); if (Math.abs(tc - c) > .05 || Math.abs(tw - w) > .05) requestAnimationFrame(tick); else { c = tc; w = tw; set(); run = false; } };
    const go = () => { if (!run) { run = true; requestAnimationFrame(tick); } };
    set();
    if (reduce) { w = W; set(); } else new IntersectionObserver(es => { if (es[0].isIntersecting && !seen) { seen = true; go(); } }).observe(host);
    if (desk) { host.addEventListener('pointermove', e => { const r = host.getBoundingClientRect(); tc = Math.min(78, Math.max(22, (e.clientX - r.left) / r.width * 100)); go(); }); host.addEventListener('pointerleave', () => { tc = 50; go(); }); }
  });
})();

/* Preload: once the page has loaded, fetch every remaining lazy image (and any added later) so nothing pops in while scrolling. */
(() => { const eager = r => r.querySelectorAll && r.querySelectorAll('img[loading="lazy"]').forEach(i => { i.loading = 'eager'; });
  const start = () => { eager(document); new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType !== 1) return; if (n.tagName === 'IMG' && n.loading === 'lazy') n.loading = 'eager'; else eager(n); }))).observe(document.body, { childList: true, subtree: true }); };
  const later = () => ('requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 1500 }) : setTimeout(start, 600));
  if (document.readyState === 'complete') later(); else addEventListener('load', later, { once: true }); })();
