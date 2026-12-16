/* Telebuck home — own "system console" design language */
const R = (x, y, w, h, k = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" pathLength="1" ${k ? `class="${k}"` : ''}/>`;
const L = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" pathLength="1"/>`;
const svg = parts => `<svg viewBox="0 0 400 260" fill="none" aria-hidden="true">${parts.map((p, i) => p.replace(/^<(\w+)/, `<$1 style="--i:${i}"`)).join('')}</svg>`;

export const MODS = [
  { t: 'Websites', h: '/work/?f=Website', d: 'Marketing sites, booking & e-commerce', f: ['Admin panel included', 'Bookings & payments', 'SEO + speed tuned'],
    s: svg([R(10, 10, 380, 22), R(18, 16, 40, 10, 'a'), L(250, 21, 280, 21), L(295, 21, 325, 21), L(340, 21, 370, 21), R(10, 42, 380, 104), L(30, 76, 210, 76), L(30, 92, 170, 92), R(30, 108, 70, 18, 'a'), R(10, 156, 120, 94), R(140, 156, 120, 94), R(270, 156, 120, 94), L(22, 230, 100, 230), L(152, 230, 230, 230), L(282, 230, 360, 230)]) },
  { t: 'ERP systems', h: '/work/?f=ERP', d: 'Inventory, production, finance, HR', f: ['Real-time dashboards', 'Role-based access', 'Reports & exports'],
    s: svg([R(10, 10, 70, 240), L(22, 36, 66, 36), L(22, 56, 66, 56), L(22, 76, 66, 76), L(22, 96, 66, 96), R(92, 10, 68, 46, 'a'), R(168, 10, 68, 46), R(244, 10, 68, 46), R(320, 10, 70, 46), R(92, 66, 200, 110), 'M100 160 L140 130 L180 142 L220 104 L260 116 L284 86'.replace(/.*/, m => `<path d="${m}" pathLength="1" class="ln2"/>`), R(300, 66, 90, 110), R(92, 186, 298, 64), L(104, 204, 378, 204), L(104, 220, 378, 220), L(104, 236, 378, 236)]) },
  { t: 'CRM systems', h: '/work/?f=CRM', d: 'Leads, pipelines, follow-ups', f: ['Drag-and-drop pipeline', 'Automated reminders', 'Sales analytics'],
    s: svg([R(10, 10, 380, 24), R(10, 44, 88, 206), R(104, 44, 88, 206), R(198, 44, 88, 206), R(292, 44, 98, 206), R(18, 58, 72, 40, 'a'), R(18, 106, 72, 40), R(112, 58, 72, 40), R(112, 106, 72, 40), R(112, 154, 72, 40, 'a'), R(206, 58, 72, 40), R(300, 58, 82, 40), R(300, 106, 82, 40)]) },
  { t: 'Mobile apps', h: '/work/?f=Mobile%20app', d: 'iOS & Android, one codebase', f: ['Offline-ready', 'Push notifications', 'App-store launch'],
    s: svg([R(70, 8, 120, 244), R(80, 30, 100, 52, 'a'), R(80, 92, 100, 26), R(80, 124, 100, 26), R(80, 156, 100, 26), L(84, 230, 176, 230), R(220, 28, 110, 224), R(230, 48, 90, 90), L(234, 154, 312, 154), L(234, 170, 290, 170), R(230, 196, 90, 26, 'a')]) },
  { t: 'Internal tools', h: '/work/?f=Internal%20tool', d: 'Ops panels, approvals, portals', f: ['Connect your data', 'Approval workflows', 'Audit trail'],
    s: svg([R(10, 10, 150, 240), L(24, 34, 146, 34), R(24, 48, 122, 22), R(24, 82, 122, 22), R(24, 116, 122, 22), R(24, 196, 70, 26, 'a'), R(172, 10, 218, 240), L(184, 34, 378, 34), L(184, 60, 378, 60), L(184, 86, 378, 86), L(184, 112, 378, 112), L(184, 138, 378, 138), L(184, 164, 378, 164), R(330, 200, 48, 26, 'a')]) },
];

export const TERM = [
  ['$', 'telebuck init --client "your business"'],
  ['›', 'discovery call ............ 30 min · free'],
  ['›', 'scope + fixed quote ....... 48 hrs'],
  ['✓', 'design system & prototype  week 1–2'],
  ['✓', 'build modules: sales · stock · finance'],
  ['✓', 'weekly live demo .......... every friday'],
  ['✓', 'tests · training · data import'],
  ['⏻', 'deploy → production ...... LIVE'],
];

export function sections({ C, featured, thumb, AR, PROCESS, escA }) {
  const corners = '<i class="k1"></i><i class="k2"></i><i class="k3"></i><i class="k4"></i>';
  const hero = `<section class="hx" id="top"><div class="hxgrid" aria-hidden="true"></div>
<div class="wrap hxg"><div class="hxl">
<div class="hxp mono"><i class="dot"></i>telebuck://studio<span class="blink">_</span></div>
<h1 class="hxt"><span class="ln"><span>Software that</span></span><span class="ln"><span style="--d:.08s"><em>runs</em> your</span></span><span class="ln"><span style="--d:.16s">business.</span></span></h1>
<p class="lead" data-r style="--d:.3s">Websites, ERP, CRM, mobile apps and internal tools — designed, engineered and launched by one senior team.</p>
<div class="hxb" data-r style="--d:.4s"><a class="btn ac" href="/contact/" data-mag>Start a project ${AR}</a><a class="btn gh" href="/work/">Explore ${C.all} live samples</a></div></div>
<div class="hxr" data-r style="--d:.2s"><div class="hud hmap">${corners}<div class="hudt mono"><span>SYS.MAP</span><span data-coord>27.18N · 78.01E</span></div>
<canvas data-orb="hero" aria-hidden="true"></canvas><div class="orbtag mono"><span><i></i>Websites</span><span><i></i>ERP</span><span><i></i>CRM</span><span><i></i>Apps</span></div>
<i class="xh" aria-hidden="true"></i><div class="hudb mono"><span><i class="dot"></i>ONLINE</span><span>REMOTE · WORLDWIDE</span></div></div></div></div>
<div class="wrap hxs">${[[C.all, 'Live samples'], [C.ind, 'Industries'], [C.erp + C.crm, 'ERP & CRM builds'], [24, 'Hour reply time']].map(([n, t], i) => `<div data-r style="--d:${.45 + i * .07}s"><span class="mono">0${i + 1}</span><b data-count="${n}">${n}</b><small>${t}</small></div>`).join('')}</div></section>`;

  const bay = `<section class="sec bay"><div class="wrap"><div class="shx"><span class="tag mono">[01] Modules</span><h2 class="h2">One studio. Every system your business runs on.</h2></div>
<div class="bayg"><div class="bayl" role="tablist">${MODS.map((m, i) => `<button class="mb${i ? '' : ' on'}" role="tab" aria-selected="${!i}" data-m="${i}"><span class="mono">0${i + 1}</span><b>${m.t}</b><small>${m.d}</small><i class="pr"></i></button>`).join('')}</div>
<div class="hud bayv">${corners}<div class="hudt mono"><span>MODULE.PREVIEW</span><span data-mname>${MODS[0].t.toUpperCase()}</span></div>${MODS.map((m, i) => `<div class="sch${i ? '' : ' on'}" data-s="${i}">${m.s}<div class="schf"><ul class="mono">${m.f.map(x => `<li>${x}</li>`).join('')}</ul><a class="btn gh" href="${m.h}">View ${m.t.toLowerCase()} ${AR}</a></div></div>`).join('')}</div></div></div></section>`;

  const term = `<section class="sec term"><div class="wrap tg2"><div><span class="tag mono">[02] How it ships</span><h2 class="h2">From brief to live software — in weeks, not months.</h2><p class="lead" data-r>Fixed price, a written plan, and real working software on a staging link every Friday. No surprises.</p><a class="btn gh" href="/process/" data-r>See the full process ${AR}</a></div>
<div class="hud tw" data-term='${JSON.stringify(TERM).replace(/'/g, '&#39;')}'>${corners}<div class="tbar mono"><i></i><i></i><i></i><span>telebuck — build.log</span></div><pre class="mono"></pre></div></div></section>`;

  const stack = `<section class="sec stk"><div class="wrap"><div class="shx row"><div><span class="tag mono">[03] Selected work</span><h2 class="h2">Live samples you can click through.</h2></div><a class="btn gh" href="/work/">All ${C.all} samples ${AR}</a></div>
<div class="stack">${featured.slice(0, 6).map((x, i) => `<a class="sc" href="${x.s}" style="--i:${i}" data-cur="Open"><div class="scin"><div class="sci">${thumb(x, 1200)}</div><div class="scm"><span class="mono">${String(i + 1).padStart(2, '0')} / ${escA(x.t)}</span><h3>${escA(x.n)}</h3><p>${escA(x.ind)}${x.t === 'Website' ? ' · client site + admin panel' : ' · fully working demo'}</p><span class="btn gh">Open live demo ${AR}</span></div></div></a>`).join('')}</div></div></section>`;

  const circuit = `<section class="sec circ"><div class="wrap"><div class="shx row"><div><span class="tag mono">[05] Process</span><h2 class="h2">Five steps. Zero guesswork.</h2></div><a class="btn gh" href="/process/">Our process ${AR}</a></div>
<div class="cpath" data-circ><i class="crail"><i class="cfill"></i></i>${PROCESS.map((p, i) => `<div class="cn ${i % 2 ? 'r' : 'l'}"><i class="nd"></i><div class="hud cc">${corners}<span class="mono">STEP 0${i + 1}</span><h3 class="h3">${p[0]}</h3><p>${p[1]}</p></div></div>`).join('')}</div></div></section>`;

  return { hero, bay, term, stack, circuit };
}

export const cta = AR => `<section class="cta2"><div class="wrap"><div class="hud ctab"><i class="k1"></i><i class="k2"></i><i class="k3"></i><i class="k4"></i>
<span class="tag mono">[ ready ]</span><h2>Tell us what you want to build.</h2>
<form class="cmd" action="/contact/" method="get"><span class="mono">&gt;</span><input name="idea" placeholder="e.g. ERP for my steel trading company" aria-label="Describe your project" autocomplete="off"><button class="btn ac" type="submit">Start ${AR}</button></form>
<div class="mono mu ctam"><span>Reply within 24 hours</span><span>Fixed-price quote</span><span>Free 30-min call</span></div></div></div></section>`;
