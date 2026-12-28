// Turns one app + its workspace into ws.css, ws.js, theme variables and fonts.
import { mix, lum } from '../data/themes.mjs';
import ERP1 from './erp1.mjs';
import ERP2 from './erp2.mjs';
import CRM from './crm.mjs';
import TOOLS from './tools.mjs';
import MOBILE from './mobile.mjs';
import { BASE, PART, LOOK, ENTER } from './core.mjs';

const WS = { ...ERP1, ...ERP2, ...CRM, ...TOOLS, ...MOBILE };
const min = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n\s*/g, '');
// functions are shipped as source, so an app only downloads its own workspace
const fn = f => { const t = String(f); return /^(function|\(|[\w$]+\s*=>)/.test(t) ? t : 'function ' + t; };
const src = v => typeof v === 'function' ? fn(v) : v && typeof v === 'object' ? `{${Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}:${src(x)}`).join(',')}}` : JSON.stringify(v);
const ONE = /^(DM Serif Display|Anton|Dela Gothic One|Michroma|Share Tech Mono|Young Serif)$/;
const WT = { 'Titillium Web': '400;600;700', 'IBM Plex Sans': '400;500;600;700', 'Libre Caslon Text': '400;700', Quicksand: '400;500;600;700', 'Cormorant Garamond': '400;500;600;700', 'Instrument Sans': '400;500;600;700', 'Red Hat Text': '400;500;600;700', 'Archivo Narrow': '400;500;600;700' };

export function appPage(A, { V3, md5, acfOf }) {
  const w = WS[A.slug]; if (!w) throw new Error('No workspace for ' + A.slug);
  const [bg, pn, fg, mu, line, ac, ac2] = w.pal, dk = !!w.dark, M = (a, b, t) => mix(a.slice(0, 7), b.slice(0, 7), t);
  // the opposite theme keeps the hue of the first one
  const own = { bg, pn, fg, mu, line, ac, ac2 }, alt = dk
    ? { bg: M(bg, '#ffffff', .93), pn: '#ffffff', fg: bg, mu: M(bg, '#ffffff', .42), line: M(bg, '#ffffff', .84), ac: lum(ac) > .4 ? M(ac, '#000000', .45) : ac, ac2: lum(ac2) > .4 ? M(ac2, '#000000', .35) : ac2 }
    : { bg: M(fg, '#000000', .62), pn: M(fg, '#000000', .38), fg: M(bg, '#ffffff', .5), mu: M(bg, fg, .42), line: M(fg, '#ffffff', .1), ac: lum(ac) < .25 ? M(ac, '#ffffff', .42) : ac, ac2: lum(ac2) < .25 ? M(ac2, '#ffffff', .4) : ac2 };
  const full = t => ({ ...t, acf: acfOf(t.ac), sb: t.pn, sbf: t.fg, sba: t.ac, sbaf: acfOf(t.ac), kh: t.pn, khf: t.fg });
  const light = full(dk ? alt : own), dark = full(dk ? own : alt), start = dk ? dark : light;
  const APP = { ...A, theme: { ac }, dark: dk, themes: [light, dark], v3: V3 };
  delete APP.skin; delete APP.font;
  const cls = w.cls.split(' ').filter(c => PART[c] !== undefined), look = LOOK[A.slug] || [1, 1];
  const css = min(BASE + cls.map(c => PART[c]).join('\n') + ENTER[(look[2] || 1) - 1] + w.css);
  const parts = { cls: w.cls, ch: look[0], dn: look[1], shell: w.shell, home: w.home, bind: w.bind, each: w.each, signin: w.signin, bindIn: w.bindIn, views: w.views, binds: w.binds };
  const js = `window.WS=${src(Object.fromEntries(Object.entries(parts).filter(([, v]) => v !== undefined)))};`;
  const fq = [...new Set([w.f, w.fd])].map(f => `family=${f.replace(/ /g, '+')}${ONE.test(f) ? '' : `:wght@${WT[f] || '400;500;600;700;800'}`}`).join('&');
  const dir = { ERP: 'erp', CRM: 'crm', 'Mobile app': 'mobile' }[A.kind] || 'tools';
  return { dir, at: `/${dir}/${A.slug}`, css, js, fq, APP, c: [start.bg, start.fg, ac, start.sb, start.pn],
    root: `:root{${Object.entries(start).map(([k, v]) => `--${k}:${v}`).join(';')};--f:'${w.f}';--fd:'${w.fd}';--r:${w.r}px}` };
}
