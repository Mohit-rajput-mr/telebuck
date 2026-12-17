// Telebuck static build: main site + website samples + business apps -> dist/
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { INDUSTRIES, MODE_FIELDS, MODE_QTY, MODE_FAQ } from './data/industries.mjs';
import { APPS, SKINS, DARK_ALT, APP_FONTS } from './data/apps.mjs';
import { PAL, FONT, ARCH, mix, lum, balance } from './data/themes.mjs';
import { IMG } from './data/images.mjs';
import { mainPages } from './main.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PUB = join(ROOT, 'public'), OUT = join(ROOT, 'dist');
rmSync(OUT, { recursive: true, force: true });
cpSync(PUB, OUT, { recursive: true });

const hash = p => createHash('md5').update(readFileSync(join(PUB, p))).digest('hex').slice(0, 8);
const V = { site: hash('assets/site/engine.js') + hash('assets/site/engine.css'), app: hash('assets/app/app.js') + hash('assets/app/app.css'), main: hash('assets/main.js') + hash('assets/main.css'), fx: hash('assets/fx.js') + hash('assets/fx.css'), pay: hash('assets/pay.js') + hash('assets/pay.css') };
const PAYTAG = () => `<link rel="stylesheet" href="/assets/pay.css?v=${V.pay}"><script src="/assets/pay.js?v=${V.pay}" defer></script>`;
const write = (p, s) => { const f = join(OUT, p); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, s); };
const slugify = s => s.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-');
const escA = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const json = o => JSON.stringify(o).replace(/</g, '\\u003c');
const strip = s => String(s).replace(/<[^>]+>/g, '');
const rot = (a, n, k) => Array.from({ length: k }, (_, i) => a[(n + i) % a.length]);

const FN = ['Olivia', 'Liam', 'Emma', 'Noah', 'Ava', 'Ethan', 'Sophia', 'Arjun', 'Priya', 'Rohan', 'Zara', 'Leo', 'Maya', 'Omar', 'Nina', 'Kai', 'Chloe', 'Diego', 'Hana', 'Felix'];
const LN = ['Carter', 'Patel', 'Nguyen', 'Sharma', 'Kim', 'Rossi', 'Garcia', 'Khan', 'Silva', 'Singh', 'Lopez', 'Mehta', 'Chen', 'Dubois', 'Reyes', 'Okafor'];
const CITY = [['New York', '214 Hudson St, New York, NY 10013'], ['London', '18 Shoreditch High St, London E1 6PG'], ['Dubai', 'Building 7, Alserkal Ave, Dubai'], ['Mumbai', '42 Linking Rd, Bandra West, Mumbai 400050'], ['Toronto', '301 King St W, Toronto, ON M5V'], ['Sydney', '88 Crown St, Surry Hills NSW 2010'], ['Austin', '1100 S Congress Ave, Austin, TX 78704'], ['Berlin', 'Torstraße 98, 10119 Berlin'], ['Singapore', '35 Duxton Rd, Singapore 089500'], ['Amsterdam', 'Prinsengracht 280, 1016 HJ Amsterdam']];
const HOURS = { menu: 'Tue–Sun · 12:00–23:00', rooms: 'Front desk open 24/7', classes: 'Mon–Fri 05:30–22:00 · Weekends 07:00–20:00', shop: 'Mon–Sat 09:00–20:00 · Online 24/7', quote: 'Mon–Fri 08:00–18:00', services: 'Mon–Sat 09:00–19:00' };
const ORDER = {
  cinema: ['hero', 'featured', 'mq', 'about', 'stats', 'gal', 'features', 'tests', 'faq', 'cta'],
  brutal: ['hero', 'featured', 'features', 'about', 'stats', 'gal', 'plans', 'tests', 'faq', 'cta'],
  grid: ['hero', 'mq', 'featured', 'about', 'stats', 'features', 'gal', 'plans', 'tests', 'faq', 'cta'],
  luxe: ['hero', 'about', 'featured', 'mq', 'gal', 'stats', 'tests', 'plans', 'faq', 'cta'],
  glass: ['hero', 'stats', 'featured', 'features', 'about', 'gal', 'plans', 'tests', 'faq', 'cta']
};
const RATIO = { luxe: '3/4', soft: '1', brutal: '1', cinema: '16/11', glass: '4/5', editorial: '4/5', split: '4/5', grid: '3/4' };

const fontLink = q => `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?${q}&display=swap">`;
const head = ({ title, desc, extra = '', css }) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${escA(title)}</title><meta name="description" content="${escA(desc)}"><meta name="theme-color" content="#0b0b0b"><link rel="icon" href="/assets/brand/mark.svg" type="image/svg+xml"><link rel="icon" href="/assets/brand/favicon.png" type="image/png"><link rel="apple-touch-icon" href="/assets/brand/apple-touch-icon.png"><link rel="preconnect" href="https://images.unsplash.com" crossorigin>${extra}${css}<link rel="stylesheet" href="/assets/fx.css?v=${V.fx}"><script src="/assets/fx.js?v=${V.fx}" defer></script>`;

/* ============ WEBSITE SAMPLES ============ */
const INDEX = [];
balance(INDUSTRIES);
let n = 0;
for (const K of INDUSTRIES) {
  const pool = IMG[K.img] || IMG.future, people = IMG.people;
  K.v.forEach((v, vi) => {
    const [name, arch, palK, fontK, motion, fl, title, kicker, sub] = v;
    const slug = slugify(name) + '-' + K.k, gi = n++;
    const [bg, fg, ac, acf, ac2] = PAL[palK] || PAL.noir, dark = lum(bg) < .5;
    const [fd, fb, fq] = FONT[fontK] || FONT.grotesk, R = ARCH[arch] || ARCH.split;
    const off = Math.floor(vi * pool.length / K.v.length) + K.k.length;
    const items = K.items.map((s, i) => { const [nm, p, c, d] = s.split('|'); return { n: nm, p: +p || 0, c, d, img: pool[(off + 3 + i) % pool.length], t: i === 0 ? 'Bestseller' : i === 2 ? 'New' : i === 5 ? 'Popular' : '' }; });
    const city = CITY[(gi * 7) % CITY.length], dom = slugify(name).replace(/-/g, '') + '.com';
    const L = { ...K.L, catSlug: slugify(K.L.cat), featTitle: 'Our signature ' + K.L.cat.toLowerCase() };
    const SITE = {
      slug, name, short: name.replace(/^the\s+/i, '')[0].toUpperCase(), mark: String(12 + (gi * 37) % 87), arch, motion,
      flags: { cursor: fl.includes('c'), grain: fl.includes('g'), pre: fl.includes('p'), hs: fl.includes('h'), mag: fl.includes('m'), tilt: fl.includes('t'), mq: arch === 'editorial', prog: true, wipe: true },
      mode: K.mode, labels: L, currency: '$', prefix: K.prefix || '#',
      img: { hero: rot(pool, off, 3), about: pool[(off + 3) % pool.length], gal: rot(pool, off + 1, 6) },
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
      glass: K.glass, spec: K.spec, theme: { ac }, order: ORDER[arch] || null, featN: arch === 'cinema' ? 3 : 4, itemRatio: RATIO[arch],
      adminDark: dark, ctaTitle: `Ready to ${K.L.cta.toLowerCase()}?`, ctaKick: name, catIntro: `Browse every ${K.L.item || 'option'} we offer — filter, search and ${K.L.short.toLowerCase()} in seconds.`
    };
    const vars = `--bg:${bg};--fg:${fg};--mu:${mix(fg, bg, .42)};--card:${mix(bg, fg, dark ? .06 : .035)};--line:${mix(bg, fg, dark ? .14 : .13)};--ac:${ac};--acf:${acf};--ac2:${ac2 || ac};--fd:'${fd}';--fb:'${fb}';--r:${R[0]};--rs:${R[1]};--rb:${R[2]};--tt:${R[3]}`;
    const html = head({ title: `${name} — ${K.label} website sample · Telebuck`, desc: `${name}: ${strip(sub)} A fully working ${K.label.toLowerCase()} website + admin panel sample by Telebuck.`, extra: fontLink(fq), css: `<link rel="stylesheet" href="/assets/site/engine.css?v=${V.site}"><style>:root{${vars};color-scheme:${dark ? 'dark' : 'light'}}html,body{background:${bg}}</style>` })
      + `</head><body><noscript><p style="padding:40px;font-family:sans-serif">${escA(name)} needs JavaScript enabled.</p></noscript><script>window.SITE=${json(SITE)}</script>${PAYTAG()}<script src="/assets/site/engine.js?v=${V.site}" defer></script></body></html>`;
    write(`s/${slug}/index.html`, html);
    INDEX.push({ t: 'Website', s: '/s/' + slug + '/', n: name, ind: K.label, k: K.k, g: K.group, a: arch, m: K.mode, c: [bg, fg, ac], im: SITE.img.hero[0], d: strip(sub) });
  });
}

/* ============ BUSINESS APPS ============ */
const acfOf = h => lum(h) > .62 ? '#0b0b0b' : '#ffffff';
for (const A of APPS) {
  const sk = SKINS[A.skin] || SKINS.snow, darkSkin = A.skin === 'midnight' || A.skin === 'graphite';
  const light = darkSkin ? SKINS.snow : sk, dark = darkSkin ? sk : DARK_ALT;
  const fam = APP_FONTS[A.font] || 'Inter';
  const toVars = o => Object.entries(o).map(([k, v]) => `--${k}:${v}`).join(';');
  const acf = acfOf(A.ac);
  const APP = { ...A, theme: { ac: A.ac }, dark: darkSkin || !!A.dark, themes: [{ ...light, acf }, { ...dark, acf }] };
  delete APP.skin;
  const start = APP.dark ? dark : light;
  const fq = `family=${fam.replace(/ /g, '+')}:wght@400;500;600;700;800${fam === 'Inter' ? '' : '&family=Inter:wght@400;500;600'}`;
  const dir = A.kind === 'ERP' ? 'erp' : A.kind === 'CRM' ? 'crm' : A.kind === 'Mobile app' ? 'mobile' : 'tools';
  const html = head({ title: `${A.name} — ${A.kind} sample · Telebuck`, desc: A.tagline, extra: fontLink(fq), css: `<link rel="stylesheet" href="/assets/app/app.css?v=${V.app}"><style>:root{${toVars(start)};--ac:${A.ac};--acf:${acf};--f:'${fam}';--r:${A.layout === 'mobile' ? '8px' : '4px'}}</style>` })
    + `</head><body><script>window.APP=${json(APP)}</script>${PAYTAG()}<script src="/assets/app/app.js?v=${V.app}" defer></script></body></html>`;
  write(`${dir}/${A.slug}/index.html`, html);
  INDEX.push({ t: A.kind, s: `/${dir}/${A.slug}/`, n: A.name, ind: A.industry, k: slugify(A.industry), g: A.kind, a: A.layout, c: [start.bg, start.fg, A.ac, start.sb, start.pn], d: A.tagline, co: A.company, f: A.features.slice(0, 4) });
}

/* ============ MAIN SITE ============ */
const pages = mainPages({ INDEX, INDUSTRIES, IMG, V, head, fontLink, escA, json });
// phones: alternate section tones (light / dark / light ...) after the dark hero or page header
const zebra = html => { let n = 0; return html.replace(/<section class="sec([^"]*)"/g, (m, c) => `<section class="sec${c} ${n++ % 2 ? 'mdk' : 'mlt'}"`); };
for (const [p, html] of Object.entries(pages)) write(p, zebra(html));

const count = INDEX.reduce((a, x) => (a[x.t] = (a[x.t] || 0) + 1, a), {});
let bytes = 0; const walk = d => readdirSync(d).forEach(f => { const p = join(d, f); statSync(p).isDirectory() ? walk(p) : bytes += statSync(p).size; }); walk(OUT);
console.log('Built', INDEX.length, 'samples', count, Object.keys(pages).length, 'main pages,', (bytes / 1e6).toFixed(1) + 'MB');
