/* Turns a brand + its assigned parts into: css variables, kit.js, kit.css and the words that fill it. */
import { readFileSync } from 'node:fs';
import { BRANDS } from './data/brands.mjs';
import { FONTS } from './data/fonts.mjs';
import { mix, lum } from './data/themes.mjs';
const K = {}; for (const f of ['nav', 'hero', 'cat', 'gal', 'sections', 'motion', 'tools', 'admin']) Object.assign(K, await import(`./kit/${f}.mjs`));
const ASSIGN = JSON.parse(readFileSync(new URL('./data/assign.json', import.meta.url), 'utf8'));
const lin = c => { c /= 255; return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; };
const rl = h => { const [r, g, b] = h.slice(1).match(/../g).map(x => lin(parseInt(x, 16))); return .2126 * r + .7152 * g + .0722 * b; };
export const contrast = (a, b) => { const [x, y] = [rl(a), rl(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const ink = (c, bg, fg) => contrast('#ffffff', c) >= 3.7 ? '#ffffff' : [lum(bg) < lum(fg) ? bg : fg, '#111111'].sort((a, b) => contrast(b, c) - contrast(a, c))[0];
const P = {
  stats: ['In numbers', 'Counted, not guessed', 'The short version', 'What that adds up to', 'Some honest figures', 'For the record', 'By the numbers', 'So far', 'The maths', 'Measured', 'A few facts'],
  tests: ['What people say', 'Overheard', 'In their words', 'Letters we kept', 'They said it, not us', 'From the people who came', 'Kind words', 'Unedited', 'Ask them', 'Said about us', 'Straight from them', 'After the visit', 'Word of mouth'],
  faq: ['Questions, answered', 'Before you ask', 'Good to know', 'You might be wondering', 'The usual questions', 'Things people ask', 'Asked every week', 'Small print, large type', 'In case you wondered'],
  plans: ['Choose how you join', 'Pick a plan', 'What it costs', 'Plain prices', 'Three ways in', 'Prices, all of them'],
  team: ['The people', 'Who you will meet', 'Faces behind the door', 'Meet everyone', 'Who does the work', 'The names to know', 'Our people', 'Say hello to'],
  cat: [c => `Pick your ${c}`, c => `This season's ${c}`, c => `${c[0].toUpperCase() + c.slice(1)} worth knowing`, c => `A few ${c} to start with`, c => `The ${c}`, c => `Our ${c}, briefly`, c => `Start with these`, c => `Most asked for`, c => `What we do best`, c => `Have a look around`, c => `Take your pick`, c => `First, the ${c}`],
  kick: ['Featured', 'On now', 'Selected', 'Start here', 'Popular', 'This week', 'Hand picked', 'The list'],
  ann: {
    shop: ['Free delivery on orders over $75', 'Order before 2pm and it leaves today', 'New in this week, have a look', 'Thirty days to change your mind', 'Pick up in store in one hour'],
    menu: ['Tables for the weekend are filling up', 'Now taking bookings online', 'Kitchen open late on Fridays'], rooms: ['Book direct for the best rate', 'Free cancellation until 48 hours before', 'Stay three nights, pay for two midweek'],
    classes: ['First visit is on us', 'New timetable starts Monday', 'Bring a friend free this week'], quote: ['Quotes back within one working day', 'Send drawings, get a price', 'Site visits available this week'],
    listings: ['Three new arrivals this week', 'Viewings seven days a week', 'Free valuation in 24 hours'], tours: ['Next departures now open', 'Small groups, a few places left', 'Pay a deposit, change your dates free'],
    courses: ['Applications open for the next intake', 'Open day this Saturday', 'Free taster lesson this week'], donate: ['Every gift is doubled this month', 'See where last month went', 'Read our open accounts'], services: ['Same week appointments available', 'Book online in under a minute', 'Now open on Saturdays']
  }
};
const at = (a, i) => a[((i % a.length) + a.length) % a.length];
/* the 3D object each site is built around, in words, for the Work page */
const M3N = { ibeams: 'I-beams', evcar: 'electric car', icecream: 'ice cream', barberpole: 'barber pole', dna: 'DNA', mic: 'microphone', drop: 'water drop', solar: 'solar panel', turbine: 'wind turbine', hive: 'honeycomb', brake: 'brake disc', coil: 'steel coil', spray: 'spray bottle', tower: 'skyscraper', apothecary: 'apothecary bottle', wine: 'wine bottle' };
export const siteTag = name => { const m = BRANDS[name].m3?.model; return m ? '3D ' + (M3N[m] || m) : 'Website'; };
export function site(name, gi, vi, K0, S) {
  const b = BRANDS[name], A = ASSIGN[name], f = FONTS[b.font], dark = lum(b.bg) < .5, { bg, fg, ac, ac2 } = b;
  const acf = ink(ac, bg, fg), aci = contrast(ac, fg) >= 2.6 ? ac : contrast(ac2, fg) >= 2.6 ? ac2 : bg, r = b.r, rb = r >= 16 ? '99px' : Math.round(r * .8) + 'px';
  const up = ['anton', 'bebas', 'teko', 'saira', 'leaguegothic', 'sixcaps', 'sixcaps2', 'rubikmono', 'bigsh', 'blackops', 'oswald', 'monument'].includes(b.font);
  const mu = [.4, .34, .28, .22, .16].map(t => mix(fg, bg, t)).find(c => contrast(c, bg) >= 4.6) || fg;
  // accent as text: keep the hue, move it toward the readable end until it can be read
  const rd = (c, on, to, m = 3.1) => { for (let t = 0; t <= 1; t += .08) { const x = t ? mix(c, to, t) : c; if (contrast(x, on) >= m) return x; } return to; };
  const vars = `--act:${rd(ac, bg, fg)};--acti:${rd(aci, fg, bg)};--acl:${rd(ac, '#ffffff', '#111111')};--acd:${rd(ac, '#111111', '#ffffff')};--ac2f:${ink(ac2, bg, fg)};--bg:${bg};--fg:${fg};--bg0:${bg};--fg0:${fg};--mu:${mu};--card:${mix(bg, fg, dark ? .08 : .05)};--line:${mix(bg, fg, .17)};--ac:${ac};--acf:${acf};--ac2:${ac2};--aci:${aci};--acfi:${ink(aci, bg, fg)};--fd:'${f.fam}';--fb:'${f.body}';--hw:${f.w};--hl:${f.ls};--r:${r}px;--rs:${Math.round(r * .6)}px;--rb:${rb};--tt:${up ? 'uppercase' : 'none'}`;
  const c = K0.L.cat.toLowerCase();
  Object.assign(S, {
    v3: '', m3: b.m3, tl: b.tl, features: b.feats, stats: b.stats, theme: { ac }, adminDark: dark,
    announce: at(P.ann[K0.mode] || P.ann.services, gi + vi * 2),
    about: { ...S.about, title: b.about[0], text: b.about[1], text2: '' },
    tests: S.tests.map((t, i) => i < 2 ? [b.quotes[i], ...t.slice(1)] : t),
    hx: { ...b.hx, about: b.about[0], stats: at(P.stats, gi * 3), tests: at(P.tests, gi * 5 + 1), faq: at(P.faq, gi * 2), plans: at(P.plans, gi), team: at(P.team, gi * 3 + vi) },
    ctaTitle: b.hx.cta, flags: { grain: ['c', 'l', 'i'].includes(b.mood) && gi % 3 === 0 }
  });
  S.labels = { ...S.labels, featKick: at(P.kick, gi * 3 + vi), featTitle: at(P.cat, gi * 5 + vi)(c) };
  const js = o => typeof o === 'function' ? o.toString() : o && typeof o === 'object' && !Array.isArray(o) ? '{' + Object.entries(o).filter(([k, v]) => k !== 'c' && v != null).map(([k, v]) => JSON.stringify(k) + ':' + js(v)).join(',') + '}' : JSON.stringify(o);
  const part = ['nav', 'mob', 'frame', 'hero', 'cat', 'gal', 'tool', 'about', 'feats', 'stats', 'tests', 'faq', 'cta', 'foot', 'phead', 'detail', 'contact', 'book', 'team', 'signin', 'admin', 'dash', ...(S.plans ? ['plans'] : [])];
  const nojs = x => x && { ...x }, out = {}, css = [];
  for (const s of part) { const e = K[s][A[s]]; if (!e) throw new Error(name + ' ' + s + ' ' + A[s]); out[s] = { id: A[s], ...nojs(e) }; css.push(e.c); }
  for (const s of ['cursor', 'pre']) { const e = K[s][A[s]]; if (s === 'cursor' ? e.j : e.h) { out[s] = { id: A[s], ...e }; css.push(e.c); } }
  if (b.font === 'sixcaps') css.push('.navd .logo,.navm .logo{font-size:46px;line-height:.9}');
  const hd = K.head[A.head]; if (contrast(ac, '#101010') < 2) css.push('.adm.dk,.adm.eTerm{--ac:var(--acd);--acf:#0a0a0a}'); if (contrast(ac, '#ffffff') < 1.5) css.push('.adm:not(.dk):not(.eTerm){--ac:var(--acl);--acf:#fff}'); css.push(hd.c, K.motion[A.motion], K.te[A.te], K.wipe[A.wipe], K.btn[A.btn], K.filt[A.filt]);
  const ann = at(['', 'run', 'off', '', 'off'], gi);
  const kit = 'window.KIT={' + Object.entries(out).map(([k, v]) => k + ':' + js(v)).join(',\n') + `,\nhead:${hd.f},motion:"${A.motion}",te:"${A.te}",wipe:"${A.wipe}",filt:"${A.filt}",ann:"${ann}",order:${JSON.stringify(A.order)}};`;
  return { vars, bg, fg, ac, dark, fq: f.q, kit, css: css.filter(Boolean).join('\n'), A };
}
