/* one block per brand in brands/*.txt:
   @Name|bg fg accent accent2|font|radius|mood|nav hero cat gal|3D model, mode, second mode
   A about title|text   F four features   Q quotes   S stats   H tool|gallery|features|closing headline   T tool id + settings */
import { readFileSync } from 'node:fs';
const AL = { travel: 'mirror', exploded: 'explode', scan: 'xray', peel: 'slice', gStick: 'gSticky', gGrid: 'gIndex', gGridx: 'gIndex', crown: 'ring' };
const al = x => AL[x] || x, pair = (s, d) => s.split('|').map(x => { const i = x.indexOf(d); return [x.slice(0, i).trim(), x.slice(i + d.length).trim()]; });
export const BRANDS = {};
for (const n of [1, 2, 3, 4]) for (const b of readFileSync(new URL(`./brands/${n}.txt`, import.meta.url), 'utf8').split(/^@/m).slice(1)) {
  const L = b.trim().split('\n'), h = L[0].split('|'), [bg, fg, ac, ac2] = h[1].split(' '), [nav, hero, cat, gal] = h[5].split(' ').map(al), [model, mode, alt] = h[6].split(' ').map(al);
  const g = k => L.find(l => l.startsWith(k + ' ')).slice(2), t = g('T'), H = g('H').split('|');
  BRANDS[h[0]] = { name: h[0], bg, fg, ac, ac2, font: h[2], r: +h[3], mood: h[4], nav, hero, cat, gal, m3: { model, mode, alt }, about: g('A').split('|'), feats: pair(g('F'), ':'), quotes: g('Q').split('|'), stats: pair(g('S'), '='), hx: { tool: H[0], gal: H[1], feats: H[2], cta: H[3] }, tool: t.split(' ')[0], tl: new Function('const d0=0;return ' + t.slice(t.indexOf(' ') + 1))() };
}
