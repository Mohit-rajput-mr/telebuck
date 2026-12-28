/* Gives every website its own mix of parts and proves no two are alike. Run after changing brands or kit: node build/assign.mjs */
import { writeFileSync } from 'node:fs';
import { BRANDS } from './data/brands.mjs';
import { INDUSTRIES } from './data/industries.mjs';
const K = {}; for (const f of ['nav', 'hero', 'cat', 'gal', 'sections', 'motion', 'tools', 'admin']) Object.assign(K, await import(`./kit/${f}.mjs`));
/* slot: weight. Bigger = more visible, so clashes cost more. */
const W = { frame: 3, about: 3, feats: 3, tests: 3, stats: 2, faq: 1.5, plans: 1, cta: 2.5, foot: 2.5, head: 2.5, mob: 1.5, phead: 1.5, detail: 1.5, contact: 1, book: 1, team: 1, filt: 1, motion: 2, te: 2, wipe: 1.5, btn: 2.5, cursor: 1, pre: 1.5, signin: 3, admin: 3, dash: 2 };
const FIX = ['nav', 'hero', 'cat', 'gal'], SL = Object.keys(W);
const PINH = ['hScrub', 'hTypeMask', 'hIris'], PIN = ['gFilm', 'gSticky'];
const NO = { /* parts that do not suit a mood */
  c: 'shutter spring drop swing skew step spin glitch drip tiles uSpark uCross gTerm eTerm eBold tOrb xTape b2 b11 fHuge vCount rTick rTilt eTile gClock1 gKeys', l: 'spring drop swing step pop spin glitch drip blob tiles uSpark gTerm eTerm gBadge b2 b7 tOrb xTape rWave rTick eTile eBold gKeys tChat qChat fNotes',
  b: 'fade blur eBook gLetter b12 rPaper tQuote uLight', p: 'fade glitch eTerm gTerm gClock1 rPlan rPaper b11 b9 uCross eTile gSheet', t: 'swing drip page eBook gLetter gTicket gDoor rPaper tPola gMosaic1', i: 'blur circle drip blob uSpark gLetter gOrbit eBook eDock rWave tPola', n: 'glitch eTerm gTerm uSpark'
};
const B = INDUSTRIES.flatMap((k, i) => k.v.map(v => ({ ...BRANDS[v[0]], ind: i, k }))), n = B.length;
let seed = 11; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const opts = B.map(b => Object.fromEntries(SL.map(s => { const no = new Set((NO[b.mood] || '').split(' '));
  let o = Object.keys(K[s]).filter(x => !no.has(x));
  if (s === 'frame') { const h = PINH.includes(b.hero), g = PIN.includes(b.gal); o = o.filter(x => !((h && /rDeck|rTabs|rWin|rTurn|rZoom|rTilt|rPaper/.test(x)) || (g && /rDeck|rTabs|rZoom|rTurn|rIris|rPaper/.test(x)) || (b.cat === 'cStack' && /rDeck|rTabs|rZoom|rTurn/.test(x)) || (['nSide', 'nRail', 'nSpines'].includes(b.nav) && /rWin|rPaper|rTravel/.test(x)))); }
  if (s === 'about') o = o.filter(x => !(x === 'aWords' && (PINH.includes(b.hero) || PIN.includes(b.gal)))); return [s, o]; })));
const A = B.map((b, i) => ({ nav: b.nav, hero: b.hero, cat: b.cat, gal: b.gal, tool: b.tool, ...Object.fromEntries(SL.map(s => [s, opts[i][s][Math.floor(rnd() * opts[i][s].length)]])) }));
const FW = { nav: 4, hero: 5, cat: 4, gal: 4, tool: 2 };
const bad = (a, b) => (a.frame === 'rDeck' || a.frame === 'rTabs' || a.frame === 'rTurn' || a.frame === 'rZoom') && (a.about === 'aWords' || a.feats === 'fSticky') ? 30 : 0;
const score = (v, c, same) => v * v / 18 + (same ? v * 12 : 0) + (c > 4 ? (c - 4) * 14 : 0);
for (let r = 0; r < 34; r++) for (let i = 0; i < n; i++) {
  const v = new Float64Array(n), c = new Int8Array(n), a = A[i];
  for (let j = 0; j < n; j++) if (j !== i) { for (const s in FW) if (a[s] === A[j][s]) { v[j] += FW[s]; c[j]++; } for (const s of SL) if (a[s] === A[j][s]) { v[j] += W[s]; c[j]++; } }
  for (const s of SL) {
    for (let j = 0; j < n; j++) if (j !== i && a[s] === A[j][s]) { v[j] -= W[s]; c[j]--; }
    const add = {}; for (const o of opts[i][s]) { a[s] = o; add[o] = bad(a) + rnd() * Math.max(0, 6 - r * .3); }
    for (let j = 0; j < n; j++) if (j !== i && A[j][s] in add) add[A[j][s]] += score(v[j] + W[s], c[j] + 1, B[i].ind === B[j].ind) - score(v[j], c[j], B[i].ind === B[j].ind);
    a[s] = Object.keys(add).reduce((x, y) => add[y] < add[x] ? y : x);
    for (let j = 0; j < n; j++) if (j !== i && a[s] === A[j][s]) { v[j] += W[s]; c[j]++; }
  }
}
/* running order of the home page: also different everywhere */
const used = new Set(), first = {};
B.forEach((b, i) => { const a = A[i], big = a.hero === 'hTool'; for (let t = 0; t < 900; t++) {
  const L = ['cat', 'about', 'gal', ...(big ? [] : ['tool'])], ex = ['feats', 'stats', 'tests', 'faq', 'team', ...(b.k.plans ? ['plans'] : [])].sort(() => rnd() - .5).slice(0, b.k.plans ? 5 : 3 + (rnd() < .5)); if (!ex.includes('tests') && rnd() < .7) ex[0] = 'tests';
  const o = [...L, ...ex].sort(() => rnd() - .5); const at = k => o.indexOf(k); if (at('cat') > 3 || at('faq') === 0 || at('team') === 0 || (at('faq') >= 0 && at('faq') < o.length - 3) || Math.abs(at('gal') - at('cat')) < 2 || (at('stats') >= 0 && Math.abs(at('stats') - at('feats')) < 2 && at('feats') >= 0)) continue;
  const key = o.join(), f = b.ind + o[0]; if (used.has(key) || used.has(o.slice(0, 4).join()) || (first[f] && t < 600)) continue; used.add(key); used.add(o.slice(0, 4).join()); first[f] = 1; a.order = ['hero', ...o, 'cta']; break; } if (!a.order) console.log('no order', b.name); });
let mx = 0, sum = 0, top = 0, hist = {}; const V = ['nav', 'hero', 'cat', 'gal', 'tool', 'frame', 'about', 'feats', 'stats', 'tests', 'cta', 'foot', 'head']; let vmx = 0, same = 0;
for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const c = [...SL, ...Object.keys(FW)].filter(s => A[i][s] === A[j][s]).length, v = V.filter(s => A[i][s] === A[j][s]).length; hist[c] = (hist[c] || 0) + 1; mx = Math.max(mx, c); vmx = Math.max(vmx, v); sum += c; if (B[i].ind === B[j].ind) { top = Math.max(top, c); if (v) { same++; } } }
console.log(`${n} sites, ${SL.length + 5} parts each. Most parts any two share: ${mx} (visible on the home page: ${vmx}), average ${(sum / (n * (n - 1) / 2)).toFixed(2)}. In the same industry: at most ${top}, ${same} pairs share a visible part.`, hist);
for (const s of SL) { const c = {}; A.forEach(a => c[a[s]] = (c[a[s]] || 0) + 1); console.log(s, Object.keys(K[s]).map(k => k + ':' + (c[k] || 0)).join(' ')); }
writeFileSync(new URL('./data/assign.json', import.meta.url), '{\n' + B.map((b, i) => JSON.stringify(b.name) + ':' + JSON.stringify(A[i])).join(',\n') + '\n}\n');
