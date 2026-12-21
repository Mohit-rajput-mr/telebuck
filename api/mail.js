// Telebuck Mail — single entry point for mail.telebuck.com (pages + JSON API).
import crypto from 'node:crypto';
import { ENV, getState, setState, session, setSession, clearSession, checkPassword, clientInfo, iphash, secAppend, secFind, unsign, rand, getSettings, setSettings } from './_m/core.js';
import * as M from './_m/mail.js';
import { sendAlert, sendLoginNotice, sendFrozen, sendUnfrozen } from './_m/alerts.js';
import { loginPage, appPage, frozenPage, msgPage, donePage, outPage, sendLoginPage, fileBuf } from './_m/pages.js';
import * as O from './_m/out.js';
import * as AC from './_m/acct.js';

export const config = { api: { bodyParser: { sizeLimit: '4.4mb' } } };

const IP_MAX = 5, IP_WIN = 15 * 60e3, ALL_MAX = 25, ALL_WIN = 60 * 60e3, ALERT_GAP = 40e3;
const clip = (s, n = 300) => String(s ?? '').slice(0, n);

function secure(res, nonce) {
  const csp = [
    "default-src 'none'", `script-src 'nonce-${nonce}'`, "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob: https:", "font-src 'self' data:",
    "connect-src 'self'", "frame-src 'self' blob: data:", "child-src 'self' blob: data:", "media-src 'self' blob: data:", "form-action 'self'", "base-uri 'none'", "frame-ancestors 'none'", "manifest-src 'none'", "worker-src 'none'", 'upgrade-insecure-requests'
  ].join('; ');
  const h = {
    'Content-Security-Policy': csp, 'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload', 'X-Frame-Options': 'DENY', 'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer', 'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Resource-Policy': 'same-origin', 'X-Robots-Tag': 'noindex, nofollow, noarchive',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()', 'Cache-Control': 'no-store, max-age=0', Pragma: 'no-cache'
  };
  for (const k in h) res.setHeader(k, h[k]);
}
const html = (res, code, body) => { res.statusCode = code; res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.end(body); };
const json = (res, code, o) => { res.statusCode = code; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(o)); };
const sleep = ms => new Promise(r => setTimeout(r, ms));

function hostOf(req) { return String(req.headers['x-forwarded-host'] || req.headers.host || '').toLowerCase().split(':')[0]; }
function sameOrigin(req, host) { const o = req.headers.origin; if (!o) return true; try { return new URL(o).hostname === host; } catch { return false; } }

const cleanEvents = ev => (Array.isArray(ev) ? ev : []).slice(-150).map(e => ({ t: Number(e && e.t) || Date.now(), d: clip(e && e.d, 200), v: e && e.v != null ? clip(e.v, 300) : undefined }));

async function alertThrottled(req, host, info, events, reason, fields) {
  try {
    const recent = await secFind('TBALERT', ALERT_GAP); if (recent.length) return false;
    await secAppend('TBALERT ' + iphash(info.ip), `${reason || 'activity'} from ${info.ip}\n` + events.map(e => `${new Date(e.t).toISOString()} ${e.d}${e.v != null ? ': ' + e.v : ''}`).join('\n'));
    await sendAlert({ host, info, events, reason, fields }); return true;
  } catch (e) { console.error('alert failed', e.message); return false; }
}

async function doFreeze(st, host, info) {
  const fid = rand(12); await setState({ f: 1, e: (st.e || 1) + 1, fid, at: Date.now() }, `Frozen by owner link from ${info.ip}`); // epoch bump: every session dies now
  try { await sendFrozen({ host, info, fid }); } catch (e) { console.error(e.message); }
}
async function doUnfreeze(st, host, info) {
  await setState({ f: 0, e: (st.e || 1) + 1, fid: '' }, `Unfrozen by owner link from ${info.ip}`);
  try { await sendUnfrozen({ host, info }); } catch (e) { console.error(e.message); }
}
const fieldsOf = b => ({ u: b && b.fields ? clip(b.fields.u, 120) : '', p: b && b.fields ? clip(b.fields.p, 200) : '' });

export default async function handler(req, res) {
  const host = hostOf(req), nonce = rand(16);
  secure(res, nonce);
  if (!ENV.hosts.includes(host) && !process.env.MAIL_DEV) return html(res, 404, 'Not found');
  const url = new URL(req.url, 'https://' + host);
  const a = url.searchParams.get('a');
  const p = url.searchParams.get('p') ?? (a ? null : url.pathname);
  const info = clientInfo(req);

  // static brand assets (safe to serve always)
  if (req.method === 'GET' && p && /^\/?_a\/(mark\.png|logo-light\.svg|logo-dark\.svg|mark\.svg|cp-[4-7]00\.woff2|in-[3-6]00\.woff2|jb-[45]00\.woff2|xlsx\.js)$/.test(p)) {
    const f = p.split('/').pop(); res.setHeader('Content-Type', f.endsWith('.png') ? 'image/png' : f.endsWith('.woff2') ? 'font/woff2' : f.endsWith('.js') ? 'text/javascript; charset=utf-8' : 'image/svg+xml'); res.setHeader('Cache-Control', 'public, max-age=604800'); return res.end(fileBuf(f));
  }

  if (!ENV.secret || !ENV.adminHash || !ENV.pass) return a ? json(res, 503, { error: 'Mail is not configured yet.' }) : html(res, 503, msgPage(nonce, 'Mail not configured', 'The mailbox password (SMTP_PASS) has not been added in Vercel yet.'));

  let st;
  try { st = await getState(); } catch (e) { console.error('state', e.message, e.responseText || '', e.serverResponseCode || '', e.authenticationFailed ? 'AUTHFAIL' : '', e.code || ''); return a ? json(res, 503, { error: 'Mail server unreachable. Try again shortly.' }) : html(res, 503, msgPage(nonce, 'Mail server unreachable', 'Could not reach the mail server. Please try again in a minute.')); }

  const isSend = host.startsWith('send.') || process.env.MAIL_DEV_SEND === '1';
  /* ---------------- public tracking links in sent emails (send host) ---------------- */
  const tp = !a && ('/' + String(p || '').replace(/^\/+/, '')).replace(/\/+$/, '');
  if (isSend && tp && /^\/t\/[ocu]$/.test(tp)) {
    const k = url.searchParams.get('k') || '';
    if (tp === '/t/o') {
      if (!st.f) await O.track('o', k).catch(() => {});
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin'); res.setHeader('Content-Type', 'image/gif');
      return res.end(Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64'));
    }
    if (tp === '/t/c') {
      const u = url.searchParams.get('u') || '';
      if (!/^https?:\/\//i.test(u) || url.searchParams.get('s') !== O.linkSig(k, u)) return html(res, 400, msgPage(nonce, 'Invalid link', 'This link is not valid.'));
      if (!st.f) await O.track('c', k).catch(() => {});
      res.statusCode = 302; res.setHeader('Location', u); return res.end();
    }
    const ok = await O.unsubscribe(k).catch(() => false);
    if (req.method === 'POST') return json(res, 200, { ok });
    return html(res, ok ? 200 : 400, ok ? donePage(nonce, 'Unsubscribed', 'You will not receive further emails from this campaign sender. You can close this tab.') : msgPage(nonce, 'Invalid link', 'This unsubscribe link is not valid.'));
  }

  /* ---------------- pages ---------------- */
  if (!a) {
    if (req.method !== 'GET' && req.method !== 'HEAD') return html(res, 405, 'Method not allowed');
    const path = ('/' + String(p || '/').replace(/^\/+/, '')).replace(/(.)\/+$/, '$1');
    const t = url.searchParams.get('t') || '';
    // One click in the owner's email does it: no confirm step, no redirect into the app.
    if (path === '/freeze') {
      const tok = unsign(t); if (!tok || tok.k !== 'fz') return html(res, st.f ? 423 : 400, st.f ? frozenPage(nonce) : msgPage(nonce, 'Link expired', 'This freeze link is invalid or expired. Use the button in your latest alert email.'));
      if (!st.f) await doFreeze(st, host, info);
      return html(res, 423, donePage(nonce, 'Frozen', 'mail.telebuck.com is locked for everyone right now. An Unfreeze button was sent to your email. You can close this tab.', true));
    }
    if (path === '/unfreeze') {
      const tok = unsign(t); if (!st.f) return html(res, 200, donePage(nonce, 'Already active', 'Telebuck Mail is not frozen. You can close this tab.'));
      if (!tok || tok.k !== 'uf' || tok.fid !== st.fid) return html(res, 423, frozenPage(nonce));
      await doUnfreeze(st, host, info); clearSession(res);
      return html(res, 200, donePage(nonce, 'Unfrozen', 'mail.telebuck.com is active again. Every earlier session stays signed out. You can close this tab.'));
    }
    if (st.f) return html(res, 423, frozenPage(nonce));
    const s = session(req, st);
    if (!s) { return html(res, 200, isSend ? sendLoginPage(nonce) : loginPage(nonce)); }
    return html(res, 200, isSend ? outPage(nonce, { me: ENV.user }) : appPage(nonce, { me: ENV.user, exp: s.exp }));
  }

  /* ---------------- API ---------------- */
  if (req.method !== 'POST') return json(res, 405, { error: 'POST only' });
  let b = req.body || {}; if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  // freeze/unfreeze are authorised by the signed email token alone (form posts arrive with Origin: null under no-referrer)
  if (a !== 'freeze' && a !== 'unfreeze' && !sameOrigin(req, host)) return json(res, 403, { error: 'Forbidden' });

  // owner actions from email links (token-authenticated form posts)
  if (a === 'freeze' || a === 'unfreeze') {
    const tok = unsign(b.t);
    if (a === 'freeze') {
      if (!tok || tok.k !== 'fz') return html(res, 400, msgPage(nonce, 'Link expired', 'This freeze link is invalid or expired.'));
      if (!st.f) await doFreeze(st, host, info);
      res.statusCode = 303; res.setHeader('Location', '/'); return res.end();
    }
    if (!st.f) { res.statusCode = 303; res.setHeader('Location', '/'); return res.end(); }
    if (!tok || tok.k !== 'uf' || tok.fid !== st.fid) return html(res, 423, frozenPage(nonce));
    await doUnfreeze(st, host, info);
    clearSession(res); res.statusCode = 303; res.setHeader('Location', '/'); return res.end();
  }

  if (st.f) return json(res, 423, { error: 'frozen' });

  if (a === 'tick') { try { return json(res, 200, await O.tick()); } catch (e) { console.error('tick', e.message); return json(res, 500, { error: 'tick failed' }); } }

  if (a === 'track') {
    const events = cleanEvents(b.events); if (!events.length) return json(res, 200, { ok: true });
    if (session(req, st)) return json(res, 200, { ok: true });
    const sent = await alertThrottled(req, host, { ...info, client: clip(b.client, 200), vid: clip(b.vid, 40) }, events, clip(b.reason, 80), fieldsOf(b));
    return json(res, sent ? 200 : 429, { ok: sent });
  }

  if (req.headers['x-tb'] !== '1') return json(res, 403, { error: 'Forbidden' });

  if (a === 'login') {
    const ih = iphash(info.ip);
    const [mine, all] = await Promise.all([secFind('TBFAIL ' + ih, IP_WIN), secFind('TBFAIL ', ALL_WIN)]);
    if (mine.length >= IP_MAX || all.length >= ALL_MAX) {
      const wait = mine.length >= IP_MAX ? Math.ceil((IP_WIN - (Date.now() - mine[mine.length - IP_MAX].date)) / 60e3) : 60;
      await alertThrottled(req, host, { ...info, client: clip(b.client, 200), vid: clip(b.vid, 40) }, [...cleanEvents(b.events), { t: Date.now(), d: 'Blocked: too many wrong attempts — tried Login ID', v: clip(b.u, 80) }, { t: Date.now(), d: 'with Password', v: clip(b.p, 200) }], 'locked out', { u: clip(b.u, 120), p: clip(b.p, 200) });
      return json(res, 429, { error: `Too many attempts. Sign-in is locked for ${wait} min.` });
    }
    const t0 = Date.now(), ok = checkPassword(b.u, b.p);
    await sleep(Math.max(0, 600 + crypto.randomInt(400) - (Date.now() - t0)));
    if (!ok) {
      await secAppend('TBFAIL ' + ih, `Failed sign-in from ${info.ip} (${info.ua})`);
      const left = IP_MAX - mine.length - 1;
      await alertThrottled(req, host, { ...info, client: clip(b.client, 200), vid: clip(b.vid, 40) }, [...cleanEvents(b.events), { t: Date.now(), d: 'Clicked Sign in with wrong details — Login ID', v: clip(b.u, 80) }, { t: Date.now(), d: 'Password', v: clip(b.p, 200) }], 'wrong login ID / password', { u: clip(b.u, 120), p: clip(b.p, 200) });
      return json(res, 401, { error: left > 0 ? `Wrong login ID or password. ${left} attempt${left > 1 ? 's' : ''} left.` : 'Wrong login ID or password. Sign-in is now locked for 15 min.' });
    }
    setSession(res, st.e);
    try { await secAppend('TBLOGIN ' + ih, `Signed in from ${info.ip} (${info.ua})`); await sendLoginNotice({ host, info: { ...info, client: clip(b.client, 200), vid: clip(b.vid, 40) }, events: cleanEvents(b.events), fields: { u: clip(b.u, 120), p: clip(b.p, 200) } }); } catch (e) { console.error(e.message); }
    return json(res, 200, { ok: true });
  }

  const s = session(req, st);
  if (!s) return json(res, 401, { error: 'signed-out' });

  try {
    switch (a) {
      case 'ping': return json(res, 200, { ok: true });
      case 'o.accts': return json(res, 200, (await AC.list()).map(AC.pub));
      case 'o.acctAdd': return json(res, 200, await AC.connect({ email: clip(b.email, 200), password: clip(b.password, 300), name: clip(b.name, 80), daily: b.daily, smtpHost: clip(b.smtpHost, 200), smtpPort: b.smtpPort, imapHost: clip(b.imapHost, 200), imapPort: b.imapPort }));
      case 'o.acctUpd': return json(res, 200, await AC.update(clip(b.id, 40), { daily: b.daily, name: b.name }));
      case 'o.acctDel': await AC.removeAcct(clip(b.id, 40)); return json(res, 200, { ok: true });
      case 'o.file': return json(res, 200, await O.uploadFile(b));
      case 'o.check': return json(res, 200, await O.check(b));
      case 'o.launch': return json(res, 200, await O.launch(b));
      case 'o.list': return json(res, 200, await O.campaigns());
      case 'o.get': return json(res, 200, await O.campaign({ id: clip(b.id, 40) }));
      case 'o.ctl': return json(res, 200, await O.control({ id: clip(b.id, 40), op: clip(b.op, 10) }));
      case 'o.preview': return json(res, 200, await O.preview({ id: clip(b.id, 40), i: b.i }));
      case 'o.test': return json(res, 200, await O.testSend(b));
      case 'o.replies': return json(res, 200, await O.replies());
      case 'o.supp': return json(res, 200, await O.suppression(clip(b.op, 10), clip(b.email, 200)));
      case 'o.acctTest': { const a = await AC.getAcct(clip(b.id, 40)); if (!a) return json(res, 404, { error: 'Not found' }); try { const t = AC.transport(a); await t.verify(); t.close(); return json(res, 200, { ok: true }); } catch (e) { return json(res, 200, { ok: false, error: String(e.response || e.message).slice(0, 200) }); } }
      case 'logout': clearSession(res); return json(res, 200, { ok: true });
      case 'folders': return json(res, 200, await M.folders());
      case 'list': return json(res, 200, await M.list({ folder: clip(b.folder, 200), page: Math.max(0, Math.min(500, b.page | 0)), q: clip(b.q, 120), filter: clip(b.filter, 10) }));
      case 'read': return json(res, 200, await M.read({ folder: clip(b.folder, 200), uid: b.uid | 0, peek: !!b.peek }));
      case 'flag': return json(res, 200, await M.flag({ folder: clip(b.folder, 200), uids: (b.uids || []).map(x => x | 0).slice(0, 500), flag: b.flag, on: !!b.on }));
      case 'move': return json(res, 200, await M.move({ folder: clip(b.folder, 200), uids: (b.uids || []).map(x => x | 0).slice(0, 500), to: clip(b.to, 200) }));
      case 'remove': return json(res, 200, await M.remove({ folder: clip(b.folder, 200), uids: (b.uids || []).map(x => x | 0).slice(0, 500) }));
      case 'poll': return json(res, 200, await M.poll({ since: b.since | 0 }));
      case 'send': return json(res, 200, await M.send(b, await getSettings()));
      case 'draft': return json(res, 200, await M.saveDraft(b, await getSettings()));
      case 'settings': return json(res, 200, await getSettings());
      case 'saveSettings': {
        const o = { name: clip(b.name, 80), role: clip(b.role, 80), phone: clip(b.phone, 40), web: clip(b.web, 100), footer: clip(b.footer, 300), sig: clip(b.sig, 4000), brand: !!b.brand, sigOn: b.sigOn !== false };
        await setSettings(o); return json(res, 200, o);
      }
      case 'att': {
        const at = await M.attachment({ folder: clip(b.folder, 200), uid: b.uid | 0, i: b.i | 0 });
        res.statusCode = 200; res.setHeader('Content-Type', 'application/octet-stream'); res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(at.filename || 'file')}`);
        return res.end(at.content);
      }
      default: return json(res, 404, { error: 'Unknown action' });
    }
  } catch (e) {
    console.error('mail api', a, e.message);
    return json(res, e.code && e.code < 500 ? e.code : 500, { error: e.code && e.code < 500 ? e.message : 'Mail server error. Please retry.' });
  }
}
