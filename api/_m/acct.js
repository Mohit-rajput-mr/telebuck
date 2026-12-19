// Telebuck Send — sending accounts: auto-detect server settings from just email + password, verify, store encrypted.
import crypto from 'node:crypto';
import dns from 'node:dns/promises';
import nodemailer from 'nodemailer';
import { ImapFlow } from 'imapflow';
import { ENV, rand } from './core.js';
import * as S from './store.js';

/* ---------- password encryption (AES-256-GCM, key derived from MAIL_SECRET) ---------- */
const KEY = () => crypto.createHash('sha256').update('tb-send:' + ENV.secret).digest();
export const enc = t => { const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', KEY(), iv); const d = Buffer.concat([c.update(String(t), 'utf8'), c.final()]); return [iv, c.getAuthTag(), d].map(b => b.toString('base64')).join('.'); };
export const dec = s => { const [iv, tag, d] = String(s).split('.').map(x => Buffer.from(x, 'base64')); const c = crypto.createDecipheriv('aes-256-gcm', KEY(), iv); c.setAuthTag(tag); return Buffer.concat([c.update(d), c.final()]).toString('utf8'); };

/* ---------- auto-configuration ---------- */
const KNOWN = [ // matched against the domain's MX hosts
  [/google\.com$|googlemail\.com$/i, { smtp: ['smtp.gmail.com', 465, true], imap: ['imap.gmail.com', 993, true], name: 'Google / Gmail', hint: 'Gmail needs an App Password (Google Account → Security → 2-Step Verification → App passwords). Your normal password will not work.' }],
  [/outlook\.com$|office365|protection\.outlook/i, { smtp: ['smtp.office365.com', 587, false], imap: ['outlook.office365.com', 993, true], name: 'Microsoft 365 / Outlook', hint: 'Microsoft may need SMTP AUTH turned on for this mailbox, or an App Password if 2-step sign-in is on.' }],
  [/hostinger|titan\.email/i, null],
  [/zoho\./i, { smtp: ['smtp.zoho.in', 465, true], imap: ['imap.zoho.in', 993, true], name: 'Zoho Mail', alt: [['smtp.zoho.com', 465, true]] }],
  [/secureserver\.net$/i, { smtp: ['smtpout.secureserver.net', 465, true], imap: ['imap.secureserver.net', 993, true], name: 'GoDaddy' }],
  [/yahoodns\.net$|yahoo\.com$/i, { smtp: ['smtp.mail.yahoo.com', 465, true], imap: ['imap.mail.yahoo.com', 993, true], name: 'Yahoo', hint: 'Yahoo needs an App Password.' }],
  [/icloud\.com$|me\.com$/i, { smtp: ['smtp.mail.me.com', 587, false], imap: ['imap.mail.me.com', 993, true], name: 'iCloud', hint: 'iCloud needs an app-specific password.' }],
  [/rediffmail/i, { smtp: ['smtp.rediffmail.com', 465, true], imap: ['imap.rediffmail.com', 993, true], name: 'Rediffmail' }]
];
const DIRECT = { 'gmail.com': 'google.com', 'googlemail.com': 'google.com', 'outlook.com': 'outlook.com', 'hotmail.com': 'outlook.com', 'live.com': 'outlook.com', 'msn.com': 'outlook.com', 'yahoo.com': 'yahoo.com', 'yahoo.in': 'yahoo.com', 'ymail.com': 'yahoo.com', 'icloud.com': 'icloud.com', 'me.com': 'icloud.com', 'zoho.com': 'zoho.com', 'zohomail.in': 'zoho.com', 'rediffmail.com': 'rediffmail' };

async function ispdb(domain) { // Mozilla Thunderbird autoconfig database
  try {
    const r = await fetch(`https://autoconfig.thunderbird.net/v1.1/${encodeURIComponent(domain)}`, { signal: AbortSignal.timeout(5000) }); if (!r.ok) return null;
    const x = await r.text(); const srv = (type) => { const re = new RegExp(`<(incomingServer|outgoingServer) type="${type}">([\\s\\S]*?)</\\1>`, 'g'); const out = []; let m;
      while ((m = re.exec(x))) { const g = t => (new RegExp(`<${t}>([^<]*)</${t}>`).exec(m[2]) || [])[1]; out.push([g('hostname'), Number(g('port')), g('socketType') === 'SSL']); } return out; };
    const smtp = srv('smtp'), imap = srv('imap'); if (!smtp.length) return null;
    const name = (/<displayName>([^<]*)<\/displayName>/.exec(x) || [])[1] || domain;
    return { smtp: smtp[0], imap: imap[0] || null, name, alt: smtp.slice(1) };
  } catch { return null; }
}
async function candidates(email) {
  const domain = email.split('@')[1].toLowerCase(); const list = [];
  let mx = []; try { mx = (await dns.resolveMx(domain)).sort((a, b) => a.priority - b.priority).map(r => r.exchange.toLowerCase()); } catch {}
  const probe = [DIRECT[domain] || '', ...mx];
  for (const [re, cfg] of KNOWN) if (probe.some(h => re.test(h))) {
    if (cfg) list.push(cfg);
    else if (/titan/i.test(probe.join(' '))) list.push({ smtp: ['smtp.titan.email', 465, true], imap: ['imap.titan.email', 993, true], name: 'Titan Mail' });
    else list.push({ smtp: ['smtp.hostinger.com', 465, true], imap: ['imap.hostinger.com', 993, true], name: 'Hostinger Email' });
    break;
  }
  const db = await ispdb(domain); if (db) list.push(db);
  if (!list.length && mx[0]) { const base = mx[0].split('.').slice(-2).join('.'); const db2 = await ispdb(base); if (db2) list.push(db2); }
  for (const h of ['smtp.' + domain, 'mail.' + domain]) list.push({ smtp: [h, 465, true], imap: [h.replace(/^smtp\./, 'imap.'), 993, true], name: h, alt: [[h, 587, false]] });
  return { list, mx };
}
const tport = (smtp, user, pass) => nodemailer.createTransport({ host: smtp[0], port: smtp[1], secure: !!smtp[2], requireTLS: smtp[1] === 587, auth: { user, pass }, connectionTimeout: 9000, greetingTimeout: 9000, socketTimeout: 20000 });
async function trySmtp(smtp, user, pass) { const t = tport(smtp, user, pass); try { await t.verify(); return null; } catch (e) { return e; } finally { t.close(); } }
async function tryImap(imap, user, pass) {
  if (!imap || !imap[0]) return false; const c = new ImapFlow({ host: imap[0], port: imap[1], secure: !!imap[2], auth: { user, pass }, logger: false, connectionTimeout: 9000 });
  try { await c.connect(); await c.logout(); return true; } catch { return false; }
}

export async function connect({ email, password, name, daily, smtpHost, smtpPort, imapHost, imapPort }) {
  email = String(email || '').trim().toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw Object.assign(new Error('Enter a valid email address.'), { code: 400 });
  if (!password) throw Object.assign(new Error('Enter the password (or app password).'), { code: 400 });
  let list, hint = '';
  if (smtpHost) list = [{ smtp: [smtpHost, Number(smtpPort) || 465, Number(smtpPort || 465) === 465], imap: imapHost ? [imapHost, Number(imapPort) || 993, (Number(imapPort) || 993) === 993] : null, name: smtpHost }];
  else list = (await candidates(email)).list;
  let found = null, lastErr = null;
  outer: for (const cfg of list) {
    if (cfg.hint && !hint) hint = cfg.hint;
    for (const smtp of [cfg.smtp, ...(cfg.alt || [])]) {
      for (const user of [email, email.split('@')[0]]) {
        const e = await trySmtp(smtp, user, password);
        if (!e) { found = { ...cfg, smtp, user }; break outer; }
        lastErr = e; if (e.code !== 'EAUTH' || user !== email) break; // only retry with the short username on auth errors
      }
    }
  }
  if (!found) {
    const auth = lastErr && lastErr.code === 'EAUTH';
    throw Object.assign(new Error(auth ? `Server found, but it rejected the password. ${hint || 'Check the password, or use an app password if 2-step login is on.'}` : `Could not find this account's mail server automatically. Open "Manual server settings" and enter the SMTP host.`), { code: 400 });
  }
  const imapOk = await tryImap(found.imap, found.user, password);
  const prev = (await S.getMany('acct:')).map(x => x.data).find(x => x.email === email); // reconnecting the same mailbox updates it instead of adding a duplicate
  const a = { id: prev ? prev.id : rand(8), email, user: found.user, name: String(name || '').slice(0, 80), provider: found.name, smtp: found.smtp, imap: imapOk ? found.imap : null, pass: enc(password), daily: Math.max(1, Math.min(500, Number(daily) || 40)), createdAt: Date.now() };
  await S.put('acct:' + a.id, a);
  return pub(a);
}
export const pub = a => ({ id: a.id, email: a.email, name: a.name, provider: a.provider, smtp: a.smtp && a.smtp[0] + ':' + a.smtp[1], imap: !!a.imap, daily: a.daily, createdAt: a.createdAt });
export async function list() { return (await S.getMany('acct:')).map(x => x.data).sort((a, b) => a.createdAt - b.createdAt); }
export async function getAcct(id) { return S.get('acct:' + id); }
export async function update(id, o) { const a = await getAcct(id); if (!a) throw Object.assign(new Error('Account not found'), { code: 404 }); if (o.daily) a.daily = Math.max(1, Math.min(500, Number(o.daily) || a.daily)); if (o.name != null) a.name = String(o.name).slice(0, 80); await S.put('acct:' + id, a); return pub(a); }
export async function removeAcct(id) { await S.remove('acct:' + id); await S.remove('acst:' + id); }
export const transport = a => tport(a.smtp, a.user, dec(a.pass));
export const imapClient = a => a.imap ? new ImapFlow({ host: a.imap[0], port: a.imap[1], secure: !!a.imap[2], auth: { user: a.user, pass: dec(a.pass) }, logger: false, connectionTimeout: 9000, socketTimeout: 30000 }) : null;
export async function mxOk(domain) { try { const r = await dns.resolveMx(domain); return r.some(x => x.exchange && x.exchange !== '.'); } catch (e) { if (e.code === 'ENODATA') { try { return (await dns.resolve4(domain)).length > 0; } catch { return false; } } return e.code === 'ENOTFOUND' ? false : null; } }
