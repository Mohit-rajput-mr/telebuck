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

/* ---------- random time distribution ---------- */
// local time = UTC + tzOff minutes. Window: allowed weekdays + from..to (minutes since midnight).
const local = (t, off) => new Date(t + off * 60e3);
const dayKey = (t, off) => local(t, off).toISOString().slice(0, 10);
function fit(t, sc) {
  const jit = Math.min(sc.gapMax * 60e3, (sc.to - sc.from) * 30e3);
  for (let n = 0; n < 30; n++) {
    const L = local(t, sc.tzOff), dow = L.getUTCDay(), m = L.getUTCHours() * 60 + L.getUTCMinutes();
    const mid = t - (m * 60e3 + L.getUTCSeconds() * 1e3 + L.getUTCMilliseconds());
    if (sc.days.includes(dow)) { if (m >= sc.from && m < sc.to) return t; if (m < sc.from) return mid + sc.from * 60e3 + rnd(0, jit); }
    t = mid + 864e5 + sc.from * 60e3 + rnd(0, jit);
  }
  return t;
}
async function dayCounts(ids, off) { const today = dayKey(Date.now(), off), m = {}; await Promise.all(ids.map(async id => { const c = await S.get(`cnt:${id}:${today}`); m[id] = { [today]: c ? c.n : 0 }; })); return m; }
function scheduleItems(st, idxs, meta, accts, counts, start) {
  const sc = meta.sched; let t = Math.max(start, Date.now()) + (process.env.MAIL_DEV ? 0 : rnd(10e3, 90e3)); let rr = Math.floor(Math.random() * accts.length);
  const order = meta.random ? [...idxs].sort(() => Math.random() - 0.5) : idxs;
  for (const i of order) {
    t = fit(t, sc);
    let pick = null;
    for (let guard = 0; guard < 60 && !pick; guard++) {
      const dk = dayKey(t, sc.tzOff);
      for (let k = 0; k < accts.length; k++) { const a = accts[(rr + k) % accts.length]; const c = (counts[a.id] = counts[a.id] || {}); if ((c[dk] || 0) < a.daily) { pick = a; rr = (rr + k + 1) % accts.length; c[dk] = (c[dk] || 0) + 1; break; } }
      if (!pick) { const L = local(t, sc.tzOff); t = fit(t - (L.getUTCHours() * 3600e3 + L.getUTCMinutes() * 60e3) + 864e5, sc); }
    }
    st.items[i].at = Math.round(t); st.items[i].acct = pick ? pick.id : accts[0].id; st.items[i].st = 'q';
    t += rnd(sc.gapMin * 60e3, sc.gapMax * 60e3);
  }
}

/* ---------- index of live campaigns ---------- */
async function idx() { return (await S.get('idx')) || { run: [], track: [] }; }
async function setIdx(f) { const x = await idx(); f(x); x.run = [...new Set(x.run)]; x.track = x.track.filter(t => t.until > Date.now()); await S.put('idx', x); }

/* ---------- campaigns ---------- */
function cleanSched(s = {}) {
  const hm = v => { const [h, m] = String(v || '').split(':').map(Number); return Math.max(0, Math.min(1440, (h || 0) * 60 + (m || 0))); };
  const days = (Array.isArray(s.days) ? s.days : [1, 2, 3, 4, 5]).map(Number).filter(d => d >= 0 && d <= 6);
  let gapMin = Math.max(0.5, Math.min(600, Number(s.gapMin) || 3)), gapMax = Math.max(gapMin, Math.min(1440, Number(s.gapMax) || 9));
  const from = hm(s.from || '10:00'), to = hm(s.to || '18:00');
  if (to <= from) throw E('Sending hours: "to" must be after "from".'); if (!days.length) throw E('Pick at least one sending day.');
  return { tzOff: Number.isFinite(Number(s.tzOff)) ? Number(s.tzOff) : 330, days, from, to, gapMin, gapMax, start: Number(s.start) || Date.now() };
}
export async function launch(b) {
  const items = (b.items || []).filter(x => !x.skip);
  if (!items.length) throw E('No emails to send — every row has an error.');
  if (items.length > 2000) throw E('Up to 2,000 emails per campaign.');
  const all = await A.list(); const accts = all.filter(a => (b.accounts || []).includes(a.id)); if (!accts.length) throw E('Choose at least one sending account.');
  const id = rand(7), sched = cleanSched(b.sched);
  const meta = { id, name: String(b.name || 'Campaign').slice(0, 120), status: 'running', accounts: accts.map(a => a.id), sched, random: b.random !== false, track: { open: b.trackOpen !== false, click: b.trackClick !== false }, unsub: b.unsub !== false, sig: b.sig !== false, createdAt: Date.now(), total: items.length };
  const content = { items: items.map(x => ({ to: String(x.to).trim().toLowerCase(), name: String(x.name || '').slice(0, 120), subject: String(x.subject || '').slice(0, 300), body: String(x.body || '').slice(0, 60000), files: (x.files || []).slice(0, 10) })) };
  const st = { items: content.items.map(() => ({ st: 'q', at: 0, acct: '' })) };
  scheduleItems(st, st.items.map((_, i) => i), meta, accts, await dayCounts(accts.map(a => a.id), sched.tzOff), sched.start);
  await S.put(`camp:${id}:content`, content); await S.put(`camp:${id}:st`, st); await S.put(`camp:${id}:meta`, meta);
  await setIdx(x => { x.run.push(id); });
  return { id, first: Math.min(...st.items.map(x => x.at)), last: Math.max(...st.items.map(x => x.at)) };
}
async function metaOf(id) { const m = await S.get(`camp:${id}:meta`); if (!m) throw E('Campaign not found', 404); return m; }
async function waitLock() { for (let n = 0; n < 12; n++) { const lk = await S.lock('tick', 120e3); if (lk) return lk; await sleep(4500); } throw E('The sender is busy right now — try again in a few seconds.', 409); }
export async function control({ id, op }) {
  const m = await metaOf(id);
  if (op === 'pause') { if (m.status !== 'running') throw E('Only a running campaign can be paused.'); m.status = 'paused'; await S.put(`camp:${id}:meta`, m); await setIdx(x => { x.run = x.run.filter(c => c !== id); }); return { ok: true, status: m.status }; }
  if (op === 'cancel') { if (!['running', 'paused'].includes(m.status)) throw E('Nothing to cancel.'); m.status = 'cancelled'; await S.put(`camp:${id}:meta`, m); await setIdx(x => { x.run = x.run.filter(c => c !== id); x.track.push({ id, until: Date.now() + 14 * 864e5 }); }); return { ok: true, status: m.status }; }
  const lk = await waitLock();
  try {
    if (op === 'resume') {
      if (m.status !== 'paused') throw E('Only a paused campaign can be resumed.');
      const st = await S.get(`camp:${id}:st`); const accts = (await A.list()).filter(a => m.accounts.includes(a.id)); if (!accts.length) throw E('Its sending accounts were removed. Add an account first.');
      const left = st.items.map((x, i) => x.st === 'q' || x.st === 'w' ? i : -1).filter(i => i >= 0); m.accounts = accts.map(a => a.id); delete m.note;
      scheduleItems(st, left, m, accts, await dayCounts(m.accounts, m.sched.tzOff), Date.now()); await S.put(`camp:${id}:st`, st);
      m.status = 'running'; await S.put(`camp:${id}:meta`, m); await setIdx(x => { x.run.push(id); }); return { ok: true, status: m.status };
    }
    if (op === 'delete') {
      if (m.status === 'running') throw E('Pause or cancel it first.');
      await S.remove(`camp:${id}:`, false); await S.remove(`ev:${id}:`, false);
      await setIdx(x => { x.run = x.run.filter(c => c !== id); x.track = x.track.filter(t => t.id !== id); }); return { ok: true, deleted: true };
    }
    throw E('Unknown action');
  } finally { await lk.release(); }
}
async function events(id) { const ks = await S.keys(`ev:${id}:`); const o = new Map(), c = new Map(); for (const k of ks) { const [, , i, t] = k.split(':'); const mp = t === 'o' ? o : c; mp.set(Number(i), (mp.get(Number(i)) || 0) + 1); } return { o, c }; }
// keys() returns unique keys; count each event type once per item, plus keep separate counter docs for totals
function summary(m, st, ev) {
  const s = { total: st.items.length, queued: 0, sent: 0, failed: 0, bounced: 0, replied: 0, opened: ev.o.size, clicked: ev.c.size, cancelled: 0, next: 0, last: 0 };
  for (const x of st.items) { if (x.st === 'q' && m.status === 'cancelled') s.cancelled++; else if (x.st === 'q') { s.queued++; if (!s.next || x.at < s.next) s.next = x.at; if (x.at > s.last) s.last = x.at; } else if (x.st === 's' || x.st === 'r') s.sent++; else if (x.st === 'f') s.failed++; else if (x.st === 'x') s.cancelled++; if (x.bnc) s.bounced++; if (x.rep) s.replied++; }
  return s;
}
export async function campaigns() {
  const ks = (await S.keys('camp:')).filter(k => k.endsWith(':meta'));
  const out = await Promise.all(ks.map(async k => { const id = k.split(':')[1]; const [m, st, ev] = await Promise.all([S.get(k), S.get(`camp:${id}:st`), events(id)]); return m && st ? { ...m, stats: summary(m, st, ev) } : null; }));
  return out.filter(Boolean).sort((a, b) => b.createdAt - a.createdAt);
}
export async function campaign({ id }) {
  const [m, st, content, ev] = await Promise.all([metaOf(id), S.get(`camp:${id}:st`), S.get(`camp:${id}:content`), events(id)]);
  const accts = Object.fromEntries((await A.list()).map(a => [a.id, a.email]));
  return { ...m, stats: summary(m, st, ev), rows: content.items.map((x, i) => ({ i, to: x.to, name: x.name, subject: x.subject, files: x.files.length, ...st.items[i], from: accts[st.items[i].acct] || '', opens: ev.o.get(i) || 0, clicks: ev.c.get(i) || 0 })) };
}
export async function preview({ id, i }) { const content = await S.get(`camp:${id}:content`); const x = content && content.items[i | 0]; if (!x) throw E('Not found', 404); const s = await getSettings().catch(() => ({})); return { to: x.to, subject: x.subject, html: (isHtml(x.body) ? x.body : textToHtml(x.body)) + (s && s.sigOn !== false ? sigHtml(s, '') : '') }; }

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

/* ---------- the scheduler tick (called every few minutes + while the dashboard is open) ---------- */
export async function tick(budget = 48e3) {
  const t0 = Date.now(), log = { sent: 0, failed: 0, rescheduled: 0, checked: 0 };
  const lk = await S.lock('tick', 120e3); if (!lk) return { busy: true };
  try {
    const x = await idx(); const settings = await getSettings().catch(() => ({}));
    const acctMap = Object.fromEntries((await A.list()).map(a => [a.id, a]));
    for (const id of x.run) {
      if (Date.now() - t0 > budget) break;
      const m = await S.get(`camp:${id}:meta`); if (!m || m.status !== 'running') continue;
      const st = await S.get(`camp:${id}:st`); let content = null;
      const due = st.items.map((it, i) => ({ it, i })).filter(o => o.it.st === 'q' && o.it.at <= Date.now()).sort((a, b) => a.it.at - b.it.at);
      for (let n = 0; n < due.length; n++) {
        if (Date.now() - t0 > budget - 15e3) break;
        const { it, i } = due[n]; const dk = dayKey(Date.now(), m.sched.tzOff);
        // inside the window and under the account's daily cap?
        const L = local(Date.now(), m.sched.tzOff), mins = L.getUTCHours() * 60 + L.getUTCMinutes();
        const inWin = m.sched.days.includes(L.getUTCDay()) && mins >= m.sched.from && mins < m.sched.to + 30;
        let a = acctMap[it.acct]; const cnt = async id => ((await S.get(`cnt:${id}:${dk}`)) || { n: 0 }).n;
        if (a && (await cnt(a.id)) >= a.daily) a = null;
        if (!a) for (const id2 of m.accounts) { const b = acctMap[id2]; if (b && (await cnt(b.id)) < b.daily) { a = b; break; } }
        if (!a || !inWin) { // push to the next window with fresh randomness
          const left = st.items.map((q, j) => q.st === 'q' ? j : -1).filter(j => j >= 0); const accts = m.accounts.map(id2 => acctMap[id2]).filter(Boolean);
          if (!accts.length) { m.status = 'paused'; m.note = 'No sending account available'; await S.put(`camp:${id}:meta`, m); break; }
          const counts = await dayCounts(m.accounts, m.sched.tzOff); if (!a) for (const q of accts) counts[q.id][dk] = q.daily;
          scheduleItems(st, left, m, accts, counts, Date.now()); log.rescheduled += left.length; await S.put(`camp:${id}:st`, st); break;
        }
        const fresh = await S.get(`camp:${id}:meta`); if (!fresh || fresh.status !== 'running') break; // paused / cancelled from the dashboard
        content = content || await S.get(`camp:${id}:content`);
        it.st = 'w'; it.acct = a.id; await S.put(`camp:${id}:st`, st); // 'sending' marker: never resend after a crash
        try {
          const opts = await buildMail(m, content.items[i], i, a, settings, false);
          const info = await A.transport(a).sendMail(opts);
          it.st = 's'; it.sentAt = Date.now(); it.mid = opts.messageId; it.resp = String(info.response || '').slice(0, 120); log.sent++;
          const c = (await S.get(`cnt:${a.id}:${dk}`)) || { n: 0 }; c.n++; await S.put(`cnt:${a.id}:${dk}`, c);
          saveSent(a, opts).catch(() => {});
        } catch (e) {
          const perm = e.responseCode >= 500 && e.responseCode < 600 && e.responseCode !== 535;
          it.tries = (it.tries || 0) + 1; it.err = String(e.response || e.message || 'Send failed').slice(0, 200);
          if (e.code === 'EAUTH' || e.responseCode === 535) { it.st = 'q'; it.at = Date.now() + 30 * 60e3; m.status = 'paused'; m.note = `${a.email}: password rejected — reconnect the account, then resume.`; await S.put(`camp:${id}:meta`, m); await S.put(`camp:${id}:st`, st); break; }
          if (perm || it.tries >= 3) { it.st = 'f'; log.failed++; } else { it.st = 'q'; it.at = Date.now() + rnd(10, 25) * 60e3; }
        }
        await S.put(`camp:${id}:st`, st);
        const nextDue = due[n + 1]; if (nextDue) await sleep(Math.min(rnd(15e3, 40e3), Math.max(0, budget - 15e3 - (Date.now() - t0)))); // spread back-to-back sends
      }
      if (!st.items.some(q => q.st === 'q' || q.st === 'w')) { m.status = 'done'; m.doneAt = Date.now(); await S.put(`camp:${id}:meta`, m); await setIdx(y => { y.run = y.run.filter(c => c !== id); y.track.push({ id, until: Date.now() + 14 * 864e5 }); }); }
    }
    if (Date.now() - t0 < budget - 10e3) log.checked = await checkReplies(x, acctMap, t0 + budget - 3e3);
  } finally { await lk.release(); }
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
        const bnc = [];
        if (fresh.length) for await (const msg of c.fetch(fresh.join(','), { uid: true, envelope: true, headers: ['in-reply-to', 'references'] }, { uid: true })) {
          ast.lastUid = Math.max(ast.lastUid, msg.uid); const from = ((msg.envelope.from || [])[0] || {}).address || ''; const hdr = (msg.headers || '').toString();
          if (/mailer-daemon|postmaster/i.test(from) || /undeliver|delivery status|returned mail|failure notice|delivery failure/i.test(msg.envelope.subject || '')) { bnc.push(msg.uid); continue; }
          const hit = [...hdr.matchAll(/<[^>]+>/g)].map(mm => byMid.get(mm[0])).find(Boolean) || byTo.get(from.toLowerCase());
          if (hit && !hit.c.st.items[hit.i].rep) { hit.c.st.items[hit.i].rep = Date.now(); hit.c.st.items[hit.i].st = 'r'; hit.c.dirty = true; }
        }
        for (const u of bnc.slice(0, 40)) { // read bounce bodies after the listing finished (one command at a time)
          const m = await c.fetchOne(String(u), { source: true }, { uid: true }).catch(() => null); const src = m && m.source ? m.source.toString().toLowerCase().slice(0, 60000) : '';
          const b = sent.find(s => src.includes(s.to) || (s.mid && src.includes(s.mid.toLowerCase()))); if (b && !b.c.st.items[b.i].bnc) { b.c.st.items[b.i].bnc = Date.now(); b.c.dirty = true; }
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
  await S.put('unsub:' + ehash(x.to), { at: Date.now() });
  const st = await S.get(`camp:${t.c}:st`); if (st && st.items[t.i] && st.items[t.i].st === 'q') { st.items[t.i].st = 'x'; await S.put(`camp:${t.c}:st`, st); }
  return true;
}
export { ehash };
