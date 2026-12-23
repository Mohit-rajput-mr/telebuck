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
  { t: 'Digital marketing', h: '/services/#marketing', d: 'SEO, ads, social & WhatsApp', f: ['Google & Meta ads', 'SEO & local listings', 'Lead tracking reports'],
    s: svg([R(10, 10, 380, 24), L(30, 220, 370, 220), L(30, 60, 30, 220), R(50, 160, 40, 60), R(110, 130, 40, 90), R(170, 110, 40, 110, 'a'), R(230, 80, 40, 140), R(290, 50, 40, 170, 'a'), 'M50 150 L110 120 L170 100 L230 70 L310 40'.replace(/.*/, m => `<path d="${m}" pathLength="1" class="ln2"/>`), R(300, 236, 90, 16)]) },
  { t: 'AI automation', h: '/services/#ai', d: 'Chatbots, assistants, workflows', f: ['AI chat on site & WhatsApp', 'Auto lead follow-ups', 'Hours of manual work saved'],
    s: svg([R(150, 90, 100, 80, 'a'), R(20, 20, 90, 44), R(20, 108, 90, 44), R(20, 196, 90, 44), R(290, 20, 90, 44), R(290, 108, 90, 44, 'a'), R(290, 196, 90, 44), L(110, 42, 150, 110), L(110, 130, 150, 130), L(110, 218, 150, 150), L(250, 110, 290, 42), L(250, 130, 290, 130), L(250, 150, 290, 218), L(170, 115, 230, 115), L(170, 130, 230, 130), L(170, 145, 210, 145)]) },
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
  const hero = `<section class="hx" id="top"><div class="hxgrid" aria-hidden="true"></div><div class="hxsp" aria-hidden="true"></div><i class="hxq q1" aria-hidden="true"></i><i class="hxq q2" aria-hidden="true"></i><i class="hxq q3" aria-hidden="true"></i>
<div class="wrap hxg"><div class="hxl">
<div class="hxp mono"><i class="dot"></i>telebuck://studio<span class="blink">_</span></div>
<h1 class="hxt"><span class="ln"><span>Software that</span></span><span class="ln"><span style="--d:.08s"><em>runs</em> your</span></span><span class="ln"><span style="--d:.16s">business.</span></span></h1>
<p class="lead" data-r style="--d:.3s">Websites, ERP, CRM, mobile apps, internal tools, digital marketing and AI automation — designed, engineered and launched by one senior team.</p>
<div class="hxb" data-r style="--d:.4s"><a class="btn ac" href="/contact/" data-mag>Start a project ${AR}</a><a class="btn gh" href="/work/">Explore our work</a></div></div>
<div class="hxr"><div class="hud hmap">${corners}<div class="hudt mono"><span>SYS.MAP</span><span data-coord>27.18N · 78.01E</span></div>
<canvas data-orb="hero" aria-hidden="true"></canvas><div class="orbtag mono"><span><i></i>Websites</span><span><i></i>ERP</span><span><i></i>CRM</span><span><i></i>Apps</span><span><i></i>Marketing</span><span><i></i>AI</span></div>
<i class="xh" aria-hidden="true"></i><div class="hudb mono"><span><i class="dot"></i>ONLINE</span><span>REMOTE · WORLDWIDE</span></div></div></div></div>
<div class="wrap hxs">${[[MODS.length, 'Product lines'], [C.ind, 'Industries'], [0, 'Hidden fees'], [24, 'Hour reply time']].map(([n, t], i) => `<div data-r style="--d:${.45 + i * .07}s"><span class="mono">0${i + 1}</span><b data-count="${n}">${n}</b><small>${t}</small></div>`).join('')}</div></section>`;

  const bay = `<section class="sec bay lt"><div class="wrap"><div class="shx"><span class="tag mono">[01] Modules</span><h2 class="h2">One studio. Every system your business runs on.</h2></div>
<div class="bayg"><div class="bayl" role="tablist">${MODS.map((m, i) => `<button class="mb${i ? '' : ' on'}" role="tab" aria-selected="${!i}" data-m="${i}"><span class="mono">0${i + 1}</span><b>${m.t}</b><small>${m.d}</small><i class="pr"></i></button>`).join('')}</div>
<div class="hud bayv">${corners}<div class="hudt mono"><span>MODULE.PREVIEW</span><span data-mname>${MODS[0].t.toUpperCase()}</span></div>${MODS.map((m, i) => `<div class="sch${i ? '' : ' on'}" data-s="${i}">${m.s}<div class="schf"><ul class="mono">${m.f.map(x => `<li>${x}</li>`).join('')}</ul><a class="btn gh" href="${m.h}">View ${m.t.toLowerCase()} ${AR}</a></div></div>`).join('')}</div></div></div></section>`;

  const term = `<section class="sec term"><div class="wrap tg2"><div><span class="tag mono">[02] How it ships</span><h2 class="h2">From brief to live software — in weeks, not months.</h2><p class="lead" data-r>A written plan and real working software on a staging link every Friday. No surprises.</p><a class="btn gh" href="/process/" data-r>See the full process ${AR}</a></div>
<div class="hud tw" data-term='${JSON.stringify(TERM).replace(/'/g, '&#39;')}'>${corners}<div class="tbar mono"><i></i><i></i><i></i><span>telebuck — build.log</span></div><pre class="mono"></pre></div></div></section>`;

  const stack = `<section class="sec stk"><div class="wrap"><div class="shx row"><div><span class="tag mono">[03] Selected work</span><h2 class="h2">Live samples you can click through.</h2></div><a class="btn gh" href="/work/">Explore all ${AR}</a></div>
<div class="c3" data-c3 style="--n:${featured.length}"><div class="c3pin"><div class="c3stk"><div class="c3s"><div class="c3r">${featured.map((x, i) => `<a class="c3c" href="${x.s}" style="--i:${i}" data-cur="Open" aria-label="${escA(x.n)} – ${escA(x.t)} demo"><div class="c3i">${thumb(x, 700, true)}<span class="c3l"><i></i><i></i><i></i><b>${escA(x.s)}</b></span></div><div class="c3m"><span class="mono">${String(i + 1).padStart(2, '0')} / ${escA(x.t)}</span><h3>${escA(x.n)}</h3><p>${escA(x.ind)}</p><span class="c3o">Open live demo ${AR}</span></div></a>`).join('')}</div></div><div class="c3n"><button type="button" class="c3b" data-cprev aria-label="Previous sample">${AR}</button><div class="c3d" role="tablist" aria-label="Samples">${featured.map((x, i) => `<button type="button" role="tab" aria-label="${escA(x.n)}" data-d="${i}"></button>`).join('')}</div><button type="button" class="c3b" data-cnext aria-label="Next sample">${AR}</button></div><div class="c3h mono" aria-hidden="true"><span data-cnum>01</span> / ${String(featured.length).padStart(2, "0")} · scroll to spin</div></div></div></div></div></div></section>`;

  const circuit = `<section class="sec circ"><div class="wrap"><div class="shx row"><div><span class="tag mono">[05] Process</span><h2 class="h2">Five steps. Zero guesswork.</h2></div><a class="btn gh" href="/process/">Our process ${AR}</a></div>
<div class="cpath" data-circ><i class="crail"><i class="cfill"></i></i>${PROCESS.map((p, i) => `<div class="cn ${i % 2 ? 'r' : 'l'}"><i class="nd"></i><div class="hud cc">${corners}<span class="mono">STEP 0${i + 1}</span><h3 class="h3">${p[0]}</h3><p>${p[1]}</p></div></div>`).join('')}</div></div></section>`;

  return { hero, bay, term, stack, circuit };
}

export const cta = AR => `<section class="cta2"><div class="wrap"><div class="hud ctab"><i class="k1"></i><i class="k2"></i><i class="k3"></i><i class="k4"></i>
<span class="tag mono">[ ready ]</span><h2>Tell us what you want to build.</h2>
<form class="cmd" action="/contact/" method="get"><span class="mono">&gt;</span><input name="idea" placeholder="e.g. ERP for my steel trading company" aria-label="Describe your project" autocomplete="off"><button class="btn ac" type="submit">Start ${AR}</button></form>
<div class="mono mu ctam"><span>Reply within 24 hours</span><span>Clear written scope</span><span>Free 30-min call</span></div></div></div></section>`;

/* ---------- INNER PAGES ---------- */
const K4 = '<i class="k1"></i><i class="k2"></i><i class="k3"></i><i class="k4"></i>';
const EXTRA = {
  commerce: svg([R(10, 10, 380, 22), R(10, 42, 120, 150), R(140, 42, 120, 150), R(270, 42, 120, 150), R(24, 56, 92, 80, 'a'), R(154, 56, 92, 80), R(284, 56, 92, 80), L(24, 152, 100, 152), L(154, 152, 230, 152), L(284, 152, 360, 152), R(24, 166, 50, 16, 'a'), R(154, 166, 50, 16), R(284, 166, 50, 16), R(250, 204, 140, 46, 'a')]),
  design: svg([R(10, 10, 120, 240), R(140, 10, 250, 160), R(140, 180, 120, 70), R(270, 180, 120, 70), L(24, 40, 116, 40), L(24, 60, 100, 60), L(24, 80, 110, 80), R(24, 100, 92, 40, 'a'), 'M170 140 C 210 40, 300 160, 360 60'.replace(/.*/, m => `<path d="${m}" pathLength="1" class="ln2"/>`), R(156, 196, 40, 40, 'a'), R(286, 196, 88, 18)]),
  cloud: svg([R(150, 10, 100, 50, 'a'), L(200, 60, 200, 90), L(70, 90, 330, 90), L(70, 90, 70, 120), L(200, 90, 200, 120), L(330, 90, 330, 120), R(20, 120, 100, 60), R(150, 120, 100, 60), R(280, 120, 100, 60), L(70, 180, 70, 210), L(200, 180, 200, 210), L(330, 180, 330, 210), R(20, 210, 360, 40, 'a')]),
};
const SCH = { websites: MODS[0].s, erp: MODS[1].s, crm: MODS[2].s, mobile: MODS[3].s, tools: MODS[4].s, marketing: MODS[5].s, ai: MODS[6].s, ...EXTRA };
const FILT = { websites: 'Website', erp: 'ERP', crm: 'CRM', mobile: 'Mobile%20app', tools: 'Internal%20tool' };

export function inner({ SERVICES, PROCESS, C, AR }) {
  const services = `<section class="sec svx"><div class="wrap svg2"><nav class="svn mono" data-svn aria-label="Services">${SERVICES.map((s, i) => `<a href="#${s[0]}"><span>${String(i + 1).padStart(2, '0')}</span>${s[1]}</a>`).join('')}</nav>
<div class="svl">${SERVICES.map((s, i) => `<article class="hud sv2" id="${s[0]}">${K4}<div class="hudt mono"><span>SERVICE.${String(i + 1).padStart(2, '0')}</span><span>${s[0].toUpperCase()}</span></div>
<div class="svb"><div><h2 class="h2">${s[1]}</h2><p class="lead">${s[2]}</p><ul class="svd">${s[3].map(d => `<li>${d}</li>`).join('')}</ul>${FILT[s[0]] ? `<a class="btn gh" href="/work/?f=${FILT[s[0]]}">See live samples ${AR}</a>` : `<a class="btn gh" href="/contact/?s=${s[0]}">Discuss this ${AR}</a>`}</div>
<div class="sch svs" data-draw>${SCH[s[0]] || EXTRA.cloud}</div></div></article>`).join('')}</div></div></section>
<section class="sec lt"><div class="wrap"><div class="shx"><span class="tag mono">Stack</span><h2 class="h2">Proven tools. Zero lock-in.</h2></div><div class="stg">${[['Frontend', ['React', 'Next.js', 'Vue', 'TypeScript', 'Tailwind']], ['Mobile', ['Flutter', 'React Native', 'Expo', 'Push & deep links']], ['Backend & data', ['Node.js', 'PostgreSQL', 'MongoDB', 'Firebase', 'REST / GraphQL']], ['Cloud & payments', ['AWS', 'Vercel', 'Stripe', 'Razorpay', 'CI/CD']]].map(([g, it], i) => `<div class="hud stc" data-r style="--d:${i * .07}s">${K4}<span class="mono">0${i + 1} · ${g}</span><ul>${it.map(t => `<li>${t}</li>`).join('')}</ul></div>`).join('')}</div></div></section>`;

  const rows = [['2–4 wk', 'Marketing website', 0, 4], ['4–6 wk', 'Booking / e-commerce', 0, 6], ['6–10 wk', 'Internal tool', 1, 10], ['8–12 wk', 'Mobile app', 1, 12], ['8–14 wk', 'ERP or CRM', 1, 14]];
  const process = `<section class="sec circ"><div class="wrap"><div class="cpath" data-circ><i class="crail"><i class="cfill"></i></i>${PROCESS.map((p, i) => `<div class="cn ${i % 2 ? 'r' : 'l'}"><i class="nd"></i><div class="hud cc">${K4}<span class="mono">STEP 0${i + 1}</span><h3 class="h3">${p[0]}</h3><p>${p[1]}</p></div></div>`).join('')}</div></div></section>
<section class="sec lt"><div class="wrap"><div class="shx"><span class="tag mono">Timelines</span><h2 class="h2">Typical delivery, week by week.</h2></div>
<div class="hud gantt" data-draw>${K4}<div class="gx mono"><span></span><div>${[0, 2, 4, 6, 8, 10, 12, 14].map(w => `<i>W${w}</i>`).join('')}</div></div>${rows.map(([a, b, f, t], i) => `<div class="gr"><span>${b}</span><div class="gt"><i style="--f:${f / 14};--w:${(t - f) / 14};--i:${i}"><em class="mono">${a}</em></i></div></div>`).join('')}</div></div></section>`;

  const about = `<section class="sec"><div class="wrap abg"><div class="hud abm" data-r>${K4}<div class="hudt mono"><span>STUDIO.PROFILE</span><span>EST. 2025</span></div><canvas data-orb="about" aria-hidden="true"></canvas><div class="hudb mono"><span><i class="dot"></i>ACCEPTING PROJECTS</span><span>REMOTE · WORLDWIDE</span></div></div>
<div><span class="tag mono">The studio</span><h2 class="h2" style="margin-top:18px">Small team. Senior people. Serious craft.</h2><p class="lead" style="margin-top:22px" data-r>Telebuck is a focused studio of designers and engineers. You work directly with the people building your product — no account-manager relay, no junior hand-offs.</p>
<dl class="spec" data-r>${[['Founded', '2025'], ['Team', 'Senior designers & engineers'], ['Location', 'Remote · worldwide'], ['Clients', 'Start-ups to multi-branch firms'], ['Code ownership', '100% yours'], ['Support', '30 days free, then care plans']].map(([a, b]) => `<div><dt class="mono">${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div></div></section>
<section class="sec lt"><div class="wrap"><div class="shx"><span class="tag mono">Principles</span><h2 class="h2">How we work, in three words.</h2></div><div class="vl3">${[['Clarity', 'Plain-language proposals, clear scopes and weekly demos. You always know where things stand.', '<rect x="8" y="8" width="32" height="32"/><path d="M8 24h32M24 8v32"/>'], ['Craft', 'Every pixel, transition and query matters. We sweat the details so your customers don’t have to.', '<path d="M24 6l18 18-18 18L6 24z"/><path d="M24 16l8 8-8 8-8-8z"/>'], ['Speed', 'Fast software and a fast team. We ship in weeks, not quarters — without cutting corners.', '<path d="M6 34L20 20l8 8L42 12"/><path d="M32 12h10v10"/>']].map(([t, d, ic], i) => `<div class="hud vc" data-r style="--d:${i * .08}s">${K4}<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">${ic}</svg><span class="mono">0${i + 1}</span><h3 class="h3">${t}</h3><p>${d}</p></div>`).join('')}</div></div></section>
<section class="sec" style="padding-top:0"><div class="wrap hxs" style="margin-top:0">${[[MODS.length, 'Product lines'], [C.ind, 'Industries'], [24, 'Hour reply time'], [100, '% code ownership']].map(([n, t], i) => `<div data-r style="--d:${i * .07}s"><span class="mono">0${i + 1}</span><b data-count="${n}">${n}</b><small>${t}</small></div>`).join('')}</div></section>`;
  return { services, process, about };
}
