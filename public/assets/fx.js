/* Telebuck motion layer — shared by main site, website samples and app samples.
   Only transform / opacity / clip-path; one IntersectionObserver; one pointer rAF; respects reduced motion. */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const D = document, B = D.body, $$ = (s, r = D) => [...r.querySelectorAll(s)];
  const CTX = window.APP ? 'app' : window.SITE ? 'site' : 'main';
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const EASE = 'cubic-bezier(.2,.75,.15,1)';
  const below = el => el.getBoundingClientRect().top > innerHeight * .92;
  const isAdmin = () => CTX === 'site' && /^#\/admin/.test(location.hash);

  /* ---------- entrance observer ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; io.unobserve(e.target); const el = e.target, k = el.dataset.fx;
    if (k === 'h') el.classList.add('fxon');
    else if (k === 'im') { el.classList.add('fxon'); }
    else if (k === 'g') [...el.children].forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(34px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: Math.min(i, 10) * 70, easing: EASE, fill: 'backwards' }));
    else if (k === 's') scramble(el);
  }), { rootMargin: '0px 0px -6% 0px' });
  /* fallback: clipped (zero-area) boxes can be missed by IntersectionObserver, so check rects on scroll too */
  let fbT = 0; const fb = () => { fbT = 0; const h = innerHeight; document.querySelectorAll('.fx-im:not(.fxon),[data-fx="h"]:not(.fxon)').forEach(el => { const r = el.getBoundingClientRect(); if (r.top < h * .96 && r.bottom > -h * .5) { io.unobserve(el); el.classList.add('fxon'); } }); };
  addEventListener('scroll', () => { if (!fbT) fbT = requestAnimationFrame(fb); }, { passive: true }); addEventListener('load', fb); setTimeout(fb, 1200);

  /* headings: word-by-word mask rise */
  const splitH = h => {
    if (h.dataset.fx || h.closest('[data-fx="h"]') || h.querySelector('.ln,.sp,.fx-w,input,a,button,svg,img') || h.hasAttribute('data-r') || h.closest('.hero,.hx') || !below(h)) return;
    if (!h.textContent.trim() || h.textContent.length > 140) return;
    let i = 0; const frag = D.createDocumentFragment();
    const wrap = node => { const o = D.createElement('span'); o.className = 'fx-w'; const n = D.createElement('span'); n.style.setProperty('--i', i++); n.append(node); o.append(n); return o; };
    [...h.childNodes].forEach(n => {
      if (n.nodeType === 3) n.textContent.split(/(\s+)/).forEach(p => { if (!p) return; frag.append(/^\s+$/.test(p) ? D.createTextNode(' ') : wrap(D.createTextNode(p))); });
      else if (n.nodeName === 'BR') frag.append(n);
      else frag.append(wrap(n));
    });
    h.textContent = ''; h.append(frag); h.dataset.fx = 'h'; io.observe(h);
  };

  /* images: clip wipe + settle */
  const prepIm = im => {
    const box = im.parentElement; if (!box || box.dataset.fx || im.closest('.hero,.hx,.tbbar,header,nav,.phone .sbar,[data-fx]') || !below(im)) return;
    const r = im.getBoundingClientRect(); if (r.width < 120 || r.height < 90) return;
    box.dataset.fx = 'im'; box.classList.add('fx-im'); io.observe(box);
  };

  /* grids: stagger children */
  const prepGrid = el => {
    if (el.dataset.fx || el.closest('[data-fx="g"]')) return;
    const kids = [...el.children]; if (kids.length < 3 || kids.length > 48) return;
    if (kids.some(k => k.hasAttribute('data-r') || k.querySelector('[data-r]'))) return;
    const cs = getComputedStyle(el); if (cs.display !== 'grid' && !(cs.display === 'flex' && cs.flexWrap === 'wrap')) return;
    if (!below(el)) return;
    el.dataset.fx = 'g'; io.observe(el);
    if (fine && CTX !== 'app' && !isAdmin()) kids.forEach(k => { const r = k.getBoundingClientRect(); if (r.width > 150 && r.width < 640 && r.height > 110 && !k.matches('label,input,form,table')) tiltable(k); });
  };

  /* small mono labels: decode scramble */
  const GL = '01<>/#*+=-_ABCDEFGHJKLMNPRSTUVXYZ';
  function scramble(el) {
    const t = el.dataset.fxt, n = t.length, t0 = performance.now(), dur = 700;
    const f = now => { const k = Math.min(1, (now - t0) / dur), done = Math.floor(k * n); let s = t.slice(0, done);
      for (let i = done; i < n; i++) s += t[i] === ' ' ? ' ' : GL[(Math.random() * GL.length) | 0];
      el.textContent = s; if (k < 1) requestAnimationFrame(f); else el.textContent = t; };
    requestAnimationFrame(f);
  }
  const prepScr = el => { if (el.dataset.fx || el.children.length || !below(el)) return; const t = el.textContent; if (!t.trim() || t.length > 42) return; el.dataset.fx = 's'; el.dataset.fxt = t; io.observe(el); };

  /* ---------- tilt + light ---------- */
  const tilts = new WeakSet();
  function tiltable(el) {
    if (!fine || tilts.has(el)) return; tilts.add(el); el.classList.add('fx-t');
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    const g = D.createElement('i'); g.className = 'fx-gl'; g.setAttribute('aria-hidden', 'true'); el.append(g);
  }
  if (fine) {
    let cur = null, px = 0, py = 0, raf = 0;
    const apply = () => { raf = 0; if (!cur) return; const r = cur.getBoundingClientRect(), x = (px - r.left) / r.width, y = (py - r.top) / r.height;
      cur.style.transform = `perspective(900px) rotateX(${(.5 - y) * 7}deg) rotateY(${(x - .5) * 9}deg) translateZ(0)`;
      cur.style.setProperty('--mx', x * 100 + '%'); cur.style.setProperty('--my', y * 100 + '%'); };
    D.addEventListener('pointermove', e => { const t = e.target.closest && e.target.closest('.fx-t');
      if (t !== cur) { if (cur) { cur.classList.remove('fx-ho'); cur.style.transform = ''; } cur = t; if (cur) cur.classList.add('fx-ho'); }
      px = e.clientX; py = e.clientY; if (cur && !raf) raf = requestAnimationFrame(apply); }, { passive: true });
    D.addEventListener('pointerleave', () => { if (cur) { cur.classList.remove('fx-ho'); cur.style.transform = ''; cur = null; } });
  }

  /* ---------- scroll-velocity skew on marquees ---------- */
  const mqs = () => $$('.mq');
  { let last = scrollY, v = 0, raf = 0, list = mqs();
    const tick = () => { const d = scrollY - last; last = scrollY; v += (Math.max(-40, Math.min(40, d)) - v) * .18;
      if (Math.abs(v) < .05 && Math.abs(d) < .05) { v = 0; list.forEach(m => m.style.transform = ''); raf = 0; return; }
      list.forEach(m => m.style.transform = `skewX(${-v * .25}deg)`); raf = requestAnimationFrame(tick); };
    addEventListener('scroll', () => { if (!raf && list.length) raf = requestAnimationFrame(tick); }, { passive: true });
    addEventListener('fx:scan', () => { list = mqs(); }); }

  /* ---------- page curtain between pages ---------- */
  {
    const cur = D.createElement('div'); cur.className = 'fx-cur'; cur.innerHTML = '<i></i>'; B.append(cur);
    if (sessionStorage.getItem('fx-cur')) { sessionStorage.removeItem('fx-cur'); cur.classList.add('cov'); requestAnimationFrame(() => requestAnimationFrame(() => cur.classList.replace('cov', 'out'))); }
    addEventListener('pageshow', e => { if (e.persisted) cur.className = 'fx-cur'; });
    const ok = a => a && a.href && !a.target && !a.hasAttribute('download') && a.origin === location.origin && !(a.pathname === location.pathname && a.hash) && a.pathname !== location.pathname && !/^(mailto|tel):/.test(a.href);
    D.addEventListener('click', e => { if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest('a'); if (!ok(a)) return; e.preventDefault(); sessionStorage.setItem('fx-cur', '1');
      cur.className = 'fx-cur in'; setTimeout(() => { location.href = a.href; }, 260); });
    const pf = new Set(); D.addEventListener('pointerover', e => { const a = e.target.closest && e.target.closest('a'); if (!ok(a) || pf.has(a.pathname)) return; pf.add(a.pathname);
      const l = D.createElement('link'); l.rel = 'prefetch'; l.href = a.pathname; D.head.append(l); }, { passive: true });
  }

  /* ---------- app modules: stagger + chart draw ---------- */
  const animApp = root => {
    const kids = [...root.children].flatMap(c => c.children.length > 1 && c.children.length < 14 && !c.matches('table,.tw') ? [...c.children] : [c]).slice(0, 18);
    kids.forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: i * 40, easing: EASE, fill: 'backwards' }));
    $$('svg.chart path, svg.sp path', root).forEach(p => { if (p.getAttribute('stroke') === 'none' || !p.getTotalLength) return; const L = p.getTotalLength(); if (!L) return;
      if (/fill/.test(p.getAttribute('fill') || '') || (p.getAttribute('fill') && p.getAttribute('fill') !== 'none')) { p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, delay: 300, fill: 'backwards' }); return; }
      p.animate([{ strokeDasharray: L, strokeDashoffset: L }, { strokeDasharray: L, strokeDashoffset: 0 }], { duration: 1300, delay: 150, easing: 'cubic-bezier(.6,0,.2,1)' }); });
    $$('svg.chart rect', root).forEach((r, i) => { r.style.transformBox = 'fill-box'; r.style.transformOrigin = '50% 100%';
      r.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: 800, delay: 150 + i * 45, easing: EASE, fill: 'backwards' }); });
    $$('svg circle[stroke-dasharray]', root).forEach(c => c.animate([{ opacity: 0, transform: 'rotate(-30deg)' }, { opacity: 1, transform: 'none' }], { duration: 900, easing: EASE, fill: 'backwards' }));
  };

  /* ---------- scan ---------- */
  const scan = () => {
    if (CTX === 'app') return;
    const scope = D.querySelector('main') || B;
    $$('h2, .h2, .h3:not(h4)', scope).forEach(splitH);
    $$('img', scope).forEach(prepIm);
    $$('section div, section ul, main div, main ul, #root div, .page div', scope).forEach(prepGrid);
    if (CTX === 'main') $$('.mono:not([data-p]), .idx', scope).forEach(prepScr);
    if (CTX === 'main') $$('.pk, .ex, .gc, .vals>div, .tq blockquote').forEach(tiltable);
    dispatchEvent(new Event('fx:scan'));
  };
  const later = f => ('requestIdleCallback' in window ? requestIdleCallback(f, { timeout: 600 }) : setTimeout(f, 120));
  addEventListener('load', () => later(scan));
  if (D.readyState === 'complete') later(scan);

  if (CTX === 'site') addEventListener('hashchange', () => setTimeout(() => later(scan), 520));
  if (CTX === 'app') {
    let lastH = null;
    const run = () => { const bd = D.getElementById('bd'); if (!bd) return; if (location.hash === lastH) return; lastH = location.hash; animApp(bd); };
    addEventListener('hashchange', () => setTimeout(run, 30));
    const wait = () => (D.getElementById('bd') && D.getElementById('bd').children.length ? run() : setTimeout(wait, 60)); wait();
  }
})();
