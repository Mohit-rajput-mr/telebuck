import * as PR from './pricing.mjs';
import * as HM from './home.mjs';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
// one version for all thumbnails: changes only when a thumbnail changes (assets are cached immutably)
const THV = (() => { const h = createHash('md5'), base = new URL('../public/assets/thumbs/', import.meta.url); const walk = d => readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1).forEach(e => e.isDirectory() ? walk(new URL(e.name + '/', d)) : h.update(e.name).update(readFileSync(new URL(e.name, d)))); walk(base); return h.digest('hex').slice(0, 10); })();
// Telebuck main marketing site pages
const U = (id, w = 1200, q = 70) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=${q}`;
const AR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const AR45 = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M7 17L17 7M8 7h9v9"/></svg>';
export const WA_URL = 'https://wa.me/918668421584?text=' + encodeURIComponent("Hi Telebuck, I'd like to discuss a project.");
export const WA_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.57.93.95-3.48-.22-.36a9.4 9.4 0 0 1-1.44-5.02c0-5.2 4.24-9.43 9.44-9.43 2.52 0 4.89.98 6.67 2.77a9.37 9.37 0 0 1 2.76 6.67c0 5.2-4.23 9.43-9.44 9.43m8.03-17.46A11.27 11.27 0 0 0 12.05.72C5.8.72.7 5.8.7 12.07c0 2 .52 3.95 1.52 5.67L.6 23.28l5.67-1.49a11.3 11.3 0 0 0 5.78 1.47h.01c6.26 0 11.35-5.09 11.35-11.35 0-3.03-1.18-5.88-3.33-8.02"/></svg>';
export const LOGO = '<img src="/assets/brand/logo-light.svg" alt="Telebuck" width="142" height="26">';

const NAV = [['/', 'Home'], ['/work/', 'Work'], ['/services/', 'Services'], ['/process/', 'Process'], ['/about/', 'About'], ['/plan/', 'Plan'], ['/contact/', 'Contact']];
const SERVICES = [
  ['websites', 'Websites', 'Marketing sites, booking engines and storefronts with motion, CMS and an admin panel your team actually enjoys.', ['Custom design & motion', 'Booking / ordering / e-commerce', 'Admin panel & CMS', 'SEO, analytics, speed 95+']],
  ['erp', 'ERP systems', 'Inventory, production, purchasing, HR, finance — one source of truth built around how your company really works.', ['Inventory & warehouses', 'Production & BOM', 'Purchasing & suppliers', 'Finance, payroll & reports']],
  ['crm', 'CRM systems', 'Pipelines, leads, tickets and memberships with automation, dashboards and role-based access.', ['Leads & deal pipelines', 'Support & ticketing', 'Member / patient / student records', 'Automations & reminders']],
  ['mobile', 'Mobile apps', 'iOS and Android apps for customers and field teams — ordering, booking, wallets, fitness and more.', ['iOS & Android (cross-platform)', 'Push notifications', 'Payments & wallets', 'Offline-first sync']],
  ['tools', 'Internal tools', 'Storage systems, dispatch boards, asset registers and fleet trackers that replace spreadsheets.', ['Warehouse & storage systems', 'Dispatch & field service', 'Asset & IT inventory', 'Approval workflows']],
  ['commerce', 'E-commerce', 'Retail and wholesale stores with carts, quotes, stock sync and order management.', ['Retail & B2B wholesale', 'Quote / bulk ordering', 'Stock & order sync', 'Payment gateway setup']],
  ['design', 'UI / UX design', 'Product strategy, wireframes, design systems and prototypes before a single line of code.', ['Discovery workshops', 'Wireframes & prototypes', 'Design systems', 'Usability testing']],
  ['marketing', 'Digital marketing', 'Get found and get leads — SEO, Google & Meta ads, social media and WhatsApp campaigns that bring real enquiries, measured every week.', ['SEO & Google Business Profile', 'Google & Meta (Facebook / Instagram) ads', 'Social media content & management', 'Email & WhatsApp campaigns']],
  ['ai', 'AI automation', 'AI chatbots, WhatsApp assistants and smart workflows that answer customers, qualify leads and remove repetitive work — 24×7.', ['AI chatbots for website & WhatsApp', 'Lead capture & auto follow-ups', 'Document, invoice & data extraction', 'Workflow automation & reports']],
  ['cloud', 'Cloud & support', 'Hosting, integrations, security, backups and a support plan that keeps everything running.', ['Hosting & CI/CD', 'API integrations', 'Security & backups', 'Monthly care plans']]
];
const PROCESS = [
  ['Discover', 'We map your business, users and goals in a free 45-minute call, then send a written scope, timeline and fixed quote.'],
  ['Design', 'Wireframes, then high-fidelity screens and a clickable prototype. You approve every screen before we build it.'],
  ['Build', 'Weekly demos on a live staging link. You see real progress every Friday — no black box, no surprises.'],
  ['Launch & care', 'We deploy, train your team, hand over documentation and stay on for support, updates and new features.']
];
const FAQ = [
  ['How do quotes work?', 'Tell us what you need (or use the <a href="/plan/" style="text-decoration:underline">project planner</a>). After a free 30-minute call we send a written scope, timeline and a fixed quote — agreed before any work begins.'],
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
${opt.pre ? `<div class="pl" aria-hidden="true"><div class="mono" style="display:flex;justify-content:space-between"><img class="plg" src="/assets/brand/logo-dark.svg" alt=""><span>Software studio</span></div><b data-pc>00</b><div><div class="bar"><i></i></div><div class="mono" style="display:flex;justify-content:space-between;margin-top:10px"><span>Websites · ERP · CRM · Apps</span><span>Loading</span></div></div></div>` : ''}
<div class="prog"></div><div class="cur"><span>View</span></div>
<header class="hd"><div class="wrap"><a class="logo" href="/" aria-label="Telebuck home">${LOGO}</a>
<nav class="nav">${NAV.map(([h, t]) => `<a href="${h}" class="${path === h ? 'on' : ''}"><span data-t="${t}">${t}</span></a>`).join('')}</nav>
<div class="hr"><span class="mono hide-sm" data-clock></span><a class="btn sm" href="/contact/">Start a project ${AR}</a><button class="burger" aria-label="Menu"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9h16M4 15h16"/></svg></button></div></div></header>
<nav class="mnav">${NAV.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</nav>
<main>${body}</main>
${footer()}
<a class="waf" href="${WA_URL}" target="_blank" rel="noopener" aria-label="Chat with Telebuck on WhatsApp" title="Chat on WhatsApp">${WA_ICON}</a>
<script src="/assets/main.js?v=${V.main}" defer></script>${opt.js || ''}</body></html>`;

  const footer = () => `${HM.cta(AR)}
<footer class="ft"><div class="wrap"><div class="ftg"><div><a class="logo" href="/">${LOGO}</a><p class="mu" style="margin-top:18px;max-width:36ch">Software studio building websites, ERP, CRM, mobile apps, internal tools, digital marketing and AI automation for growing businesses.</p><p style="margin-top:18px"><a href="mailto:contact@telebuck.com" style="color:var(--fg);font-size:18px">contact@telebuck.com</a></p><p class="ftph"><a href="tel:+918668421584">+91 86684 21584</a><a class="wai" href="${WA_URL}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp" title="Chat on WhatsApp">${WA_ICON}</a></p></div>
<div><h5>Studio</h5>${NAV.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</div>
<div><h5>Samples</h5><a href="/work/?f=Website">Websites</a><a href="/work/?f=ERP">ERP</a><a href="/work/?f=CRM">CRM</a><a href="/work/?f=Internal%20tool">Internal tools</a><a href="/work/?f=Mobile%20app">Mobile apps</a><a href="/services/#marketing">Digital marketing</a><a href="/services/#ai">AI automation</a></div>
<div><h5>Legal</h5><a href="/privacy/">Privacy policy</a><a href="/terms/">Terms of service</a><a href="/contact/">Get a quote</a></div></div>
<div class="fstat mono"><span><i class="dot"></i>All systems operational</span><span>telebuck://studio</span><span>Remote · worldwide</span></div>
<div class="ftb"><span>© ${new Date().getFullYear()} Telebuck. All rights reserved.</span><span class="mono">Websites · ERP · CRM · Apps · Tools</span><a href="#top" data-top>Back to top ↑</a></div></div></footer>`;

  const pick = (t, k) => INDEX.filter(x => x.t === t).slice(0, k);
  const featured = [INDEX.find(x => x.k === 'gym'), pick('ERP', 1)[0], INDEX.find(x => x.k === 'restaurant'), pick('CRM', 1)[0], INDEX.find(x => x.k === 'hotel'), INDEX.find(x => x.t === 'Mobile app'), INDEX.find(x => x.k === 'bakery'), INDEX.find(x => x.t === 'Internal tool'), INDEX.find(x => x.k === 'realestate')].filter(Boolean);
  { const seen = new Set(featured.map(x => x.s)), ks = new Set(featured.map(x => x.k)), add = x => { if (x && !seen.has(x.s) && featured.length < 18) { seen.add(x.s); featured.push(x); } };
    const webs = INDEX.filter(x => x.t === 'Website' && !ks.has(x.k) && (ks.add(x.k), true));
    const extra = [pick('ERP', 3)[2], pick('CRM', 3)[2], INDEX.filter(x => x.t === 'Mobile app')[1], INDEX.filter(x => x.t === 'Internal tool')[1], pick('ERP', 6)[5], INDEX.filter(x => x.t === 'Mobile app')[2]];
    const step = Math.max(1, Math.floor(webs.length / 12)); let w = 0;
    while (featured.length < 18 && (w < webs.length || extra.length)) { add(webs[w]); w += step; if (featured.length % 3 === 0 && extra.length) add(extra.shift()); if (w >= webs.length && !extra.length) break; } }
  const thumb = (x, w = 900, eager = false) => { const d = x.t === 'Website' ? 's/' : '', n = x.s.split('/')[2];
    return `<img src="/assets/thumbs/${d}${n}.jpg?v=${THV}" srcset="/assets/thumbs/${d}m/${n}.webp?v=${THV} 480w, /assets/thumbs/${d}w/${n}.webp?v=${THV} 960w" sizes="(max-width:700px) 82vw, 440px" alt="${escA(x.n)} ${x.t === 'Website' ? 'preview' : 'dashboard'}" loading="${eager ? 'eager' : 'lazy'}" decoding="async" data-l${x.t === 'Mobile app' ? ' class="mobt"' : ''}>`; };
  const appThumb = x => x.t === 'Mobile app' ? `<div class="ath mob" style="--ta:${x.c[2]};--tb:${x.c[0]};--tp:${x.c[4]}"><div class="ph"><i></i><i></i><i></i><i></i></div></div>`
    : `<div class="ath" style="--ta:${x.c[2]};--tb:${x.c[0]};--ts:${x.c[3]};--tp:${x.c[4]}"><div class="s ${/^#f|^#e|^#ff/i.test(x.c[3]) ? 'lt' : ''}"><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="m"><div class="k"><i></i><i></i><i></i><i></i></div><div class="c">${[40, 65, 50, 85, 60, 95, 72].map(h => `<i style="height:${h}%"></i>`).join('')}</div><div></div></div></div>`;

  /* ---------- HOME ---------- */
  const HS = HM.sections({ C, featured, thumb, AR, PROCESS, escA });
  const words = 'We design and engineer the software that runs modern businesses — websites that convert, ERPs that organise, CRMs that sell and apps people love to use.'.split(' ');
  const home = shell('/', 'Telebuck — Websites, ERP, CRM & Mobile Apps | Software Studio', `Telebuck builds websites, ERP systems, CRM systems, mobile apps, internal tools, digital marketing and AI automation. Explore live, working samples.`, `
${HS.hero}
${HS.bay}
${HS.term}
${HS.stack}
<section class="sec sys"><div class="wrap g"><div><div class="idx mono">[04] Business systems</div><h2 style="margin-top:24px" data-r>Run your company on software <em>built for it.</em></h2>
<ul>${['Real-time dashboards & reports', 'Inventory, orders, finance & HR in one place', 'Role-based access for every team', 'Works on desktop, tablet and phone'].map((t, i) => `<li data-r style="--d:${i * .06}s">${t}</li>`).join('')}</ul>
<div style="display:flex;gap:12px;flex-wrap:wrap" data-r><a class="btn ac" href="/work/?f=ERP">Explore ERP demos ${AR}</a><a class="btn gh" href="/work/?f=CRM">CRM demos</a></div></div>
<div class="gc" data-r><div style="display:flex;justify-content:space-between;align-items:center"><span class="mu">Revenue overview</span><div class="leg"><span><i></i>Revenue</span><span><i style="background:var(--ac)"></i>Forecast</span></div></div>
<div class="bars">${[42, 58, 36, 70, 52, 88, 64, 48, 76, 60].map((h, i) => `<i style="height:${h}%;transition-delay:${i * .06}s" class="${i === 5 ? 'hl' : ''}" data-v="84,320 orders"></i>`).join('')}</div>
<div class="lb">${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'].map(m => `<span>${m}</span>`).join('')}</div>
<div class="tot"><div><span class="mu" style="font-size:13px">Total growth</span><br><b>+38.4%</b></div><span>▲ 17% vs last year</span></div></div></div>
<div class="wrap logos" aria-label="Technology we use"><span>React</span><span>Next.js</span><span>Node.js</span><span>Flutter</span><span>PostgreSQL</span><span>AWS</span><span>Vercel</span><span>Stripe</span></div></section>
<section class="sec lt"><div class="wrap"><div class="sh"><h2 class="h2"><span class="ln"><span>Industries</span></span></h2><p class="lead" data-r>Tap an industry to see its working website samples.</p></div>
<div class="mq2">${[0,1].map(r => { const L = INDUSTRIES.filter((_, i) => i % 2 === r); const row = L.map(k => `<a href="/work/?i=${k.k}">${escA(k.label)}</a>`).join(''); return `<div class="mqr${r ? ' rv' : ''}"><div class="mqt">${row}<span aria-hidden="true" class="mqd">${row.replace(/<a /g,'<a tabindex="-1" ')}</span></div></div>`; }).join('')}</div></div></div></section>
${HS.circuit}
<section class="sec" style="padding-top:0"><div class="wrap"><div class="sh"><h2 class="h2"><span class="ln"><span>Our promise</span></span></h2></div>
<div class="tq">${[['Clear scope, fixed timeline', 'You get a written quote and schedule before we start. Scope changes are agreed in writing — never surprise invoices.', '01'], ['Weekly live demos', 'Every Friday you see real, working software on a staging link and can give feedback immediately.', '02'], ['You own everything', 'Full source code, design files and admin credentials are yours on delivery. No lock-in.', '03']].map((t, i) => `<blockquote data-r style="--d:${i * .1}s"><p>${t[1]}</p><footer><b class="mono" style="color:var(--ac)">${t[2]}</b><b>${t[0]}</b></footer></blockquote>`).join('')}</div></div></section>
<section class="sec" style="padding-top:0"><div class="wrap g2"><div><div class="idx mono">(04) FAQ</div><h2 class="h2" style="margin-top:20px"><span class="ln"><span>Questions</span></span></h2></div><div class="faq">${FAQ.map((f, i) => `<details ${i ? '' : 'open'}><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join('')}</div></div></section>`, { pre: true });

  /* ---------- WORK ---------- */
  const types = [['All', C.all], ['Website', C.site], ['ERP', C.erp], ['CRM', C.crm], ['Internal tool', C.tool], ['Mobile app', C.mob]];
  const W = INDEX.map(x => ({ t: x.t, s: x.s, n: x.n, i: x.ind, k: x.k, g: x.g, c: x.c, im: x.im, d: x.d, a: x.a }));
  const work = shell('/work/', `Work — live website, ERP, CRM & app samples | Telebuck`, `Browse working samples: websites across every industry, ERP and CRM systems, internal tools and mobile apps.`, `
<section class="ph"><div class="wrap"><div class="phc mono"><span>telebuck / <b>work</b></span><span class="mu">Live samples — click any to open it</span></div><h1><span class="ln"><span>Work</span></span></h1><p class="lead" data-r>Fully working front-end samples — explore them all. Every website has a <b style="color:var(--fg)">Client site / Admin panel</b> toggle — change something in the admin and see it live on the site.</p></div></section>
<div class="fbar"><div class="wrap"><div class="fscroll" data-types>${types.map(([t, c]) => `<button class="chip" data-f="${t}">${t === 'All' ? 'All work' : t === 'Website' ? 'Websites' : t === 'Internal tool' ? 'Internal tools' : t === 'Mobile app' ? 'Mobile apps' : t + ' systems'} <i>${c}</i></button>`).join('')}</div>
<div class="frow"><select data-ind aria-label="Industry"><option value="">All industries</option>${INDUSTRIES.map(k => `<option value="${k.k}">${escA(k.label)}</option>`).join('')}</select><input data-q type="search" placeholder="Search samples…" aria-label="Search"></div></div></div>
<div class="wrap"><div class="mono mu" style="padding-top:24px" data-cnt></div><div class="grid" data-grid></div><div class="empty" data-empty hidden>No samples match — try another filter.</div><div class="more"><button class="btn gh" data-more hidden>Load more ${AR}</button></div></div>`,
    { js: `<script>window.THV='${THV}';window.WORK=${json(W)}</script>` });

  /* ---------- SERVICES ---------- */
  const IN = HM.inner({ SERVICES, PROCESS, C, AR });
  const services = shell('/services/', 'Services — Websites, ERP, CRM, Mobile Apps, Digital Marketing & AI Automation | Telebuck', 'Custom websites, ERP and CRM systems, mobile apps, internal tools, e-commerce, digital marketing, AI automation, UI/UX design and cloud support.', `
<section class="ph"><div class="wrap"><div class="phc mono"><span>telebuck / <b>services</b></span><span class="mu">What we build</span></div><h1><span class="ln"><span>Services</span></span></h1><p class="lead" data-r>Ten disciplines, one senior team. Every engagement includes design, engineering, testing, deployment and training.</p></div></section>
${IN.services}`);

  /* ---------- PROCESS ---------- */
  const process = shell('/process/', 'Process — How Telebuck delivers software | Telebuck', 'Discover, design, build, launch: a transparent process with weekly live demos.', `
<section class="ph"><div class="wrap"><div class="phc mono"><span>telebuck / <b>process</b></span><span class="mu">From idea to launch</span></div><h1><span class="ln"><span>Process</span></span></h1><p class="lead" data-r>A transparent process with live progress every week.</p></div></section>
${IN.process}
<section class="sec" style="padding-top:0"><div class="wrap g2"><div><h2 class="h2"><span class="ln"><span>FAQ</span></span></h2></div><div class="faq">${FAQ.map((f, i) => `<details ${i ? '' : 'open'}><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join('')}</div></div></section>`);

  /* ---------- ABOUT ---------- */
  const about = shell('/about/', 'About — Telebuck software studio', 'Telebuck is a software studio building websites, ERP, CRM, mobile apps, internal tools, digital marketing and AI automation for growing businesses.', `
<section class="ph"><div class="wrap"><div class="phc mono"><span>telebuck / <b>about</b></span><span class="mu">The studio</span></div><h1><span class="ln"><span>About</span></span></h1><p class="lead" data-r>We started Telebuck with a simple belief: every business deserves software that feels as good as the best consumer apps — without the enterprise overhead.</p></div></section>
${IN.about}`);

  /* ---------- PRICING ---------- */
  const PK = [['Website', 1500, ['Up to 8 custom pages', 'Motion & animations', 'Booking / contact forms', 'Admin panel & CMS', 'SEO + analytics setup', '30 days support']], ['Online store', 3500, ['Catalogue, cart & checkout', 'Payments & shipping', 'Inventory & orders admin', 'Discounts & customers', 'Email notifications', '30 days support'], 1], ['ERP / CRM', 6000, ['Modules tailored to you', 'Dashboards & reports', 'Roles & permissions', 'Data import & training', 'Cloud hosting setup', '60 days support']], ['Mobile app', 8000, ['iOS + Android', 'Custom UI & animations', 'Auth, payments, push', 'Admin dashboard', 'Store submission', '60 days support']]];
  const exLink = k => { const x = k[0] === '@' ? INDEX.find(i => i.s.includes(k.slice(1))) : INDEX.find(i => i.k === k); return x ? x.s : '/work/'; };
  const pricing = shell('/plan/', 'Plan your project — websites, ERP, CRM & apps | Telebuck', 'Plan your website, ERP, CRM, internal tool or mobile app in four quick steps and get a fixed quote within 24 hours.', `
<section class="ph"><div class="wrap"><div class="phc mono"><span>telebuck / <b>plan</b></span><span class="mu">Four steps · quote in 24h</span></div><h1><span class="ln"><span>Plan your project</span></span></h1><p class="lead" data-r>Pick what you need. We reply within 24 hours with a written scope, timeline and a fixed quote.</p></div></section>
<section class="sec est lt" id="estimate"><div class="wrap"><div class="sh"><div><div class="idx mono">(01) Project planner</div><h2 class="h2" style="margin-top:18px;font-size:clamp(34px,4.6vw,76px)"><span class="ln"><span>Shape your build</span></span></h2></div><p class="lead" data-r>Four quick choices. No sign-up — send it to us when you are ready.</p></div>
<div class="estg"><div class="steps">
<div class="stp"><div class="sth"><b>1</b>What are you building?</div><div class="tiles">${PR.TYPES.map((t, i) => `<label class="tile"><input type="radio" name="type" value="${t[0]}" ${i ? '' : 'checked'}><span><b>${t[1]}</b><small>${t[6]}</small></span></label>`).join('')}</div></div>
<div class="stp"><div class="sth"><b>2</b>How big?</div><div class="seg">${PR.SIZES.map((s, i) => `<label><input type="radio" name="size" value="${i}" ${i ? '' : 'checked'}><span><b>${s[0]}</b><small>${s[2]}</small></span></label>`).join('')}</div></div>
<div class="stp"><div class="sth"><b>3</b>Extra features</div><div class="feats">${PR.FEATURES.map(f => `<label class="fchk"><input type="checkbox" name="feat" value="${f[0]}"><span><i></i>${f[1]}</span></label>`).join('')}</div></div>
<div class="stp"><div class="sth"><b>4</b>Hosting, backups & data</div><div class="care">${PR.CARE.map((c, i) => `<label class="tile"><input type="radio" name="care" value="${c[0]}" ${i === 2 ? 'checked' : ''}><span><b>${c[1]}</b><ul>${c[3].map(x => `<li>${x}</li>`).join('')}</ul></span></label>`).join('')}</div></div>
</div>
<aside class="sum" id="estimate-sum" data-sum><div class="mono mu">Your project</div><div class="sumrow"><span>Type</span><b data-ty>—</b></div><div class="sumrow"><span>Timeline</span><b data-wk>—</b></div>
<div class="sumlist" data-list></div><a class="btn ac" data-send href="/contact/">Request a quote ${AR}</a><a class="btn gh sm" data-see href="/work/">See live samples</a><p class="mu" style="font-size:12.5px;margin-top:12px">Your fixed quote comes after a free 30-min call.</p></aside>
<div class="sumbar" data-sumbar><div><small class="mu">Timeline</small><b data-wk2>—</b></div><a class="btn ac sm" href="#estimate-sum">Details</a></div></div></div></section>
<section class="sec" style="padding-top:0"><div class="wrap g2"><div><h2 class="h2"><span class="ln"><span>FAQ</span></span></h2></div><div class="faq">${FAQ.map((f, i) => `<details ${i ? '' : 'open'}><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join('')}</div></div></section>`,
    { js: `<script>window.PRICING=${json({ TYPES: PR.TYPES.map(t => [t[0], t[1], 0, t[3]]), SIZES: PR.SIZES.map(z => [z[0], z[1]]), FEATURES: PR.FEATURES.map(f => [f[0], f[1]]), CARE: PR.CARE.map(c => [c[0], c[1]]), map: { website: 'Website', booking: 'Website', shop: 'Website', crm: 'CRM', erp: 'ERP', tool: 'Internal tool', app: 'Mobile app' } })}</script>` });
  const pricingRedirect = '<!DOCTYPE html><meta charset="utf-8"><title>Plan your project — Telebuck</title><link rel="canonical" href="/plan/"><meta http-equiv="refresh" content="0;url=/plan/"><script>location.replace("/plan/")</script>';

  /* ---------- CONTACT ---------- */
  const contact = shell('/contact/', 'Contact — Start a project with Telebuck', 'Tell us about your website, ERP, CRM or app project and get a fixed quote within 24 hours.', `
<section class="ph"><div class="wrap"><div class="phc mono"><span>telebuck / <b>contact</b></span><span class="mu">Start a project</span></div><h1><span class="ln"><span>Let’s talk</span></span></h1><p class="lead" data-r>Tell us what you need. We reply within 24 hours with next steps and a time for a free discovery call.</p></div></section>
<section class="sec lt"><div class="wrap g2"><div><div class="mono mu">Email</div><a href="mailto:contact@telebuck.com" style="font:700 clamp(24px,2.6vw,40px)/1.1 var(--fd);display:block;margin:10px 0 40px">contact@telebuck.com</a><div class="mono mu">Call / WhatsApp</div><div class="ctph"><a href="tel:+918668421584">+91 86684 21584</a><a class="wab" href="${WA_URL}" target="_blank" rel="noopener">${WA_ICON}<span>WhatsApp us</span></a></div><div class="mono mu">Working hours</div><p style="margin:10px 0 40px;font-size:18px">Mon–Sat · Remote, worldwide</p><div class="mono mu">Response time</div><p style="margin-top:10px;font-size:18px">Within 24 hours</p></div>
<div data-form-wrap class="hud cfw"><i class="k1"></i><i class="k2"></i><i class="k3"></i><i class="k4"></i><div class="hudt mono"><span>NEW.ENQUIRY</span><span>SECURE · NO SPAM</span></div><form class="form" data-contact><input type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0"><label class="full">What do you need?<div class="opts">${['Website', 'E-commerce', 'ERP / CRM', 'Mobile app', 'Internal tool', 'Digital marketing', 'AI automation', 'UI/UX', 'Something else'].map((o, i) => `<label><input type="checkbox" name="svc" value="${o}" ${i ? '' : 'checked'}><span>${o}</span></label>`).join('')}</div></label>
<label>Your name<input name="name" required autocomplete="name" placeholder="Jane Doe"></label><label>Email<input name="email" type="email" required autocomplete="email" placeholder="jane@company.com"></label>
<label>Phone / WhatsApp<input name="phone" type="tel" required autocomplete="tel" inputmode="tel" maxlength="25" pattern="[0-9+()\-\s]{7,25}" placeholder="+91 98765 43210"></label><label>Company<input name="company" autocomplete="organization" placeholder="Company name"></label><label>Budget<select name="budget" data-budget><option>Not sure yet</option></select></label><label>Timeline<select name="timeline"><option>As soon as possible</option><option selected>Within 1–3 months</option><option>3–6 months</option><option>Just exploring</option></select></label>
<label class="full">Project details<textarea name="msg" required placeholder="Tell us about your business and what you’d like to build…"></textarea></label>
<div class="full"><button class="btn ac" type="submit">Send enquiry ${AR}</button></div></form></div></div></section>`);

  const legal = (p, t, body) => shell(p, t + ' — Telebuck', t + ' for telebuck.com', `<section class="ph"><div class="wrap"><div class="phc mono"><span>telebuck / <b>legal</b></span></div><h1 style="font-size:clamp(54px,9vw,170px)"><span class="ln"><span>${t}</span></span></h1></div></section><section class="sec"><div class="wrap" style="max-width:820px;display:grid;gap:22px;color:var(--mu);font-size:17px">${body}</div></section>`);
  const privacy = legal('/privacy/', 'Privacy', `<p>Last updated: ${new Date().toISOString().slice(0, 10)}.</p><p><b style="color:var(--fg)">What we collect.</b> When you send an enquiry we receive the details you enter (name, email, company, timeline and message). We use them only to reply to you and prepare a proposal.</p><p><b style="color:var(--fg)">Sample demos.</b> The website and app samples store demo data in your own browser (localStorage). Nothing you type into a demo is sent to our servers. Use “Reset demo data” in any admin panel to clear it.</p><p><b style="color:var(--fg)">Cookies & analytics.</b> We use privacy-friendly, cookie-less analytics to understand which pages are useful. We never sell personal data.</p><p><b style="color:var(--fg)">Images.</b> Sample imagery is served from Unsplash under the Unsplash License.</p><p><b style="color:var(--fg)">Contact.</b> For any privacy request email contact@telebuck.com.</p>`);
  const terms = legal('/terms/', 'Terms', `<p>Last updated: ${new Date().toISOString().slice(0, 10)}.</p><p>All samples on this website are demonstrations of Telebuck’s design and engineering work. Business names, people and figures inside the samples are fictional.</p><p>Project work is governed by the written proposal and agreement signed for each engagement, including scope, timeline, price and intellectual-property transfer.</p><p>Content on telebuck.com may not be copied or resold without permission.</p>`);
  const nf = shell('/404', 'Page not found — Telebuck', 'This page does not exist.', `<section class="ph" style="min-height:80vh"><div class="wrap"><div class="mono mu">(404)</div><h1><span class="ln"><span>Lost?</span></span></h1><p class="lead">That page doesn’t exist. Try the work gallery instead.</p><a class="btn ac" style="margin-top:30px" href="/work/">Browse work ${AR}</a></div></section>`);

  const sm = ['/', '/work/', '/services/', '/process/', '/about/', '/plan/', '/contact/', '/privacy/', '/terms/', ...INDEX.map(x => x.s)];
  return {
    'index.html': home, 'work/index.html': work, 'services/index.html': services, 'process/index.html': process, 'about/index.html': about, 'plan/index.html': pricing, 'pricing/index.html': pricingRedirect, 'contact/index.html': contact, 'privacy/index.html': privacy, 'terms/index.html': terms, '404.html': nf,
    'robots.txt': 'User-agent: *\nAllow: /\nSitemap: https://telebuck.com/sitemap.xml\n',
    'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${sm.map(u => `<url><loc>https://telebuck.com${u}</loc></url>`).join('')}</urlset>`
  };
}
