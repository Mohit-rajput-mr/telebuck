import * as PR from './pricing.mjs';
import * as HM from './home.mjs';
// Telebuck main marketing site pages
const U = (id, w = 1200, q = 70) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=${q}`;
const AR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const AR45 = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M7 17L17 7M8 7h9v9"/></svg>';
export const LOGO = '<img src="/assets/brand/logo-light.png" alt="Telebuck" width="162" height="26">';

const NAV = [['/work/', 'Work'], ['/services/', 'Services'], ['/process/', 'Process'], ['/about/', 'About'], ['/pricing/', 'Pricing'], ['/contact/', 'Contact']];
const SERVICES = [
  ['websites', 'Websites', 'Marketing sites, booking engines and storefronts with motion, CMS and an admin panel your team actually enjoys.', ['Custom design & motion', 'Booking / ordering / e-commerce', 'Admin panel & CMS', 'SEO, analytics, speed 95+']],
  ['erp', 'ERP systems', 'Inventory, production, purchasing, HR, finance — one source of truth built around how your company really works.', ['Inventory & warehouses', 'Production & BOM', 'Purchasing & suppliers', 'Finance, payroll & reports']],
  ['crm', 'CRM systems', 'Pipelines, leads, tickets and memberships with automation, dashboards and role-based access.', ['Leads & deal pipelines', 'Support & ticketing', 'Member / patient / student records', 'Automations & reminders']],
  ['mobile', 'Mobile apps', 'iOS and Android apps for customers and field teams — ordering, booking, wallets, fitness and more.', ['iOS & Android (cross-platform)', 'Push notifications', 'Payments & wallets', 'Offline-first sync']],
  ['tools', 'Internal tools', 'Storage systems, dispatch boards, asset registers and fleet trackers that replace spreadsheets.', ['Warehouse & storage systems', 'Dispatch & field service', 'Asset & IT inventory', 'Approval workflows']],
  ['commerce', 'E-commerce', 'Retail and wholesale stores with carts, quotes, stock sync and order management.', ['Retail & B2B wholesale', 'Quote / bulk ordering', 'Stock & order sync', 'Payment gateway setup']],
  ['design', 'UI / UX design', 'Product strategy, wireframes, design systems and prototypes before a single line of code.', ['Discovery workshops', 'Wireframes & prototypes', 'Design systems', 'Usability testing']],
  ['cloud', 'Cloud & support', 'Hosting, integrations, security, backups and a support plan that keeps everything running.', ['Hosting & CI/CD', 'API integrations', 'Security & backups', 'Monthly care plans']]
];
const PROCESS = [
  ['Discover', 'We map your business, users and goals in a free 45-minute call, then send a written scope with timeline and fixed price.'],
  ['Design', 'Wireframes, then high-fidelity screens and a clickable prototype. You approve every screen before we build it.'],
  ['Build', 'Weekly demos on a live staging link. You see real progress every Friday — no black box, no surprises.'],
  ['Launch & care', 'We deploy, train your team, hand over documentation and stay on for support, updates and new features.']
];
const FAQ = [
  ['How much does a website or system cost?', `Websites start from ${PR.P(1500)}, ERP / CRM systems from ${PR.P(6000)} and mobile apps from ${PR.P(8000)} — shown in your local currency. Use the <a href="/pricing/#estimate" style="text-decoration:underline">estimate builder</a> for an instant price.`],
  ['How long does it take?', 'A marketing website takes 2–4 weeks, a booking or e-commerce site 4–6 weeks, and an ERP, CRM or mobile app usually 8–14 weeks depending on modules.'],
  ['Are the samples on this site real?', 'Yes. Every sample is a working front-end: open any website, switch to the Admin panel with the toggle, add an item or change a booking, and watch the client site update. Your project gets the same, connected to a real database.'],
  ['Can you customise a sample for my business?', 'Absolutely. Many clients pick a sample as a starting point — we then adapt branding, content, features and integrations to fit.'],
  ['Who owns the code?', 'You do. On final payment you receive full source code, design files and admin access.'],
  ['Do you offer support after launch?', 'Every project includes 30 days of free support. After that, optional monthly care plans cover hosting, backups, updates and small changes.']
];

export function mainPages({ INDEX, INDUSTRIES, IMG, V, head, fontLink, escA, json }) {
  const cnt = t => INDEX.filter(x => x.t === t).length;
  const C = { site: cnt('Website'), erp: cnt('ERP'), crm: cnt('CRM'), tool: cnt('Internal tool'), mob: cnt('Mobile app'), ind: INDUSTRIES.length, all: INDEX.length };
  const fonts = fontLink('family=Sora:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500&family=Poppins:wght@700;800');
  const shell = (path, title, desc, body, opt = {}) => head({ title, desc, extra: fonts + `<meta property="og:title" content="${escA(title)}"><meta property="og:description" content="${escA(desc)}"><meta property="og:type" content="website">`, css: `<link rel="stylesheet" href="/assets/main.css?v=${V.main}">` })
    + `</head><body class="grain ${opt.cls || ''}" data-page="${path}">
${opt.pre ? `<div class="pl" aria-hidden="true"><div class="mono" style="display:flex;justify-content:space-between"><img class="plg" src="/assets/brand/logo-dark.png" alt=""><span>Software studio</span></div><b data-pc>00</b><div><div class="bar"><i></i></div><div class="mono" style="display:flex;justify-content:space-between;margin-top:10px"><span>Websites · ERP · CRM · Apps</span><span>Loading</span></div></div></div>` : ''}
<div class="prog"></div><div class="cur"><span>View</span></div>
<header class="hd"><div class="wrap"><a class="logo" href="/" aria-label="Telebuck home">${LOGO}</a>
<nav class="nav">${NAV.map(([h, t]) => `<a href="${h}" class="${path === h ? 'on' : ''}"><span data-t="${t}">${t}</span></a>`).join('')}</nav>
<div class="hr"><span class="mono hide-sm" data-clock></span><a class="btn sm" href="/contact/">Start a project ${AR}</a><button class="burger" aria-label="Menu"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9h16M4 15h16"/></svg></button></div></div></header>
<nav class="mnav">${[['/', 'Home'], ...NAV].map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</nav>
<main>${body}</main>
${footer()}
<script src="/assets/main.js?v=${V.main}" defer></script>${opt.js || ''}</body></html>`;

  const footer = () => `${HM.cta(AR)}
<footer class="ft"><div class="wrap"><div class="ftg"><div><a class="logo" href="/">${LOGO}</a><p class="mu" style="margin-top:18px;max-width:36ch">Software studio building websites, ERP, CRM, mobile apps and internal tools for growing businesses.</p><p style="margin-top:18px"><a href="mailto:hello@telebuck.com" style="color:var(--fg);font-size:18px">hello@telebuck.com</a></p></div>
<div><h5>Studio</h5>${NAV.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</div>
<div><h5>Samples</h5><a href="/work/?f=Website">Websites (${C.site})</a><a href="/work/?f=ERP">ERP (${C.erp})</a><a href="/work/?f=CRM">CRM (${C.crm})</a><a href="/work/?f=Internal%20tool">Internal tools (${C.tool})</a><a href="/work/?f=Mobile%20app">Mobile apps (${C.mob})</a></div>
<div><h5>Legal</h5><a href="/privacy/">Privacy policy</a><a href="/terms/">Terms of service</a><a href="/contact/">Get a quote</a></div></div>
<div class="fstat mono"><span><i class="dot"></i>All systems operational</span><span>telebuck://studio</span><span>Remote · worldwide</span></div>
<div class="ftb"><span>© ${new Date().getFullYear()} Telebuck. All rights reserved.</span><span class="mono">Websites · ERP · CRM · Apps · Tools</span><a href="#top" data-top>Back to top ↑</a></div></div></footer>`;

  const pick = (t, k) => INDEX.filter(x => x.t === t).slice(0, k);
  const featured = [INDEX.find(x => x.k === 'gym'), pick('ERP', 1)[0], INDEX.find(x => x.k === 'restaurant'), pick('CRM', 1)[0], INDEX.find(x => x.k === 'hotel'), INDEX.find(x => x.t === 'Mobile app'), INDEX.find(x => x.k === 'bakery'), INDEX.find(x => x.t === 'Internal tool'), INDEX.find(x => x.k === 'realestate')].filter(Boolean);
  const thumb = (x, w = 900) => x.t === 'Website' ? `<img src="${U(x.im, w)}" alt="${escA(x.n)} preview" loading="lazy" decoding="async" data-l>` : appThumb(x);
  const appThumb = x => x.t === 'Mobile app' ? `<div class="ath mob" style="--ta:${x.c[2]};--tb:${x.c[0]};--tp:${x.c[4]}"><div class="ph"><i></i><i></i><i></i><i></i></div></div>`
    : `<div class="ath" style="--ta:${x.c[2]};--tb:${x.c[0]};--ts:${x.c[3]};--tp:${x.c[4]}"><div class="s ${/^#f|^#e|^#ff/i.test(x.c[3]) ? 'lt' : ''}"><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="m"><div class="k"><i></i><i></i><i></i><i></i></div><div class="c">${[40, 65, 50, 85, 60, 95, 72].map(h => `<i style="height:${h}%"></i>`).join('')}</div><div></div></div></div>`;

  /* ---------- HOME ---------- */
  const HS = HM.sections({ C, featured, thumb, AR, PROCESS, escA });
  const words = 'We design and engineer the software that runs modern businesses — websites that convert, ERPs that organise, CRMs that sell and apps people love to use.'.split(' ');
  const home = shell('/', 'Telebuck — Websites, ERP, CRM & Mobile Apps | Software Studio', `Telebuck builds websites, ERP systems, CRM systems, mobile apps and internal tools. Explore ${C.all}+ live, working samples.`, `
${HS.hero}
${HS.bay}
${HS.term}
${HS.stack}
<section class="sec sys"><div class="wrap g"><div><div class="idx mono">[04] Business systems</div><h2 style="margin-top:24px" data-r>Run your company on software <em>built for it.</em></h2>
<ul>${['Real-time dashboards & reports', 'Inventory, orders, finance & HR in one place', 'Role-based access for every team', 'Works on desktop, tablet and phone'].map((t, i) => `<li data-r style="--d:${i * .06}s">${t}</li>`).join('')}</ul>
<div style="display:flex;gap:12px;flex-wrap:wrap" data-r><a class="btn ac" href="/work/?f=ERP">Explore ERP demos ${AR}</a><a class="btn gh" href="/work/?f=CRM">CRM demos</a></div></div>
<div class="gc" data-r><div style="display:flex;justify-content:space-between;align-items:center"><span class="mu">Revenue overview</span><div class="leg"><span><i></i>Revenue</span><span><i style="background:var(--ac)"></i>Forecast</span></div></div>
<div class="bars">${[42, 58, 36, 70, 52, 88, 64, 48, 76, 60].map((h, i) => `<i style="height:${h}%;transition-delay:${i * .06}s" class="${i === 5 ? 'hl' : ''}" data-v="$84,320"></i>`).join('')}</div>
<div class="lb">${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'].map(m => `<span>${m}</span>`).join('')}</div>
<div class="tot"><div><span class="mu" style="font-size:13px">Total growth</span><br><b>+38.4%</b></div><span>▲ 17% vs last year</span></div></div></div>
<div class="wrap logos" aria-label="Technology we use"><span>React</span><span>Next.js</span><span>Node.js</span><span>Flutter</span><span>PostgreSQL</span><span>AWS</span><span>Vercel</span><span>Stripe</span></div></section>
<section class="sec"><div class="wrap"><div class="sh"><h2 class="h2"><span class="ln"><span>Industries</span></span></h2><p class="lead" data-r>Tap an industry to see its working website samples.</p></div>
<div class="cloud">${INDUSTRIES.map((k, i) => `<a href="/work/?i=${k.k}" data-r style="--d:${(i % 8) * .03}s">${escA(k.label)}<sup>${k.v.length}</sup></a>`).join('')}</div></div></section>
${HS.circuit}
<section class="sec" style="padding-top:0"><div class="wrap"><div class="sh"><h2 class="h2"><span class="ln"><span>Our promise</span></span></h2></div>
<div class="tq">${[['Fixed price, fixed timeline', 'You get a written quote and schedule before we start. Scope changes are agreed in writing — never surprise invoices.', '01'], ['Weekly live demos', 'Every Friday you see real, working software on a staging link and can give feedback immediately.', '02'], ['You own everything', 'Full source code, design files and admin credentials are yours on delivery. No lock-in.', '03']].map((t, i) => `<blockquote data-r style="--d:${i * .1}s"><p>${t[1]}</p><footer><b class="mono" style="color:var(--ac)">${t[2]}</b><b>${t[0]}</b></footer></blockquote>`).join('')}</div></div></section>
<section class="sec" style="padding-top:0"><div class="wrap g2"><div><div class="idx mono">(04) FAQ</div><h2 class="h2" style="margin-top:20px"><span class="ln"><span>Questions</span></span></h2></div><div class="faq">${FAQ.map((f, i) => `<details ${i ? '' : 'open'}><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join('')}</div></div></section>`, { pre: true });

  /* ---------- WORK ---------- */
  const types = [['All', C.all], ['Website', C.site], ['ERP', C.erp], ['CRM', C.crm], ['Internal tool', C.tool], ['Mobile app', C.mob]];
  const W = INDEX.map(x => ({ t: x.t, s: x.s, n: x.n, i: x.ind, k: x.k, g: x.g, c: x.c, im: x.im, d: x.d, a: x.a }));
  const work = shell('/work/', `Work — ${C.all} live website, ERP, CRM & app samples | Telebuck`, `Browse ${C.all} working samples: ${C.site} websites across ${C.ind} industries, ${C.erp} ERP systems, ${C.crm} CRM systems, internal tools and mobile apps.`, `
<section class="ph"><div class="wrap"><div class="phc mono"><span>telebuck / <b>work</b></span><span class="mu">Live samples — click any to open it</span></div><h1><span class="ln"><span>Work</span></span></h1><p class="lead" data-r>${C.all} fully working front-end samples. Every website has a <b style="color:var(--fg)">Client site / Admin panel</b> toggle — change something in the admin and see it live on the site.</p></div></section>
<div class="fbar"><div class="wrap"><div class="fscroll" data-types>${types.map(([t, c]) => `<button class="chip" data-f="${t}">${t === 'All' ? 'All work' : t === 'Website' ? 'Websites' : t === 'Internal tool' ? 'Internal tools' : t === 'Mobile app' ? 'Mobile apps' : t + ' systems'} <i>${c}</i></button>`).join('')}</div>
<div class="frow"><select data-ind aria-label="Industry"><option value="">All industries</option>${INDUSTRIES.map(k => `<option value="${k.k}">${escA(k.label)}</option>`).join('')}</select><input data-q type="search" placeholder="Search samples…" aria-label="Search"></div></div></div>
<div class="wrap"><div class="mono mu" style="padding-top:24px" data-cnt></div><div class="grid" data-grid></div><div class="empty" data-empty hidden>No samples match — try another filter.</div><div class="more"><button class="btn gh" data-more hidden>Load more ${AR}</button></div></div>`,
    { js: `<script>window.WORK=${json(W)}</script>` });

  /* ---------- SERVICES ---------- */
  const services = shell('/services/', 'Services — Websites, ERP, CRM, Mobile Apps & Internal Tools | Telebuck', 'Custom websites, ERP and CRM systems, mobile apps, internal tools, e-commerce, UI/UX design and cloud support.', `
<section class="ph"><div class="wrap"><div class="phc mono"><span>telebuck / <b>services</b></span><span class="mu">What we build</span></div><h1><span class="ln"><span>Services</span></span></h1><p class="lead" data-r>Eight disciplines, one senior team. Every engagement includes design, engineering, testing, deployment and training.</p></div></section>
<section class="sec" style="padding-top:40px"><div class="wrap">${SERVICES.map((s, i) => `<div class="sd" id="${s[0]}"><span class="n" data-r>0${i + 1}</span><div data-r><h2 class="h2" style="font-size:clamp(34px,4.4vw,72px)">${s[1]}</h2><p class="lead" style="margin-top:18px">${s[2]}</p>${['websites', 'erp', 'crm', 'mobile', 'tools'].includes(s[0]) ? `<a class="btn gh sm" style="margin-top:26px" href="/work/?f=${{ websites: 'Website', erp: 'ERP', crm: 'CRM', mobile: 'Mobile%20app', tools: 'Internal%20tool' }[s[0]]}">See live samples ${AR}</a>` : ''}</div><ul data-r style="--d:.1s">${s[3].map(x => `<li>${x}</li>`).join('')}</ul></div>`).join('')}</div></section>
<section class="sec" style="padding-top:0"><div class="wrap"><div class="sh"><h2 class="h2"><span class="ln"><span>Tech stack</span></span></h2></div><div class="cloud">${['React', 'Next.js', 'Vue', 'Node.js', 'TypeScript', 'Flutter', 'React Native', 'PostgreSQL', 'MongoDB', 'Firebase', 'AWS', 'Vercel', 'Stripe', 'Razorpay', 'Tailwind', 'Figma'].map(t => `<a data-r>${t}</a>`).join('')}</div></div></section>`);

  /* ---------- PROCESS ---------- */
  const process = shell('/process/', 'Process — How Telebuck delivers software | Telebuck', 'Discover, design, build, launch: a transparent fixed-price process with weekly live demos.', `
<section class="ph"><div class="wrap"><div class="phc mono"><span>telebuck / <b>process</b></span><span class="mu">From idea to launch</span></div><h1><span class="ln"><span>Process</span></span></h1><p class="lead" data-r>A transparent, fixed-price process with live progress every week.</p></div></section>
<section class="sec"><div class="wrap"><div class="tline">${PROCESS.map((p, i) => `<div data-r><b>0${i + 1}</b><div><h3 class="h3">${p[0]}</h3><p class="lead" style="margin-top:12px">${p[1]}</p></div></div>`).join('')}</div></div></section>
<section class="sec" style="padding-top:0"><div class="wrap"><div class="sh"><h2 class="h2"><span class="ln"><span>Typical timelines</span></span></h2></div><div class="stats">${[['2–4 wk', 'Marketing website'], ['4–6 wk', 'Booking / e-commerce'], ['8–14 wk', 'ERP or CRM'], ['8–12 wk', 'Mobile app']].map(([a, b], i) => `<div data-r style="--d:${i * .08}s"><b style="font-size:clamp(40px,5vw,84px)">${a}</b><span>${b}</span></div>`).join('')}</div></div></section>
<section class="sec" style="padding-top:0"><div class="wrap g2"><div><h2 class="h2"><span class="ln"><span>FAQ</span></span></h2></div><div class="faq">${FAQ.map((f, i) => `<details ${i ? '' : 'open'}><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join('')}</div></div></section>`);

  /* ---------- ABOUT ---------- */
  const about = shell('/about/', 'About — Telebuck software studio', 'Telebuck is a software studio building websites, ERP, CRM, mobile apps and internal tools for growing businesses.', `
<section class="ph"><div class="wrap"><div class="phc mono"><span>telebuck / <b>about</b></span><span class="mu">The studio</span></div><h1><span class="ln"><span>About</span></span></h1><p class="lead" data-r>We started Telebuck with a simple belief: every business deserves software that feels as good as the best consumer apps — without enterprise prices.</p></div></section>
<section class="sec"><div class="wrap g2"><div data-r="clip" class="abox"><canvas data-orb="about" aria-hidden="true"></canvas></div>
<div><h2 class="h2" style="font-size:clamp(34px,4vw,64px)" data-r>Small team. Senior people. Serious craft.</h2><p class="lead" style="margin-top:24px" data-r>Telebuck is a focused studio of designers and engineers. You work directly with the people building your product — no account-manager relay, no junior hand-offs.</p><p class="mu" style="margin-top:18px" data-r>We’ve built the ${C.all} samples on this site to show exactly how we work: fast, accessible interfaces, real admin consoles and data that flows end to end. Your project gets the same standard — connected to a real backend, secured, and deployed.</p></div></div></section>
<section class="sec" style="padding-top:0"><div class="wrap"><div class="sh"><h2 class="h2"><span class="ln"><span>Values</span></span></h2></div><div class="vals">${[['Clarity', 'Plain-language proposals, fixed prices and weekly demos. You always know where things stand.'], ['Craft', 'Every pixel, transition and query matters. We sweat the details so your customers don’t have to.'], ['Speed', 'Fast software and a fast team. We ship in weeks, not quarters — without cutting corners.']].map((v, i) => `<div data-r style="--d:${i * .08}s"><b class="mono" style="color:var(--ac)">0${i + 1}</b><h3 class="h3" style="margin:40px 0 12px">${v[0]}</h3><p class="mu">${v[1]}</p></div>`).join('')}</div></div></section>
<section class="sec" style="padding-top:0"><div class="wrap"><div class="stats">${[[C.all, 'Working samples'], [C.ind, 'Industries'], ['24h', 'Reply time'], ['100%', 'Code ownership']].map(([a, b], i) => `<div data-r style="--d:${i * .08}s"><b data-count="${a}">${a}</b><span>${b}</span></div>`).join('')}</div></div></section>`);

  /* ---------- PRICING ---------- */
  const PK = [['Website', 1500, ['Up to 8 custom pages', 'Motion & animations', 'Booking / contact forms', 'Admin panel & CMS', 'SEO + analytics setup', '30 days support']], ['Online store', 3500, ['Catalogue, cart & checkout', 'Payments & shipping', 'Inventory & orders admin', 'Discounts & customers', 'Email notifications', '30 days support'], 1], ['ERP / CRM', 6000, ['Modules tailored to you', 'Dashboards & reports', 'Roles & permissions', 'Data import & training', 'Cloud hosting setup', '60 days support']], ['Mobile app', 8000, ['iOS + Android', 'Custom UI & animations', 'Auth, payments, push', 'Admin dashboard', 'Store submission', '60 days support']]];
  const exLink = k => { const x = k[0] === '@' ? INDEX.find(i => i.s.includes(k.slice(1))) : INDEX.find(i => i.k === k); return x ? x.s : '/work/'; };
  const pricing = shell('/pricing/', 'Pricing — Fixed-price websites, ERP, CRM & apps | Telebuck', 'Transparent prices in your local currency. Build an instant estimate for your website, ERP, CRM, internal tool or mobile app.', `
<section class="ph"><div class="wrap"><div class="phc mono"><span>telebuck / <b>pricing</b></span><span class="mu">Transparent, fixed, in your currency</span></div><h1><span class="ln"><span>Pricing</span></span></h1><p class="lead" data-r>Pick what you need, see the price instantly. Every quote is fixed and agreed before work begins.</p>
<div class="curbar" data-r><span class="mu">Prices shown in</span><select data-currency aria-label="Currency"></select><span class="mu" data-curnote></span></div></div></section>
<section class="sec" style="padding-top:60px"><div class="wrap"><div class="sh" style="margin-bottom:40px"><h2 class="h2" style="font-size:clamp(34px,4.6vw,76px)"><span class="ln"><span>Starting prices</span></span></h2></div>
<div class="pl3">${PK.map((p, i) => `<div class="pk ${p[3] ? 'hot' : ''}" data-r style="--d:${i * .08}s"><span class="mono ${p[3] ? '' : 'mu'}">${p[0]}${p[3] ? ' · Popular' : ''}</span><div><span class="mu" style="font-size:13px">from</span><div class="pp">${PR.P(p[1])}</div></div><ul>${p[2].map(x => `<li>${x}</li>`).join('')}</ul><a class="btn ${p[3] ? '' : 'gh'}" href="#estimate" data-pick="${['website', 'shop', 'erp', 'app'][i]}">Customise this</a></div>`).join('')}</div></div></section>
<section class="sec est" id="estimate"><div class="wrap"><div class="sh"><div><div class="idx mono">(01) Estimate builder</div><h2 class="h2" style="margin-top:18px;font-size:clamp(34px,4.6vw,76px)"><span class="ln"><span>Build your price</span></span></h2></div><p class="lead" data-r>Four quick choices. The total updates instantly — no sign-up, no sales call needed.</p></div>
<div class="estg"><div class="steps">
<div class="stp"><div class="sth"><b>1</b>What are you building?</div><div class="tiles">${PR.TYPES.map((t, i) => `<label class="tile"><input type="radio" name="type" value="${t[0]}" ${i ? '' : 'checked'}><span><b>${t[1]}</b><small>${t[6]}</small><em>from ${PR.P(t[2])}</em></span></label>`).join('')}</div></div>
<div class="stp"><div class="sth"><b>2</b>How big?</div><div class="seg">${PR.SIZES.map((s, i) => `<label><input type="radio" name="size" value="${i}" ${i ? '' : 'checked'}><span><b>${s[0]}</b><small>${s[2]}</small></span></label>`).join('')}</div></div>
<div class="stp"><div class="sth"><b>3</b>Extra features</div><div class="feats">${PR.FEATURES.map(f => `<label class="fchk"><input type="checkbox" name="feat" value="${f[0]}"><span><i></i>${f[1]}<em>+${PR.P(f[2])}</em></span></label>`).join('')}</div></div>
<div class="stp"><div class="sth"><b>4</b>Hosting, backups & data</div><div class="care">${PR.CARE.map((c, i) => `<label class="tile"><input type="radio" name="care" value="${c[0]}" ${i === 2 ? 'checked' : ''}><span><b>${c[1]}</b><em>${c[2] ? PR.P(c[2], '/mo') : 'Free'}</em><ul>${c[3].map(x => `<li>${x}</li>`).join('')}</ul></span></label>`).join('')}</div></div>
</div>
<aside class="sum" id="estimate-sum" data-sum><div class="mono mu">Your estimate</div><div class="sumrow"><span>One-time build</span><b data-one>—</b></div><div class="sumrow"><span>Hosting & backups</span><b data-mo>—</b></div><div class="sumrow"><span>Timeline</span><b data-wk>—</b></div>
<div class="sumlist" data-list></div><a class="btn ac" data-send href="/contact/">Send this estimate ${AR}</a><a class="btn gh sm" data-see href="/work/">See live samples</a><p class="mu" style="font-size:12.5px;margin-top:12px">Estimate only — your fixed quote comes after a free 30-min call.</p></aside>
<div class="sumbar" data-sumbar><div><small class="mu">Estimate</small><b data-one2>—</b></div><a class="btn ac sm" href="#estimate-sum">Details</a></div></div></div></section>
<section class="sec" style="padding-top:0"><div class="wrap"><div class="sh"><div><div class="idx mono">(02) Real examples</div><h2 class="h2" style="margin-top:18px;font-size:clamp(34px,4.6vw,76px)"><span class="ln"><span>What it costs</span></span></h2></div><p class="lead" data-r>Typical projects, with a working sample you can click through right now.</p></div>
<div class="exs">${PR.EXAMPLES.map((e, i) => { const r = PR.est(e[2], e[3], e[4], e[5]), T = PR.TYPES.find(t => t[0] === e[2]); return `<div class="ex" data-r style="--d:${(i % 3) * .08}s"><span class="mono mu">${T[1]} · ${PR.SIZES[e[3]][0]}</span><h3 class="h3">${e[1]}</h3><p class="mu">${e[6]}</p><div class="exp"><div><small class="mu">Build</small><b>${PR.P(r.one)}</b></div><div><small class="mu">Hosting</small><b>${PR.P(r.mo, '/mo')}</b></div><div><small class="mu">Time</small><b>${r.wk} wks</b></div></div><div class="exb"><a class="btn gh sm" href="${exLink(e[0])}">Open live sample ↗</a><button class="btn sm" data-load='${JSON.stringify([e[2], e[3], e[4], e[5]])}'>Use this</button></div></div>`; }).join('')}</div></div></section>
<section class="sec" style="padding-top:0"><div class="wrap g2"><div><h2 class="h2"><span class="ln"><span>FAQ</span></span></h2></div><div class="faq">${FAQ.map((f, i) => `<details ${i ? '' : 'open'}><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join('')}</div></div></section>`,
    { js: `<script>window.PRICING=${json({ TYPES: PR.TYPES, SIZES: PR.SIZES, FEATURES: PR.FEATURES, CARE: PR.CARE, map: { website: 'Website', booking: 'Website', shop: 'Website', crm: 'CRM', erp: 'ERP', tool: 'Internal tool', app: 'Mobile app' } })}</script>` });

  /* ---------- CONTACT ---------- */
  const contact = shell('/contact/', 'Contact — Start a project with Telebuck', 'Tell us about your website, ERP, CRM or app project and get a fixed quote within 24 hours.', `
<section class="ph"><div class="wrap"><div class="phc mono"><span>telebuck / <b>contact</b></span><span class="mu">Start a project</span></div><h1><span class="ln"><span>Let’s talk</span></span></h1><p class="lead" data-r>Tell us what you need. We reply within 24 hours with next steps and a time for a free discovery call.</p></div></section>
<section class="sec"><div class="wrap g2"><div><div class="mono mu">Email</div><a href="mailto:hello@telebuck.com" style="font:700 clamp(24px,2.6vw,40px)/1.1 var(--fd);display:block;margin:10px 0 40px">hello@telebuck.com</a><div class="mono mu">Working hours</div><p style="margin:10px 0 40px;font-size:18px">Mon–Sat · Remote, worldwide</p><div class="mono mu">Response time</div><p style="margin-top:10px;font-size:18px">Within 24 hours</p></div>
<div data-form-wrap><form class="form" data-contact><label class="full">What do you need?<div class="opts">${['Website', 'E-commerce', 'ERP / CRM', 'Mobile app', 'Internal tool', 'UI/UX', 'Something else'].map((o, i) => `<label><input type="checkbox" name="svc" value="${o}" ${i ? '' : 'checked'}><span>${o}</span></label>`).join('')}</div></label>
<label>Your name<input name="name" required autocomplete="name" placeholder="Jane Doe"></label><label>Email<input name="email" type="email" required autocomplete="email" placeholder="jane@company.com"></label>
<label>Company<input name="company" autocomplete="organization" placeholder="Company name"></label><label>Budget<select name="budget"><option>Under $2k</option><option selected>$2k – $5k</option><option>$5k – $15k</option><option>$15k – $40k</option><option>$40k+</option></select></label>
<label class="full">Project details<textarea name="msg" required placeholder="Tell us about your business and what you’d like to build…"></textarea></label>
<div class="full"><button class="btn ac" type="submit">Send enquiry ${AR}</button></div></form></div></div></section>`);

  const legal = (p, t, body) => shell(p, t + ' — Telebuck', t + ' for telebuck.com', `<section class="ph"><div class="wrap"><div class="mono mu">(Legal)</div><h1 style="font-size:clamp(54px,9vw,170px)"><span class="ln"><span>${t}</span></span></h1></div></section><section class="sec"><div class="wrap" style="max-width:820px;display:grid;gap:22px;color:var(--mu);font-size:17px">${body}</div></section>`);
  const privacy = legal('/privacy/', 'Privacy', `<p>Last updated: ${new Date().toISOString().slice(0, 10)}.</p><p><b style="color:var(--fg)">What we collect.</b> When you send an enquiry we receive the details you enter (name, email, company, budget and message). We use them only to reply to you and prepare a proposal.</p><p><b style="color:var(--fg)">Sample demos.</b> The website and app samples store demo data in your own browser (localStorage). Nothing you type into a demo is sent to our servers. Use “Reset demo data” in any admin panel to clear it.</p><p><b style="color:var(--fg)">Cookies & analytics.</b> We use privacy-friendly, cookie-less analytics to understand which pages are useful. We never sell personal data.</p><p><b style="color:var(--fg)">Images.</b> Sample imagery is served from Unsplash under the Unsplash License.</p><p><b style="color:var(--fg)">Contact.</b> For any privacy request email hello@telebuck.com.</p>`);
  const terms = legal('/terms/', 'Terms', `<p>Last updated: ${new Date().toISOString().slice(0, 10)}.</p><p>All samples on this website are demonstrations of Telebuck’s design and engineering work. Business names, people and figures inside the samples are fictional.</p><p>Project work is governed by the written proposal and agreement signed for each engagement, including scope, timeline, price and intellectual-property transfer.</p><p>Content on telebuck.com may not be copied or resold without permission.</p>`);
  const nf = shell('/404', 'Page not found — Telebuck', 'This page does not exist.', `<section class="ph" style="min-height:80vh"><div class="wrap"><div class="mono mu">(404)</div><h1><span class="ln"><span>Lost?</span></span></h1><p class="lead">That page doesn’t exist. Try the work gallery instead.</p><a class="btn ac" style="margin-top:30px" href="/work/">Browse work ${AR}</a></div></section>`);

  const sm = ['/', '/work/', '/services/', '/process/', '/about/', '/pricing/', '/contact/', '/privacy/', '/terms/', ...INDEX.map(x => x.s)];
  return {
    'index.html': home, 'work/index.html': work, 'services/index.html': services, 'process/index.html': process, 'about/index.html': about, 'pricing/index.html': pricing, 'contact/index.html': contact, 'privacy/index.html': privacy, 'terms/index.html': terms, '404.html': nf,
    'robots.txt': 'User-agent: *\nAllow: /\nSitemap: https://telebuck.com/sitemap.xml\n',
    'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${sm.map(u => `<url><loc>https://telebuck.com${u}</loc></url>`).join('')}</urlset>`
  };
}
