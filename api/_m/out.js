// Telebuck Send — campaigns: pre-send checks, random time distribution, sending, open/click/reply/bounce tracking.
import { ENV, rand, hmac, getSettings } from './core.js';
import * as S from './store.js';
import * as A from './acct.js';

export const BASE = () => process.env.SEND_URL || 'https://send.telebuck.com';
const E = (m, code = 400) => Object.assign(new Error(m), { code });
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rnd = (a, b) => a + Math.random() * (b - a);
const validEmail = a => /^[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[a-z]{2,}$/i.test(a);
const ehash = e => hmac('unsub:' + String(e).toLowerCase()).slice(0, 22);

/* ---------- files (attachments) ---------- */
export async function uploadFile({ name, type, data }) {
  const buf = Buffer.from(String(data || ''), 'base64'); if (!buf.length) throw E('Empty file');
  if (buf.length > 3.2 * 1048576) throw E('Each file can be up to 3 MB.');
  const id = rand(9); await S.put('file:' + id, { id, name: String(name || 'file').slice(0, 150), type: String(type || 'application/octet-stream').slice(0, 100), size: buf.length, data: buf.toString('base64') });
  return { id, name, size: buf.length };
}
const fileCache = new Map();
async function getFile(id) { if (fileCache.has(id)) return fileCache.get(id); const f = await S.get('file:' + id); if (f) fileCache.set(id, f); return f; }

/* ---------- text helpers ---------- */
export const spin = s => { let t = String(s ?? ''), n = 0; while (/\{([^{}]*\|[^{}]*)\}/.test(t) && n++ < 50) t = t.replace(/\{([^{}]*\|[^{}]*)\}/g, (m, g) => { const o = g.split('|'); return o[Math.floor(Math.random() * o.length)]; }); return t; };
const isHtml = s => /<(p|div|br|a|b|strong|i|em|ul|ol|li|table|span|h[1-6]|img)\b/i.test(s);
const linkify = s => s.replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)\]'"])/g, '<a href="$1">$1</a>');
const textToHtml = t => esc(t).split(/\r?\n\r?\n/).map(p => `<p style="margin:0 0 14px">${linkify(p).replace(/\r?\n/g, '<br>')}</p>`).join('');
const htmlToText = h => String(h).replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li|h\d|tr)>/gi, '\n').replace(/<a [^>]*href="([^"]+)"[^>]*>([^<]*)<\/a>/gi, '$2 ($1)').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/\n{3,}/g, '\n\n').trim();
function sigHtml(s, from) {
  if (!s || s.sigOn === false) return '';
  const name = s.name || 'Team Telebuck', web = s.web || 'https://telebuck.com';
  return `<table cellpadding="0" cellspacing="0" style="margin-top:22px;font-family:Arial,sans-serif;font-size:13px;line-height:1.55;color:#333"><tr><td style="border-left:3px solid #6028F0;padding:2px 0 2px 12px"><div style="font-size:15px;font-weight:700;color:#111">${esc(name)}</div>${s.role ? `<div style="color:#6028F0;font-weight:600">${esc(s.role)}</div>` : ''}<a href="https://telebuck.com" style="display:inline-block;margin:4px 0 6px"><img src="https://telebuck.com/assets/brand/logo-dark.png" alt="Telebuck" width="120" style="display:block;width:120px;height:auto;border:0"></a><div>${s.phone ? esc(s.phone) + ' · ' : ''}<a href="mailto:${esc(from)}" style="color:#2457F4;text-decoration:none">${esc(from)}</a></div><div><a href="${esc(web)}" style="color:#2457F4;text-decoration:none">${esc(web.replace(/^https?:\/\//, ''))}</a></div></td></tr></table>`;
}
const tok = (cid, i) => `${cid}.${i}.${hmac(cid + '.' + i).slice(0, 14)}`;
export const untok = k => { const [c, i, h] = String(k || '').split('.'); return c && h && h === hmac(c + '.' + i).slice(0, 14) ? { c, i: Number(i) } : null; };
export const linkSig = (k, u) => hmac('l:' + k + ':' + u).slice(0, 12);

/* ---------- pre-send check ---------- */
const SPAM = ['free money', 'guaranteed', '100% free', 'act now', 'click here', 'winner', 'cash bonus', 'risk-free', 'urgent', 'limited time', 'buy now', 'no cost', 'earn $', 'double your', 'congratulations'];
export async function check({ items = [], accounts = [] }) {
  if (!Array.isArray(items) || !items.length) throw E('Add at least one email.');
  if (items.length > 2000) throw E('Up to 2,000 emails per campaign.');
  const domains = [...new Set(items.map(x => String(x.to || '').split('@')[1]).filter(Boolean).map(d => d.toLowerCase()))].slice(0, 400);
  const mx = {}; for (let i = 0; i < domains.length; i += 15) await Promise.all(domains.slice(i, i + 15).map(async d => { mx[d] = await A.mxOk(d); }));
  const unsub = new Set((await S.keys('unsub:')).map(k => k.slice(6)));
  const seen = new Map(); const fileIds = new Set();
  const out = items.map((x, i) => {
    const iss = [], to = String(x.to || '').trim().toLowerCase(), subj = String(x.subject || ''), body = String(x.body || ''), plain = isHtml(body) ? htmlToText(body) : body;
    const add = (lvl, m) => iss.push({ lvl, m });
    if (!to) add('err', 'No recipient email'); else if (!validEmail(to)) add('err', `"${to}" is not a valid email`);
    else { const d = to.split('@')[1]; if (mx[d] === false) add('err', `Domain ${d} has no mail server — email would bounce`); }
    if (to && seen.has(to)) add('err', `Duplicate of row ${seen.get(to) + 1}`); else if (to) seen.set(to, i);
    if (to && unsub.has(ehash(to))) add('err', 'This person unsubscribed earlier');
    if (!subj.trim()) add('err', 'Empty subject'); if (!plain.trim()) add('err', 'Empty body');
    const left = (subj + ' ' + body).match(/\{\{\s*[\w .-]+\s*\}\}|\{[a-z_][\w .-]*\}/gi); if (left) add('err', 'Unfilled field: ' + [...new Set(left)].join(', '));
    if (subj.length > 78) add('warn', 'Subject is long (' + subj.length + ' chars) — may be cut off');
    if (subj.length > 8 && subj === subj.toUpperCase() && /[A-Z]/.test(subj)) add('warn', 'Subject is ALL CAPS — looks like spam');
    if (/!{2,}|\$\$/.test(subj)) add('warn', 'Subject has !! or $$ — spam filters dislike this');
    const sp = SPAM.filter(w => (subj + ' ' + plain).toLowerCase().includes(w)); if (sp.length) add('warn', 'Spam-trigger words: ' + sp.join(', '));
    const links = (body.match(/https?:\/\//g) || []).length; if (links > 4) add('warn', links + ' links — fewer links deliver better');
    const words = plain.split(/\s+/).filter(Boolean).length; if (plain.trim() && words < 12) add('warn', 'Very short body (' + words + ' words)');
    if (/lorem ipsum/i.test(plain)) add('warn', 'Contains placeholder "lorem ipsum" text');
    (x.files || []).forEach(f => fileIds.add(f));
    return { i, to, issues: iss };
  });
  const files = {}; await Promise.all([...fileIds].map(async id => { const f = await S.get('file:' + id).catch(() => null); files[id] = f ? f.size : null; }));
  out.forEach((r, i) => { const fs = items[i].files || []; const miss = fs.filter(f => files[f] == null); if (miss.length) r.issues.push({ lvl: 'err', m: 'Attachment missing — re-upload it' });
    const tot = fs.reduce((s, f) => s + (files[f] || 0), 0); if (tot > 6 * 1048576) r.issues.push({ lvl: 'warn', m: 'Attachments total ' + (tot / 1048576).toFixed(1) + ' MB — large emails often go to spam' }); });
  const global = []; if (!accounts.length) global.push({ lvl: 'err', m: 'Choose at least one sending account.' });
  return { rows: out, global, ok: out.filter(r => !r.issues.some(x => x.lvl === 'err')).length, warn: out.filter(r => r.issues.some(x => x.lvl === 'warn') && !r.issues.some(x => x.lvl === 'err')).length, err: out.filter(r => r.issues.some(x => x.lvl === 'err')).length };
}

/* ---------- pacing: a fresh random gap before every message, weighted toward the short end ---------- */
const GAPS = [[0, 0.043, 55], [0.043, 0.217, 25], [0.217, 0.652, 15], [0.652, 1, 5]]; // fractions of the min..max window, weight %
export function nextGap(p) {
  const min = Math.max(2, Number(p.min) || 5) * 1e3, max = Math.max(min, (Number(p.max) || 120) * 1e3);
  if (p.random === false) return min;
  let roll = Math.random() * 100, b = GAPS[GAPS.length - 1]; for (const g of GAPS) { if (roll < g[2]) { b = g; break; } roll -= g[2]; }
  return Math.round(min + (b[0] + Math.random() * (b[1] - b[0])) * (max - min));
}
const local = (t, off) => new Date(t + off * 60e3);
const dayKey = (t, off) => local(t, off).toISOString().slice(0, 10);
const hourKey = (t, off) => local(t, off).toISOString().slice(0, 13);
// optional sending window: returns t if allowed, else the next allowed moment
function fitWindow(t, p) {
  const w = p.window; if (!w || !w.on) return t;
  for (let n = 0; n < 10; n++) {
    const L = local(t, p.tzOff), dow = L.getUTCDay(), m = L.getUTCHours() * 60 + L.getUTCMinutes(), mid = t - (m * 60e3 + L.getUTCSeconds() * 1e3 + L.getUTCMilliseconds());
    if (w.days.includes(dow)) { if (m >= w.from && m < w.to) return t; if (m < w.from) return mid + w.from * 60e3 + nextGap(p); }
    t = mid + 864e5 + w.from * 60e3 + nextGap(p);
  }
  return t;
}
const logp = (st, kind, msg, i) => { st.log = st.log || []; st.log.push({ t: Date.now(), k: kind, m: String(msg).slice(0, 220), ...(i != null ? { i } : {}) }); if (st.log.length > 400) st.log = st.log.slice(-400); };

/* ---------- index of live campaigns ---------- */
async function idx() { return (await S.get('idx')) || { run: [], track: [] }; }
async function setIdx(f) { const x = await idx(); f(x); x.run = [...new Set(x.run)]; x.track = (x.track || []).filter(t => t.until > Date.now()); await S.put('idx', x); }

/* ---------- campaigns ---------- */
function cleanPace(p = {}) {
  const hm = v => { const [h, m] = String(v || '').split(':').map(Number); return Math.max(0, Math.min(1440, (h || 0) * 60 + (m || 0))); };
  const min = Math.max(2, Math.min(3600, Number(p.min) || 5)), max = Math.max(min, Math.min(7200, Number(p.max) || 120));
  const w = p.window || {}; const win = { on: !!w.on, days: (Array.isArray(w.days) ? w.days : [1, 2, 3, 4, 5]).map(Number).filter(d => d >= 0 && d <= 6), from: hm(w.from || '09:00'), to: hm(w.to || '19:00') };
  if (win.on && (win.to <= win.from || !win.days.length)) throw E('Check the sending window: pick days, and an end time after the start time.');
  return { min, max, random: p.random !== false, hourly: Math.max(1, Math.min(2000, Number(p.hourly) || 200)), daily: Math.max(1, Math.min(10000, Number(p.daily) || 1500)), window: win, tzOff: Number.isFinite(Number(p.tzOff)) ? Number(p.tzOff) : 330 };
}
export async function launch(b) {
  const items = (b.items || []).filter(x => !x.skip);
  if (!items.length) throw E('No emails to send — every row has an error.');
  if (items.length > 3000) throw E('Up to 3,000 emails per campaign.');
  const all = await A.list(); const accts = all.filter(a => (b.accounts || []).includes(a.id)); if (!accts.length) throw E('Connect and choose a sending mailbox first.');
  const id = rand(7), pace = cleanPace(b.pace), start = Math.max(Date.now(), Number(b.start) || 0);
  const unsub = new Set((await S.keys('unsub:')).map(k => k.slice(6)));
  const meta = { id, name: String(b.name || 'Campaign').slice(0, 120), status: 'running', accounts: accts.map(a => a.id), pace, shuffle: !!b.shuffle, track: { open: !!b.trackOpen, click: !!b.trackClick }, unsub: b.unsub !== false, sig: b.sig !== false, createdAt: Date.now(), startAt: start, total: items.length };
  const content = { items: items.map(x => ({ to: String(x.to).trim().toLowerCase(), name: String(x.name || '').slice(0, 120), subject: String(x.subject || '').slice(0, 300), body: String(x.body || '').slice(0, 80000), files: (x.files || []).slice(0, 10) })) };
  const order = content.items.map((_, i) => i); if (meta.shuffle) for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const st = { order, next: fitWindow(start, pace), items: content.items.map(x => ({ st: unsub.has(ehash(x.to)) ? 'x' : 'p' })), log: [] };
  logp(st, 'info', `Campaign created · ${items.length} recipients · gaps ${pace.min}s–${pace.max}s${pace.random ? ' (random)' : ''}`);
  await S.put(`camp:${id}:content`, content); await S.put(`camp:${id}:st`, st); await S.put(`camp:${id}:meta`, meta);
  await setIdx(x => { x.run.push(id); });
  return { id };
}
async function metaOf(id) { const m = await S.get(`camp:${id}:meta`); if (!m) throw E('Campaign not found', 404); return m; }
async function waitLock() { for (let n = 0; n < 14; n++) { const lk = await S.lock('tick', 120e3); if (lk) return lk; await sleep(4000); } throw E('The sender is busy right now — try again in a few seconds.', 409); }
export async function control({ id, op }) {
  const m = await metaOf(id);
  if (op === 'pause') { if (m.status !== 'running') throw E('Only a running campaign can be paused.'); m.status = 'paused'; await S.put(`camp:${id}:meta`, m); await setIdx(x => { x.run = x.run.filter(c => c !== id); }); return { ok: true, status: m.status }; }
  if (op === 'stop') { if (!['running', 'paused'].includes(m.status)) throw E('Nothing to stop.'); m.status = 'stopped'; m.endedAt = Date.now(); await S.put(`camp:${id}:meta`, m); await setIdx(x => { x.run = x.run.filter(c => c !== id); x.track.push({ id, until: Date.now() + 14 * 864e5 }); }); return { ok: true, status: m.status }; }
  const lk = await waitLock();
  try {
    const st = await S.get(`camp:${id}:st`);
    if (op === 'resume' || op === 'retry') {
      if (op === 'resume' && m.status !== 'paused') throw E('Only a paused campaign can be resumed.');
      if (op === 'retry') { const f = st.items.filter(x => x.st === 'f'); if (!f.length) throw E('No failed messages to retry.'); f.forEach(x => { x.st = 'p'; x.tries = 0; delete x.err; }); logp(st, 'info', `Retrying ${f.length} failed message(s)`); }
      const accts = (await A.list()).filter(a => m.accounts.includes(a.id)); if (!accts.length) throw E('Its sending mailbox was removed. Connect one first.');
      st.items.forEach(x => { if (x.st === 'w') x.st = 'p'; }); st.next = fitWindow(Date.now() + 3e3, m.pace); delete m.note; logp(st, 'info', op === 'resume' ? 'Resumed' : 'Restarted for retries');
      m.status = 'running'; delete m.endedAt; await S.put(`camp:${id}:st`, st); await S.put(`camp:${id}:meta`, m); await setIdx(x => { x.run.push(id); }); return { ok: true, status: m.status };
    }
    if (op === 'delete') {
      if (m.status === 'running') throw E('Pause or stop it first.');
      await S.remove(`camp:${id}:`, false); await S.remove(`ev:${id}:`, false);
      await setIdx(x => { x.run = x.run.filter(c => c !== id); x.track = x.track.filter(t => t.id !== id); }); return { ok: true, deleted: true };
    }
    throw E('Unknown action');
  } finally { await lk.release(); }
}
async function events(id) { const ks = await S.keys(`ev:${id}:`); const o = new Set(), c = new Set(); for (const k of ks) { const [, , i, t] = k.split(':'); (t === 'o' ? o : c).add(Number(i)); } return { o, c }; }
function summary(m, st, ev) {
  const s = { total: st.items.length, pending: 0, sending: 0, sent: 0, failed: 0, skipped: 0, bounced: 0, replied: 0, opened: ev ? ev.o.size : 0, clicked: ev ? ev.c.size : 0, next: m.status === 'running' ? st.next : 0, rate: 0, eta: 0, started: st.firstAt || 0, ended: m.endedAt || 0 };
  const pc = m.pace || { min: 5, max: 120, tzOff: 330 }, off = pc.tzOff ?? 330, today = dayKey(Date.now(), off), since = Date.now() - 14 * 864e5; s.today = 0; s.days = {};
  for (const x of st.items) if (x.sentAt && x.sentAt > since) { const k = dayKey(x.sentAt, off); s.days[k] = (s.days[k] || 0) + 1; if (k === today) s.today++; }
  for (const x of st.items) { if (x.st === 'p') s.pending++; else if (x.st === 'w') s.sending++; else if (x.st === 's' || x.st === 'r') s.sent++; else if (x.st === 'f') s.failed++; else if (x.st === 'x') s.skipped++; if (x.bnc) s.bounced++; if (x.rep) s.replied++; }
  const recent = st.items.filter(x => x.sentAt && Date.now() - x.sentAt < 15 * 60e3).length; s.rate = Math.round(recent / 15 * 60); // per hour
  const avg = (pc.min + (pc.max - pc.min) * 0.151) * 1e3; s.eta = s.pending ? Math.round(s.pending * avg) : 0;
  return s;
}
export async function campaigns() {
  const ks = (await S.keys('camp:')).filter(k => k.endsWith(':meta'));
  const out = await Promise.all(ks.map(async k => { const id = k.split(':')[1]; const [m, st] = await Promise.all([S.get(k), S.get(`camp:${id}:st`)]); return m && st ? { ...m, stats: summary(m, st, null) } : null; }));
  return out.filter(Boolean).sort((a, b) => b.createdAt - a.createdAt);
}
export async function campaign({ id, log = true }) {
  const [m, st, content, ev] = await Promise.all([metaOf(id), S.get(`camp:${id}:st`), S.get(`camp:${id}:content`), events(id)]);
  const accts = Object.fromEntries((await A.list()).map(a => [a.id, a.email]));
  return { ...m, from: m.accounts.map(a => accts[a]).filter(Boolean), stats: summary(m, st, ev), log: log ? (st.log || []).slice(-150) : [], rows: content.items.map((x, i) => ({ i, to: x.to, name: x.name, subject: x.subject, files: x.files.length, st: st.items[i].st, sentAt: st.items[i].sentAt, tries: st.items[i].tries || 0, err: st.items[i].err, retryAt: st.items[i].retryAt, rep: st.items[i].rep, bnc: st.items[i].bnc, opened: ev.o.has(i), clicked: ev.c.has(i) })) };
}
export async function preview({ id, i }) { const content = await S.get(`camp:${id}:content`); const x = content && content.items[i | 0]; if (!x) throw E('Not found', 404); const s = await getSettings().catch(() => ({})); return { to: x.to, subject: x.subject, html: (isHtml(x.body) ? x.body : textToHtml(x.body)) + (s && s.sigOn !== false ? sigHtml(s, '') : '') }; }
export async function replies() {
  const ks = (await S.keys('camp:')).filter(k => k.endsWith(':meta')); const out = [];
  for (const k of ks) { const id = k.split(':')[1]; const [m, st, content] = await Promise.all([S.get(k), S.get(`camp:${id}:st`), S.get(`camp:${id}:content`)]); if (!m || !st || !content) continue;
    st.items.forEach((x, i) => { if (x.rep || x.bnc) out.push({ cid: id, camp: m.name, i, to: content.items[i].to, name: content.items[i].name, subject: content.items[i].subject, kind: x.bnc && !x.rep ? 'bounce' : 'reply', at: x.rep || x.bnc, rs: x.rs || '', rx: x.rx || '' }); }); }
  return out.sort((a, b) => b.at - a.at);
}
export async function suppression(op, email) {
  if (op === 'add') { const e = String(email || '').trim().toLowerCase(); if (!validEmail(e)) throw E('Enter a valid email.'); await S.put('unsub:' + ehash(e), { at: Date.now(), e }); }
  if (op === 'remove') await S.remove('unsub:' + String(email || ''));
  return (await S.getMany('unsub:')).map(x => ({ key: x.key.slice(6), e: x.data.e || '(unsubscribed via link)', at: x.data.at })).sort((a, b) => b.at - a.at);
}

/* ---------- building + sending one email ---------- */
async function buildMail(m, x, i, acct, settings, test) {
  const k = tok(m.id, i), base = BASE();
  let html = isHtml(x.body) ? spin(x.body) : textToHtml(spin(x.body));
  if (m.track.click && !test) html = html.replace(/href="(https?:\/\/[^"]+)"/gi, (s, u) => { const raw = u.replace(/&amp;/g, '&'); return `href="${base}/t/c?k=${k}&u=${encodeURIComponent(raw)}&s=${linkSig(k, raw)}"`; });
  if (m.sig) html += sigHtml(settings, acct.email);
  const unsubUrl = `${base}/t/u?k=${k}`;
  if (m.unsub) html += `<p style="margin-top:26px;font-size:11px;color:#999">If you'd rather not hear from us, <a href="${unsubUrl}" style="color:#999">unsubscribe</a>.</p>`;
  if (m.track.open && !test) html += `<img src="${base}/t/o?k=${k}" width="1" height="1" alt="" style="display:block;width:1px;height:1px;border:0">`;
  const doc = `<!doctype html><html><body style="margin:0;padding:0"><div style="font-family:Arial,Helvetica,sans-serif;font-size:14.5px;line-height:1.6;color:#1b1b1f;max-width:640px">${html}</div></body></html>`;
  const attachments = []; for (const f of x.files || []) { const d = await getFile(f); if (d) attachments.push({ filename: d.name, content: Buffer.from(d.data, 'base64'), contentType: d.type }); }
  const domain = acct.email.split('@')[1], mid = `<${rand(12)}.${Date.now().toString(36)}@${domain}>`;
  return { from: { name: acct.name || settings.name || ENV.name, address: acct.email }, to: x.name ? { name: x.name, address: x.to } : x.to, subject: (test ? '[TEST] ' : '') + spin(x.subject), html: doc, text: htmlToText(doc), attachments, messageId: mid,
    headers: m.unsub ? { 'List-Unsubscribe': `<${unsubUrl}>, <mailto:${acct.email}?subject=unsubscribe>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' } : {} };
}
async function saveSent(acct, opts) {
  const c = A.imapClient(acct); if (!c) return;
  try { await Promise.race([(async () => { await c.connect(); const l = await c.list(); const sent = l.find(b => b.specialUse === '\\Sent') || l.find(b => /sent/i.test(b.name)); if (sent) { const MailComposer = (await import('nodemailer/lib/mail-composer/index.js')).default; const raw = await new Promise((ok, no) => new MailComposer(opts).compile().build((e, r) => e ? no(e) : ok(r))); await c.append(sent.path, raw, ['\\Seen']); } })(), sleep(12000)]); } catch {} finally { try { await c.logout(); } catch {} }
}
export async function testSend({ acct: aid, to, item }) {
  const a = await A.getAcct(aid); if (!a) throw E('Choose a sending account.'); if (!validEmail(String(to || ''))) throw E('Enter a valid test address.');
  const settings = await getSettings().catch(() => ({}));
  const opts = await buildMail({ id: 'test', track: { open: false, click: false }, sig: true, unsub: false }, { ...item, to }, 0, a, settings, true);
  await A.transport(a).sendMail(opts); return { ok: true };
}

/* ---------- the worker: sends at a human pace, persists after every message, chains itself ---------- */
async function chain() { try { await Promise.race([fetch(`${BASE()}/api/mail/?a=tick`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}', keepalive: true }).catch(() => {}), sleep(1500)]); } catch {} }
export async function tick(budget = 50e3) {
  const t0 = Date.now(), log = { sent: 0, failed: 0, waiting: 0, checked: 0 }; const left = () => budget - (Date.now() - t0);
  const lk = await S.lock('tick', 120e3); if (!lk) return { busy: true };
  let soonest = Infinity;
  try {
    const x = await idx(); const settings = await getSettings().catch(() => ({}));
    const acctMap = Object.fromEntries((await A.list()).map(a => [a.id, a]));
    const camps = []; for (const id of x.run) { const m = await S.get(`camp:${id}:meta`); if (m && m.status === 'running' && m.pace) { const st = await S.get(`camp:${id}:st`); if (st && st.order) camps.push({ id, m, st, content: null }); } }
    while (camps.length && left() > 6e3) {
      camps.sort((a, b) => a.st.next - b.st.next); const c = camps[0], { m, st } = c, now = Date.now();
      if (st.next > now) { if (st.next - now < left() - 6e3) { await sleep(st.next - now); continue; } break; }
      const fresh = await S.get(`camp:${c.id}:meta`); if (!fresh || fresh.status !== 'running') { camps.shift(); continue; } // paused/stopped from the console
      // pick the next pending message (or a retry whose backoff has passed)
      const i = st.order.find(j => st.items[j].st === 'p' && (!st.items[j].retryAt || st.items[j].retryAt <= now));
      if (i == null) {
        const waits = st.items.filter(q => q.st === 'p' && q.retryAt).map(q => q.retryAt);
        if (waits.length) { st.next = Math.min(...waits); await S.put(`camp:${c.id}:st`, st); continue; }
        m.status = 'done'; m.endedAt = Date.now(); logp(st, 'done', 'Campaign complete'); await S.put(`camp:${c.id}:st`, st); await S.put(`camp:${c.id}:meta`, m);
        await setIdx(y => { y.run = y.run.filter(q => q !== c.id); y.track.push({ id: c.id, until: Date.now() + 14 * 864e5 }); }); camps.shift(); continue;
      }
      // window + caps (per mailbox, hourly and daily)
      const w = fitWindow(now, m.pace); if (w > now) { st.next = w; logp(st, 'wait', 'Outside the sending window — next send ' + new Date(w).toISOString()); await S.put(`camp:${c.id}:st`, st); log.waiting++; continue; }
      const hk = hourKey(now, m.pace.tzOff), dk = dayKey(now, m.pace.tzOff); let a = null, block = '';
      for (const aid of m.accounts) { const b = acctMap[aid]; if (!b) continue; const [h, d] = await Promise.all([S.get(`cnt:${aid}:${hk}`), S.get(`cnt:${aid}:${dk}`)]);
        const hn = h ? h.n : 0, dn = d ? d.n : 0; if (dn >= Math.min(m.pace.daily, b.daily)) { block = 'daily'; continue; } if (hn >= m.pace.hourly) { block = block || 'hourly'; continue; } a = b; break; }
      if (!a) {
        if (!m.accounts.some(aid => acctMap[aid])) { m.status = 'paused'; m.note = 'Its sending mailbox was removed — connect one and resume.'; await S.put(`camp:${c.id}:meta`, m); camps.shift(); continue; }
        const L = local(now, m.pace.tzOff); const nextT = block === 'daily' ? now + (864e5 - (L.getUTCHours() * 3600e3 + L.getUTCMinutes() * 60e3 + L.getUTCSeconds() * 1e3)) + nextGap(m.pace) : now + (3600e3 - (L.getUTCMinutes() * 60e3 + L.getUTCSeconds() * 1e3)) + nextGap(m.pace);
        st.next = fitWindow(nextT, m.pace); logp(st, 'wait', `${block === 'daily' ? 'Daily' : 'Hourly'} cap reached — resuming later`); await S.put(`camp:${c.id}:st`, st); log.waiting++; continue;
      }
      c.content = c.content || await S.get(`camp:${c.id}:content`); const it = st.items[i], rc = c.content.items[i];
      it.st = 'w'; it.acct = a.id; await S.put(`camp:${c.id}:st`, st); // 'sending' marker: a crash here can never cause a re-send
      try {
        const opts = await buildMail(m, rc, i, a, settings, false);
        const info = await A.transport(a).sendMail(opts);
        it.st = 's'; it.sentAt = Date.now(); it.mid = opts.messageId; delete it.err; delete it.retryAt; st.firstAt = st.firstAt || it.sentAt; log.sent++;
        logp(st, 'sent', `Sent to ${rc.to}${info.response ? ' · ' + String(info.response).slice(0, 60) : ''}`, i);
        await Promise.all([hk, dk].map(async k => { const cn = (await S.get(`cnt:${a.id}:${k}`)) || { n: 0 }; cn.n++; await S.put(`cnt:${a.id}:${k}`, cn); }));
        saveSent(a, opts).catch(() => {});
      } catch (e) {
        const code = e.responseCode || 0, msg = String(e.response || e.message || 'Send failed').slice(0, 200);
        if (e.code === 'EAUTH' || code === 535) { it.st = 'p'; m.status = 'paused'; m.note = `${a.email}: the server rejected the password — reconnect the mailbox, then resume.`; logp(st, 'error', m.note, i); await S.put(`camp:${c.id}:st`, st); await S.put(`camp:${c.id}:meta`, m); await setIdx(y => { y.run = y.run.filter(q => q !== c.id); }); camps.shift(); continue; }
        const permanent = code >= 500 && code < 600; it.tries = (it.tries || 0) + 1; it.err = msg;
        if (permanent || it.tries >= 3) { it.st = 'f'; log.failed++; logp(st, 'fail', `Failed ${rc.to} — ${msg}`, i); }
        else { it.st = 'p'; it.retryAt = Date.now() + 30e3 * Math.pow(2, it.tries); logp(st, 'retry', `Temporary error for ${rc.to}, retry ${it.tries}/2 in ${Math.round(30 * Math.pow(2, it.tries))}s — ${msg}`, i); }
      }
      st.next = fitWindow(Date.now() + nextGap(m.pace), m.pace);
      await S.put(`camp:${c.id}:st`, st);
    }
    for (const c of camps) soonest = Math.min(soonest, c.st.next || Infinity);
    if (left() > 8e3) { try { log.checked = await checkReplies(x, acctMap, Date.now() + left() - 3e3); } catch (e) { console.error('replies', e.message); } }
  } catch (e) { console.error('tick loop', e.message); log.error = String(e.message).slice(0, 120); soonest = Math.min(soonest, Date.now() + 60e3);
  } finally { await lk.release(); }
  if (soonest < Date.now() + 5 * 60e3) await chain(); // keep the chain alive while a send is coming up soon
  return log;
}

/* ---------- replies & bounces (read the sending accounts' inboxes) ---------- */
async function checkReplies(x, acctMap, deadline) {
  const ids = [...new Set([...x.run, ...x.track.map(t => t.id)])]; if (!ids.length) return 0;
  const camps = []; for (const id of ids) { const [m, st, content] = await Promise.all([S.get(`camp:${id}:meta`), S.get(`camp:${id}:st`), S.get(`camp:${id}:content`)]); if (m && st && content) camps.push({ m, st, content, dirty: false }); }
  const byAcct = {}; for (const c of camps) c.st.items.forEach((it, i) => { if ((it.st === 's' || it.st === 'r') && it.acct) (byAcct[it.acct] = byAcct[it.acct] || []).push({ c, i, to: c.content.items[i].to, mid: it.mid, at: it.sentAt }); });
  let n = 0;
  for (const [aid, sent] of Object.entries(byAcct)) {
    if (Date.now() > deadline) break; const a = acctMap[aid]; if (!a || !a.imap) continue;
    const ast = (await S.get('acst:' + aid)) || { lastUid: 0, lastCheck: 0 }; if (Date.now() - ast.lastCheck < (process.env.MAIL_DEV ? 0 : 8 * 60e3)) continue;
    const c = A.imapClient(a); const kill = setTimeout(() => { try { c.close(); } catch {} }, Math.max(5e3, Math.min(25e3, deadline - Date.now())));
    try {
      await c.connect(); const lock = await c.getMailboxLock('INBOX', { readOnly: true });
      try {
        const since = new Date(Math.min(...sent.map(s => s.at || Date.now())) - 864e5);
        const uids = ast.lastUid ? await c.search({ uid: `${ast.lastUid + 1}:*` }, { uid: true }) : await c.search({ since }, { uid: true });
        const fresh = (uids || []).filter(u => u > ast.lastUid).slice(-300); const byTo = new Map(sent.map(s => [s.to, s])); const byMid = new Map(sent.filter(s => s.mid).map(s => [s.mid, s]));
        const bnc = [], repUids = [];
        if (fresh.length) for await (const msg of c.fetch(fresh.join(','), { uid: true, envelope: true, internalDate: true, headers: ['in-reply-to', 'references'] }, { uid: true })) {
          ast.lastUid = Math.max(ast.lastUid, msg.uid); if (!msg.envelope) msg.envelope = {}; const from = ((msg.envelope.from || [])[0] || {}).address || ''; const hdr = (msg.headers || '').toString();
          if (/mailer-daemon|postmaster/i.test(from) || /undeliver|delivery status|returned mail|failure notice|delivery failure/i.test(msg.envelope.subject || '')) { bnc.push(msg.uid); continue; }
          const hit = [...hdr.matchAll(/<[^>]+>/g)].map(mm => byMid.get(mm[0])).find(Boolean) || (b => b && +new Date(msg.internalDate || msg.envelope.date || 0) >= (b.at || 0) - 60e3 ? b : null)(byTo.get(from.toLowerCase())); // same sender only counts if it arrived after our email
          if (hit && !hit.c.st.items[hit.i].rep) { const it = hit.c.st.items[hit.i]; it.rep = Date.now(); it.st = 'r'; it.rs = String(msg.envelope.subject || '').slice(0, 200); repUids.push([msg.uid, it]); hit.c.dirty = true; logp(hit.c.st, 'reply', 'Reply from ' + from, hit.i); }
        }
        for (const [u, it] of repUids.slice(0, 40)) { const mm = await c.fetchOne(String(u), { source: true }, { uid: true }).catch(() => null); if (mm && mm.source) { try { const { simpleParser } = await import('mailparser'); const pm = await simpleParser(mm.source); it.rx = String(pm.text || '').split(/\n\s*(?:On .+wrote:|-{2,}\s*Original Message|From: )/)[0].replace(/\s+/g, ' ').trim().slice(0, 400); } catch {} } }
        for (const u of bnc.slice(0, 40)) { // read bounce bodies after the listing finished (one command at a time)
          const m = await c.fetchOne(String(u), { source: true }, { uid: true }).catch(() => null); const src = m && m.source ? m.source.toString().toLowerCase().slice(0, 60000) : '';
          const b = sent.find(s => src.includes(s.to) || (s.mid && src.includes(s.mid.toLowerCase()))); if (b && !b.c.st.items[b.i].bnc) { b.c.st.items[b.i].bnc = Date.now(); b.c.dirty = true; logp(b.c.st, 'fail', 'Bounced: ' + b.to, b.i); }
        }
        if (!ast.lastUid) ast.lastUid = (c.mailbox && c.mailbox.uidNext ? c.mailbox.uidNext - 1 : 0);
      } finally { lock.release(); }
      n++;
    } catch {} finally { clearTimeout(kill); try { await c.logout(); } catch {} }
    ast.lastCheck = Date.now(); await S.put('acst:' + aid, ast);
  }
  for (const c of camps) if (c.dirty) await S.put(`camp:${c.m.id}:st`, c.st);
  return n;
}

/* ---------- public tracking endpoints ---------- */
export async function track(kind, k) { const t = untok(k); if (!t) return false; await S.add(`ev:${t.c}:${t.i}:${kind}`, { at: Date.now() }); return true; }
export async function unsubscribe(k) {
  const t = untok(k); if (!t) return false; const content = await S.get(`camp:${t.c}:content`); const x = content && content.items[t.i]; if (!x) return false;
  await S.put('unsub:' + ehash(x.to), { at: Date.now(), e: x.to });
  const st = await S.get(`camp:${t.c}:st`); if (st && st.items[t.i] && st.items[t.i].st === 'p') { st.items[t.i].st = 'x'; await S.put(`camp:${t.c}:st`, st); }
  return true;
}
export { ehash };
