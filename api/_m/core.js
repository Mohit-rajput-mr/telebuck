// Telebuck Mail — server core: config, crypto, sessions, IMAP connection, security state.
import crypto from 'node:crypto';
import { ImapFlow } from 'imapflow';
import nodemailer from 'nodemailer';

export const ENV = {
  user: process.env.SMTP_USER || 'contact@telebuck.com',
  pass: process.env.SMTP_PASS || '',
  imapHost: process.env.IMAP_HOST || 'imap.hostinger.com',
  imapPort: Number(process.env.IMAP_PORT || 993), imapTls: process.env.IMAP_TLS !== '0',
  smtpPort: Number(process.env.SMTP_PORT || 465),
  smtpHost: process.env.SMTP_HOST || 'smtp.hostinger.com',
  adminUser: process.env.MAIL_ADMIN_USER || '',
  adminHash: process.env.MAIL_ADMIN_HASH || '',   // scrypt: "<saltHex>:<hashHex>"
  secret: process.env.MAIL_SECRET || '',
  alertTo: process.env.ALERT_TO || '',
  hosts: (process.env.MAIL_HOSTS || 'mail.telebuck.com,telebuck-mail.vercel.app,send.telebuck.com').split(',').map(s => s.trim()).filter(Boolean),
  site: process.env.SITE_URL || 'https://telebuck.vercel.app',
  name: process.env.MAIL_FROM_NAME || 'Telebuck'
};
export const SEC = 'Telebuck-Security';
export const SESSION_DAYS = 7;
export const COOKIE = '__Host-tbm';

/* ---------- crypto helpers ---------- */
const b64u = b => Buffer.from(b).toString('base64url');
export const rand = (n = 18) => crypto.randomBytes(n).toString('base64url');
export const hmac = s => crypto.createHmac('sha256', ENV.secret).update(String(s)).digest('base64url');
const safeEq = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
export const sign = obj => { const p = b64u(JSON.stringify(obj)); return p + '.' + hmac(p); };
export const unsign = tok => {
  if (!tok || typeof tok !== 'string' || !ENV.secret) return null;
  const [p, s] = tok.split('.'); if (!p || !s || !safeEq(s, hmac(p))) return null;
  try { const o = JSON.parse(Buffer.from(p, 'base64url').toString()); return o.exp && o.exp < Date.now() ? null : o; } catch { return null; }
};
export function checkPassword(u, p) {
  const [salt, hash] = ENV.adminHash.split(':');
  const uOk = ENV.adminUser && safeEq(String(u || '').trim().toLowerCase(), ENV.adminUser.toLowerCase());
  if (!salt || !hash) return false;
  const h = crypto.scryptSync(String(p || ''), Buffer.from(salt, 'hex'), 32, { N: 16384, r: 8, p: 1 }).toString('hex'); // always run: constant-ish time
  return uOk && safeEq(h, hash);
}
export const iphash = ip => hmac('ip:' + ip).slice(0, 16);

/* ---------- request helpers ---------- */
export const clientInfo = req => {
  const h = req.headers, ip = String(h['x-real-ip'] || (h['x-forwarded-for'] || '').split(',')[0] || req.socket?.remoteAddress || '?').trim();
  const dec = v => { try { return decodeURIComponent(v || ''); } catch { return v || ''; } };
  return { ip, ua: String(h['user-agent'] || '').slice(0, 300), city: dec(h['x-vercel-ip-city']), region: dec(h['x-vercel-ip-country-region']), country: dec(h['x-vercel-ip-country']), lang: String(h['accept-language'] || '').split(',')[0] };
};
export const cookies = req => Object.fromEntries(String(req.headers.cookie || '').split(';').map(c => c.trim().split('=')).filter(x => x[0]).map(([k, ...v]) => [k, v.join('=')]));
export const setSession = (res, epoch) => res.setHeader('Set-Cookie', `${COOKIE}=${sign({ u: ENV.adminUser, e: epoch, iat: Date.now(), exp: Date.now() + SESSION_DAYS * 864e5 })}; Path=/; Max-Age=${SESSION_DAYS * 86400}; HttpOnly; Secure; SameSite=Strict`);
export const clearSession = res => res.setHeader('Set-Cookie', `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict`);
export const session = (req, st) => { const s = unsign(cookies(req)[COOKIE]); return s && !st.f && s.e === st.e ? s : null; };

/* ---------- IMAP (one shared connection per warm instance) ---------- */
let cliP = null;
export async function imap() {
  if (cliP) { try { const c = await cliP; if (c.usable) return c; } catch {} }
  cliP = (async () => {
    const c = new ImapFlow({ host: ENV.imapHost, port: ENV.imapPort, secure: ENV.imapTls, auth: { user: ENV.user, pass: ENV.pass }, logger: false, socketTimeout: 90000, connectionTimeout: 15000 });
    c.on('error', () => { cliP = null; }); c.on('close', () => { cliP = null; });
    await c.connect(); return c;
  })();
  return cliP.catch(e => { cliP = null; throw e; });
}
export async function withBox(path, fn, readOnly = false) {
  const c = await imap(); const lock = await c.getMailboxLock(path, { readOnly });
  try { return await fn(c); } finally { lock.release(); }
}

/* ---------- security folder storage (state, failures, alert throttle, settings) ---------- */
let secReady = false;
async function ensureSec() {
  if (secReady) return; const c = await imap();
  const l = await c.list(); if (!l.some(b => b.path === SEC || b.name === SEC)) { try { await c.mailboxCreate(SEC); } catch {} }
  secReady = true;
}
const rec = (subject, body = '') => `From: Telebuck Security <${ENV.user}>\r\nTo: ${ENV.user}\r\nSubject: ${subject}\r\nDate: ${new Date().toUTCString()}\r\nMessage-ID: <${rand(9)}@telebuck.com>\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Transfer-Encoding: 8bit\r\n\r\n${body}\r\n`;
export async function secAppend(subject, body) { await ensureSec(); const c = await imap(); await c.append(SEC, rec(subject, body), ['\\Seen']); }
// returns [{uid, date, subject}] for messages whose subject contains `key` within the last `ms`
export async function secFind(key, ms) {
  await ensureSec();
  return withBox(SEC, async c => {
    try { await c.noop(); } catch {}
    const since = new Date(Date.now() - ms - 864e5);
    const uids = await c.search({ subject: key, since }, { uid: true }); if (!uids || !uids.length) return [];
    const out = []; for await (const m of c.fetch(uids.slice(-200).join(','), { uid: true, envelope: true, internalDate: true }, { uid: true })) {
      const d = new Date(m.internalDate); if (Date.now() - d < ms && (m.envelope.subject || '').includes(key)) out.push({ uid: m.uid, date: d, subject: m.envelope.subject });
    }
    return out.sort((a, b) => a.date - b.date);
  });
}
export async function secDelete(uids) { if (!uids.length) return; await withBox(SEC, c => c.messageDelete(uids.join(','), { uid: true })); }

// Freeze state must be instant across every warm instance: a cheap IMAP STATUS on the security
// folder tells us whether anything changed since our cached read; if so, re-read.
let stCache = null, stKey = '';
async function secKey() { await ensureSec(); const c = await imap(); const s = await c.status(SEC, { uidNext: true, messages: true }); return s.uidNext + ':' + s.messages; }
export async function getState(fresh = false) {
  let key = ''; try { key = await secKey(); } catch { fresh = true; }
  if (!fresh && stCache && key && key === stKey) return stCache;
  const all = await secFind('TBSTATE ', 3650 * 864e5);
  let st = { f: 0, e: 1, fid: '' };
  const last = all[all.length - 1]; if (last) { try { st = { ...st, ...JSON.parse(last.subject.slice(last.subject.indexOf('{'))) }; } catch {} }
  stCache = st; stKey = key; return st;
}
export async function setState(st, note) {
  const old = await secFind('TBSTATE ', 3650 * 864e5);
  await secAppend('TBSTATE ' + JSON.stringify(st), note || '');
  await secDelete(old.map(o => o.uid)); stCache = null; stKey = '';
}
export async function getSettings() {
  const a = await secFind('TBCFG', 3650 * 864e5); const l = a[a.length - 1]; if (!l) return {};
  return withBox(SEC, async c => { const m = await c.fetchOne(String(l.uid), { source: true }, { uid: true }); const src = m && m.source ? m.source.toString() : '';
    const body = src.slice(src.indexOf('\r\n\r\n') + 4).trim(); try { return JSON.parse(Buffer.from(body, 'base64').toString()); } catch { return {}; } }, true);
}
export async function setSettings(o) { const old = await secFind('TBCFG', 3650 * 864e5); await secAppend('TBCFG mailbox settings', Buffer.from(JSON.stringify(o)).toString('base64').replace(/.{76}/g, '$&\r\n')); await secDelete(old.map(x => x.uid)); }

/* ---------- SMTP ---------- */
let tx = null;
export const smtp = () => tx || (tx = nodemailer.createTransport({ host: ENV.smtpHost, port: ENV.smtpPort, secure: ENV.smtpPort === 465, ignoreTLS: ENV.smtpPort !== 465 && ENV.smtpPort !== 587, auth: { user: ENV.user, pass: ENV.pass }, pool: false }));
