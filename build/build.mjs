// Telebuck static build: main site + website samples + business apps -> dist/
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { INDUSTRIES, MODE_FIELDS, MODE_QTY, MODE_FAQ } from './data/industries.mjs';
import { APPS } from './data/apps.mjs';
import { appPage } from './apps/page.mjs';
import { mix, lum } from './data/themes.mjs';
import { site, siteTag } from './site.mjs';
import { IMG } from './data/images.mjs';
import { mainPages } from './main.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PUB = join(ROOT, 'public'), OUT = join(ROOT, 'dist');
rmSync(OUT, { recursive: true, force: true });
cpSync(PUB, OUT, { recursive: true });

const hash = p => createHash('md5').update(readFileSync(join(PUB, p))).digest('hex').slice(0, 8);
const V = { site: hash('assets/site/engine.js') + hash('assets/site/engine.css'), app: hash('assets/app/app.js') + hash('assets/app/app.css'), main: hash('assets/main.js') + hash('assets/main.css'), fx: hash('assets/fx.js') + hash('assets/fx.css'), pay: hash('assets/pay.js') + hash('assets/pay.css') };
const dirHash = d => { const h = createHash('md5'); readdirSync(join(PUB, d)).sort().forEach(f => h.update(f).update(readFileSync(join(PUB, d, f)))); return h.digest('hex').slice(0, 8); };
const V3 = hash('assets/3d/t3.js').slice(0, 5) + dirHash('assets/3d/m').slice(0, 5) + dirHash('assets/3d/p').slice(0, 5);
const md5 = s => createHash('md5').update(s).digest('hex').slice(0, 8);
const PAYTAG = () => `<link rel="stylesheet" href="/assets/pay.css?v=${V.pay}"><script src="/assets/pay.js?v=${V.pay}" defer></script>`;
const write = (p, s) => { const f = join(OUT, p); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, s); };
const slugify = s => s.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-');
const escA = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const json = o => JSON.stringify(o).replace(/</g, '\\u003c');
const strip = s => String(s).replace(/<[^>]+>/g, '');
const priced = (p, vi, k) => { if (!p || !vi || p > 9999) return p; const x = p * [1, 1.35, .8, 1.15][vi]; return x < 20 ? Math.max(1, Math.round(x)) : x < 200 ? Math.round(x / 5) * 5 - (k === 'shop' ? 1 : 0) : Math.round(x / 10) * 10; };
const rot = (a, n, k) => Array.from({ length: k }, (_, i) => a[(n + i) % a.length]);

const FN = ['Olivia', 'Liam', 'Emma', 'Noah', 'Ava', 'Ethan', 'Sophia', 'Arjun', 'Priya', 'Rohan', 'Zara', 'Leo', 'Maya', 'Omar', 'Nina', 'Kai', 'Chloe', 'Diego', 'Hana', 'Felix'];
const LN = ['Carter', 'Patel', 'Nguyen', 'Sharma', 'Kim', 'Rossi', 'Garcia', 'Khan', 'Silva', 'Singh', 'Lopez', 'Mehta', 'Chen', 'Dubois', 'Reyes', 'Okafor'];
const CITY = [['New York', '214 Hudson St, New York, NY 10013'], ['London', '18 Shoreditch High St, London E1 6PG'], ['Dubai', 'Building 7, Alserkal Ave, Dubai'], ['Mumbai', '42 Linking Rd, Bandra West, Mumbai 400050'], ['Toronto', '301 King St W, Toronto, ON M5V'], ['Sydney', '88 Crown St, Surry Hills NSW 2010'], ['Austin', '1100 S Congress Ave, Austin, TX 78704'], ['Berlin', 'Torstraße 98, 10119 Berlin'], ['Singapore', '35 Duxton Rd, Singapore 089500'], ['Amsterdam', 'Prinsengracht 280, 1016 HJ Amsterdam']];
const HOURS = { menu: 'Tue–Sun · 12:00–23:00', rooms: 'Front desk open 24/7', classes: 'Mon–Fri 05:30–22:00 · Weekends 07:00–20:00', shop: 'Mon–Sat 09:00–20:00 · Online 24/7', quote: 'Mon–Fri 08:00–18:00', services: 'Mon–Sat 09:00–19:00' };
const fontLink = q => `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?${q}&display=swap">`;
const head = ({ title, desc, extra = '', css, fx = true }) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${escA(title)}</title><meta name="description" content="${escA(desc)}"><meta name="theme-color" content="#0b0b0b"><link rel="icon" href="/assets/brand/mark.svg" type="image/svg+xml"><link rel="icon" href="/assets/brand/favicon.png" type="image/png"><link rel="apple-touch-icon" href="/assets/brand/apple-touch-icon.png"><link rel="preconnect" href="https://images.unsplash.com" crossorigin>${extra}${css}${fx ? `<link rel="stylesheet" href="/assets/fx.css?v=${V.fx}"><script src="/assets/fx.js?v=${V.fx}" defer></script>` : ''}`;

/* ============ WEBSITE SAMPLES ============ */
const INDEX = [];
let n = 0;
for (const K of INDUSTRIES) {
  const pool = IMG[K.img] || IMG.future, people = IMG.people;
  K.v.forEach((v, vi) => {
    const [name, arch, palK, fontK, motion, fl, title, kicker, sub] = v;
    const slug = slugify(name) + '-' + K.k, gi = n++;
    const off = Math.floor(vi * pool.length / K.v.length) + K.k.length;
    const items = rot(K.items, vi * 3, K.items.length).map((s, i) => { const [nm, p, c, d] = s.split('|'); return { n: nm, p: priced(+p || 0, vi, K.k), c, d, img: pool[(off + 3 + i) % pool.length], t: i === 0 ? 'Bestseller' : i === 2 ? 'New' : i === 5 ? 'Popular' : '' }; });
    const city = CITY[(gi * 7) % CITY.length], dom = slugify(name).replace(/-/g, '') + '.com';
    const L = { ...K.L, catSlug: slugify(K.L.cat), featTitle: 'Our signature ' + K.L.cat.toLowerCase() };
    const SITE = {
      slug, name, short: name.replace(/^the\s+/i, '')[0].toUpperCase(), mark: String(12 + (gi * 37) % 87),
      mode: K.mode, labels: L, currency: '$', prefix: K.prefix || '#',
      img: { hero: rot(pool, off, 3), about: pool[(off + 3) % pool.length], gal: rot(pool, off + 1, Math.min(8, pool.length)) },
      hero: { kicker, title, sub, badge: `Since ${2004 + (gi % 17)} ★ ${city[0]} ★ ${K.label} ★` },
      announce: K.mode === 'shop' ? 'Free shipping on orders over $75 · 30-day returns' : `Online ${K.L.cta.toLowerCase()} is now live — instant confirmation`,
      about: { title: `More than a ${K.label.split(/[ &]/)[0].toLowerCase()} brand`, text: K.story, text2: `Today ${name} serves thousands of ${K.L.cust.toLowerCase()} from our home in ${city[0]}, and we still treat every one of them like the first.`, short: sub },
      features: K.feats, stats: K.stats,
      tests: K.q.map((q, i) => [q, FN[(gi + i * 3) % FN.length] + ' ' + LN[(gi + i * 5) % LN.length], i === 1 ? 'Verified customer' : K.L.cust.replace(/s$/, '') + ' since ' + (2018 + i), people[(gi + i) % people.length]]),
      faq: MODE_FAQ[K.mode] || MODE_FAQ.services, plans: K.plans ? K.plans.map(p => [p[0], p[1], p[2], p[3], p[4]]) : null,
      items, contact: { phone: '+1 (555) ' + (200 + gi) + '-' + String(1000 + gi * 37).slice(-4), email: 'hello@' + dom, addr: city[1], hours: HOURS[K.mode] || 'Mon–Sat 09:00–18:00' },
      staff: K.staff.map((r, i) => [FN[(gi * 3 + i * 7) % FN.length] + ' ' + LN[(gi + i * 3) % LN.length], r, people[(gi * 2 + i) % people.length]]),
      fields: K.fields || MODE_FIELDS[K.mode] || [], qtyField: K.qtyField || MODE_QTY[K.mode] || null,
      marquee: K.marquee, trust: ['★ 4.9 Google rating', 'Secure checkout', K.mode === 'shop' ? 'Free returns' : 'Instant confirmation'],
      glass: K.glass, spec: K.spec, ctaKick: name, catIntro: sub
    };
    const Z = site(name, gi, vi, K, SITE); SITE.v3 = V3;
    write(`s/${slug}/kit.js`, Z.kit); write(`s/${slug}/kit.css`, Z.css);
    const html = head({ fx: false, title: `${name}: ${K.label} website sample · Telebuck`, desc: `${name}: ${strip(sub)} A fully working ${K.label.toLowerCase()} website + admin panel sample by Telebuck.`, extra: fontLink(Z.fq), css: `<link rel="stylesheet" href="/assets/site/engine.css?v=${V.site}"><link rel="stylesheet" href="/s/${slug}/kit.css?v=${md5(Z.css)}"><style>:root{${Z.vars};color-scheme:${Z.dark ? 'dark' : 'light'}}html,body{background:${Z.bg}}</style>` })
      + `</head><body><noscript><p style="padding:40px;font-family:sans-serif">${escA(name)} needs JavaScript enabled.</p></noscript><script>window.SITE=${json(SITE).replace(/ — /g, ', ')}</script>${PAYTAG()}<script src="/s/${slug}/kit.js?v=${md5(Z.kit)}" defer></script><script src="/assets/site/engine.js?v=${V.site}" defer></script></body></html>`;
    write(`s/${slug}/index.html`, html);
    INDEX.push({ t: 'Website', s: '/s/' + slug + '/', n: name, ind: K.label, k: K.k, g: K.group, a: siteTag(name), m: K.mode, c: [Z.bg, Z.fg, Z.ac], im: SITE.img.hero[0], d: strip(sub) });
  });
}

/* ============ BUSINESS APPS ============ */
const APPTAG = { forgeos: 'Live production line', shelf: 'Shop wall + till', bulkline: 'Truck loading bay', mise: 'Kitchen order rail', staylog: 'Room timeline', campus: 'Timetable', medora: 'Ward board + vitals', sitework: '3D building progress', peoplegrid: 'People board', ledgerly: 'Paper ledger', pipewise: 'Bubble pipeline', estatedesk: 'Property map', clientloop: 'Type-led studio', helpdeck: 'Live inbox', pulse: 'Live gym floor', carelink: 'Patient journey', autolead: '3D showroom', admitly: 'Admissions funnel', policydesk: 'Renewal wheel', cartwise: 'Customer heat grid', binwise: '3D warehouse', fleetline: 'Live route map', assetvault: 'Terminal console', fieldpro: 'Dispatch board', munch: 'Food delivery', stride: 'Fitness rings', nova: 'Digital wallet', roomy: 'Hotel stories' };
const acfOf = h => lum(h) > .62 ? '#0b0b0b' : '#ffffff';
for (const A of APPS) {
  const p = appPage(A, { V3, md5, acfOf });
  write(`${p.dir}/${A.slug}/ws.css`, p.css); write(`${p.dir}/${A.slug}/ws.js`, p.js);
  const html = head({ fx: false, title: `${A.name}: ${A.kind} sample · Telebuck`, desc: A.tagline, extra: fontLink(p.fq), css: `<link rel="stylesheet" href="/assets/app/app.css?v=${V.app}"><link rel="stylesheet" href="${p.at}/ws.css?v=${md5(p.css)}"><style>${p.root}</style>` })
    + `</head><body><script>window.APP=${json(p.APP)}</script>${PAYTAG()}<script src="${p.at}/ws.js?v=${md5(p.js)}" defer></script><script src="/assets/app/app.js?v=${V.app}" defer></script></body></html>`;
  write(`${p.dir}/${A.slug}/index.html`, html);
  INDEX.push({ t: A.kind, s: p.at + '/', n: A.name, ind: A.industry, k: slugify(A.industry), g: A.kind, a: APPTAG[A.slug.split('-')[0]] || A.kind, c: p.c, d: A.tagline, co: A.company, f: A.features.slice(0, 4) });
}

/* ============ MAIN SITE ============ */
const pages = mainPages({ INDEX, INDUSTRIES, IMG, V, head, fontLink, escA, json });
// phones: alternate section tones (light / dark / light ...) after the dark hero or page header
const zebra = html => { let n = 0; return html.replace(/<section class="sec([^"]*)"/g, (m, c) => `<section class="sec${c} ${n++ % 2 ? 'mdk' : 'mlt'}"`); };
for (const [p, html] of Object.entries(pages)) write(p, zebra(html));

const count = INDEX.reduce((a, x) => (a[x.t] = (a[x.t] || 0) + 1, a), {});
let bytes = 0; const walk = d => readdirSync(d).forEach(f => { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : bytes += statSync(p).size; }); walk(OUT);
console.log('Built', INDEX.length, 'samples', count, Object.keys(pages).length, 'main pages,', (bytes / 1e6).toFixed(1) + 'MB');
