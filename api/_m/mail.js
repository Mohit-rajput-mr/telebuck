// Telebuck Mail — mailbox operations over IMAP/SMTP.
import { simpleParser } from 'mailparser';
import MailComposer from 'nodemailer/lib/mail-composer/index.js';
import { ENV, SEC, imap, withBox, smtp, rand } from './core.js';

const PAGE = 40;
const ROLE = { '\\Inbox': 'inbox', '\\Sent': 'sent', '\\Drafts': 'drafts', '\\Trash': 'trash', '\\Junk': 'junk', '\\Archive': 'archive', '\\Flagged': 'flagged', '\\All': 'all' };
const GUESS = [[/^inbox$/i, 'inbox'], [/sent/i, 'sent'], [/draft/i, 'drafts'], [/trash|deleted|bin/i, 'trash'], [/junk|spam/i, 'junk'], [/archive/i, 'archive']];
const ORDER = ['inbox', 'drafts', 'sent', 'archive', 'junk', 'trash'];

let folderCache = null, folderAt = 0;
async function folderList(fresh) {
  if (!fresh && folderCache && Date.now() - folderAt < 60000) return folderCache;
  const c = await imap(); const l = await c.list();
  const HIDE = [SEC, 'Telebuck-Outreach']; const out = l.filter(b => !HIDE.some(h => b.path === h || b.name === h || String(b.path).endsWith(h)) && !(b.flags && b.flags.has('\\Noselect'))).map(b => {
    let role = ROLE[b.specialUse] || ''; if (!role) for (const [re, r] of GUESS) if (re.test(b.name)) { role = r; break; }
    return { path: b.path, name: role ? role[0].toUpperCase() + role.slice(1) : b.name, role, delim: b.delimiter };
  });
  // de-duplicate roles (keep the special-use one first)
  const seen = new Set(); for (const f of out) { if (f.role && seen.has(f.role)) f.role = ''; else if (f.role) seen.add(f.role); if (!f.role) f.name = f.path.split(f.delim || '.').pop(); }
  out.sort((a, b) => (ORDER.indexOf(a.role) + 1 || 99) - (ORDER.indexOf(b.role) + 1 || 99) || a.name.localeCompare(b.name));
  folderCache = out; folderAt = Date.now(); return out;
}
export async function roleFolder(role, create) {
  let f = (await folderList()).find(x => x.role === role);
  if (!f && create) { const c = await imap(); const name = role[0].toUpperCase() + role.slice(1); try { await c.mailboxCreate(name); } catch {} f = (await folderList(true)).find(x => x.role === role || x.path === name); }
  return f && f.path;
}
const okFolder = async p => { const l = await folderList(); if (!l.some(f => f.path === p)) throw Object.assign(new Error('Unknown folder'), { code: 400 }); return p; };

export async function folders() {
  const c = await imap(); const l = await folderList(true);
  await Promise.all(l.map(async f => { try { const s = await c.status(f.path, { messages: true, unseen: true }); f.total = s.messages || 0; f.unseen = s.unseen || 0; } catch { f.total = f.unseen = 0; } }));
  return { folders: l, me: ENV.user };
}

const addr = a => (a || []).map(x => ({ name: x.name || '', address: x.address || '' }));
const hasAtt = bs => { let r = false; const walk = n => { if (!n || r) return; if (n.disposition === 'attachment' || (n.disposition === 'inline' && n.dispositionParameters && n.dispositionParameters.filename && !/^text\//.test(n.type))) r = true; (n.childNodes || []).forEach(walk); }; walk(bs); return r; };
async function preview(src) {
  try { const m = await simpleParser(src, { skipHtmlToText: false, skipTextLinks: true, skipImageLinks: true, maxHtmlLengthToParse: 20000 });
    return String(m.text || String(m.html || '').replace(/<style[^]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ')).replace(/\s+/g, ' ').trim().slice(0, 160); } catch { return ''; }
}

export async function list({ folder, page = 0, q = '', filter = '' }) {
  folder = await okFolder(folder);
  return withBox(folder, async c => {
    const total = c.mailbox.exists || 0;
    let crit = null;
    if (q) crit = { or: [{ subject: q }, { from: q }, { to: q }, { body: q }] };
    if (filter === 'unread') crit = { ...(crit || {}), seen: false };
    if (filter === 'flagged') crit = { ...(crit || {}), flagged: true };
    let uids = null, count = total;
    if (crit) { uids = (await c.search(crit, { uid: true })) || []; uids.sort((a, b) => b - a); count = uids.length; uids = uids.slice(page * PAGE, page * PAGE + PAGE); if (!uids.length) return { items: [], count, page, pages: Math.ceil(count / PAGE) }; }
    if (!crit && !total) return { items: [], count: 0, page, pages: 0 };
    const range = crit ? uids.join(',') : `${Math.max(1, total - (page + 1) * PAGE + 1)}:${Math.max(1, total - page * PAGE)}`;
    const raw = [];
    for await (const m of c.fetch(range, { uid: true, flags: true, envelope: true, internalDate: true, size: true, bodyStructure: true, source: { maxLength: 6000 } }, { uid: !!crit })) raw.push(m);
    const items = await Promise.all(raw.map(async m => ({
      uid: m.uid, subject: m.envelope.subject || '', from: addr(m.envelope.from), to: addr(m.envelope.to), date: m.internalDate || m.envelope.date,
      seen: m.flags.has('\\Seen'), flagged: m.flags.has('\\Flagged'), answered: m.flags.has('\\Answered'), draft: m.flags.has('\\Draft'),
      att: hasAtt(m.bodyStructure), size: m.size, snippet: await preview(m.source)
    })));
    items.sort((a, b) => b.uid - a.uid);
    return { items, count, page, pages: Math.ceil(count / PAGE) };
  });
}

async function parsed(folder, uid) {
  return withBox(folder, async c => { const m = await c.fetchOne(String(uid), { source: true, flags: true, uid: true }, { uid: true }); if (!m) throw Object.assign(new Error('Message not found'), { code: 404 }); return { m, p: await simpleParser(m.source) }; });
}
export async function read({ folder, uid, peek }) {
  folder = await okFolder(folder);
  const { m, p } = await parsed(folder, uid);
  if (!peek && !m.flags.has('\\Seen')) await withBox(folder, c => c.messageFlagsAdd(String(uid), ['\\Seen'], { uid: true }));
  let html = p.html || '';
  const atts = (p.attachments || []).map((a, i) => ({ i, name: a.filename || `attachment-${i + 1}`, type: a.contentType, size: a.size, cid: a.cid || '', inline: a.contentDisposition === 'inline' && !!a.cid }));
  if (html) (p.attachments || []).forEach(a => { if (a.cid && a.size < 1.5e6) html = html.split('cid:' + a.cid).join(`data:${a.contentType};base64,${a.content.toString('base64')}`); });
  const ad = x => x ? addr(x.value) : [];
  return {
    uid, folder, subject: p.subject || '', from: ad(p.from), to: ad(p.to), cc: ad(p.cc), replyTo: ad(p.replyTo), date: p.date || m.internalDate,
    messageId: p.messageId || '', references: [].concat(p.references || []), html, text: p.text || '',
    flagged: m.flags.has('\\Flagged'), atts: atts.filter(a => !a.inline || !html.includes('data:'))
  };
}
export async function attachment({ folder, uid, i }) {
  folder = await okFolder(folder); const { p } = await parsed(folder, uid); const a = (p.attachments || [])[Number(i)];
  if (!a) throw Object.assign(new Error('Attachment not found'), { code: 404 }); return a;
}
export async function flag({ folder, uids, flag, on }) {
  folder = await okFolder(folder); const F = { seen: '\\Seen', flagged: '\\Flagged' }[flag]; if (!F || !Array.isArray(uids) || !uids.length) throw Object.assign(new Error('Bad request'), { code: 400 });
  await withBox(folder, c => on ? c.messageFlagsAdd(uids.join(','), [F], { uid: true }) : c.messageFlagsRemove(uids.join(','), [F], { uid: true })); return { ok: true };
}
export async function move({ folder, uids, to }) {
  folder = await okFolder(folder); if (!Array.isArray(uids) || !uids.length) throw Object.assign(new Error('Bad request'), { code: 400 });
  const dest = ['trash', 'archive', 'junk', 'inbox'].includes(to) ? await roleFolder(to, to === 'archive') : await okFolder(to);
  if (!dest) throw Object.assign(new Error('Folder not available'), { code: 400 });
  await withBox(folder, c => c.messageMove(uids.join(','), dest, { uid: true })); return { ok: true, to: dest };
}
export async function remove({ folder, uids }) {
  folder = await okFolder(folder); const trash = await roleFolder('trash');
  if (folder !== trash && trash) return move({ folder, uids, to: 'trash' });
  await withBox(folder, c => c.messageDelete(uids.join(','), { uid: true })); return { ok: true };
}
export async function poll({ since = 0 }) {
  const c = await imap(); const inbox = await roleFolder('inbox') || 'INBOX';
  try { await c.noop(); } catch {} // refresh this long-lived connection's view so new mail shows at once
  const s = await c.status(inbox, { uidNext: true, unseen: true, messages: true });
  let fresh = [];
  if (since && s.uidNext > since) await withBox(inbox, async c2 => { for await (const m of c2.fetch(`${since}:*`, { uid: true, envelope: true }, { uid: true })) if (m.uid >= since) fresh.push({ uid: m.uid, subject: m.envelope.subject || '', from: addr(m.envelope.from) }); }, true);
  return { uidNext: s.uidNext, unseen: s.unseen, messages: s.messages, fresh: fresh.slice(-10) };
}

/* ---------- compose ---------- */
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function letterhead(inner, opt = {}) {
  const logo = `${ENV.site}/assets/brand/logo-dark.png`;
  return `<!doctype html><html><body style="margin:0;padding:0;background:#f4f4f6"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f6;padding:24px 0"><tr><td align="center">
<table role="presentation" width="640" cellpadding="0" cellspacing="0" style="max-width:640px;width:100%;background:#ffffff;overflow:hidden;border-radius:4px;font-family:Arial,Helvetica,sans-serif;color:#1b1b1f">
<tr><td style="height:5px;background:#6028F0"></td></tr>
<tr><td style="padding:22px 32px 14px;border-bottom:1px solid #eee"><a href="${ENV.site}" style="text-decoration:none"><img src="${logo}" alt="Telebuck" width="168" style="display:block;width:168px;height:auto;border:0"></a></td></tr>
<tr><td style="padding:26px 32px 8px;font-size:15px;line-height:1.6">${inner}</td></tr>
<tr><td style="padding:18px 32px 22px;border-top:1px solid #eee;font-size:12px;color:#777;line-height:1.6"><a href="${ENV.site}" style="text-decoration:none;display:inline-block;margin-bottom:8px"><img src="${ENV.site}/assets/brand/mark.png" alt="Telebuck" width="26" height="26" style="display:block;width:26px;height:26px;border:0"></a>${opt.footer || 'Telebuck · Websites, ERP, CRM, internal tools &amp; mobile apps'}<br><a href="${ENV.site}" style="color:#6028F0;text-decoration:none">telebuck.com</a> · <a href="mailto:${ENV.user}" style="color:#6028F0;text-decoration:none">${ENV.user}</a></td></tr>
</table></td></tr></table></body></html>`;
}
const norm = v => (Array.isArray(v) ? v : String(v || '').split(/[,;]/)).map(s => String(s).trim()).filter(Boolean);
const valid = a => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(a.replace(/^.*<([^>]+)>$/, '$1'));

function buildMail(b, settings) {
  const to = norm(b.to), cc = norm(b.cc), bcc = norm(b.bcc);
  if (!b.draft && !to.length && !cc.length && !bcc.length) throw Object.assign(new Error('Add at least one recipient.'), { code: 400 });
  const bad = [...to, ...cc, ...bcc].find(a => !valid(a)); if (bad) throw Object.assign(new Error(`"${bad}" is not a valid address.`), { code: 400 });
  if (to.length + cc.length + bcc.length > 50) throw Object.assign(new Error('Too many recipients (max 50).'), { code: 400 });
  let body = String(b.html || '').slice(0, 2e6);
  const html = b.brand ? letterhead(body, { footer: settings.footer ? esc(settings.footer) : '' }) : `<!doctype html><html><body style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.55;color:#1b1b1f">${body}</body></html>`;
  const attachments = (Array.isArray(b.attachments) ? b.attachments : []).slice(0, 20).map(a => ({ filename: String(a.name || 'file').slice(0, 150), contentType: String(a.type || 'application/octet-stream'), content: Buffer.from(String(a.data || ''), 'base64') }));
  const messageId = `<${rand(12)}@telebuck.com>`;
  return {
    from: { name: settings.name || ENV.name, address: ENV.user }, to, cc, bcc, subject: String(b.subject || '').slice(0, 300), html, text: String(b.text || '').slice(0, 2e5) || undefined,
    attachments, messageId, inReplyTo: b.inReplyTo || undefined, references: b.references && b.references.length ? b.references : undefined, date: new Date()
  };
}
const raw = opts => new Promise((ok, no) => new MailComposer(opts).compile().build((e, m) => e ? no(e) : ok(m)));
export async function send(b, settings) {
  const opts = buildMail(b, settings);
  await smtp().sendMail(opts);
  try { const sent = await roleFolder('sent', true); if (sent) { const c = await imap(); await c.append(sent, await raw({ ...opts, bcc: opts.bcc }), ['\\Seen']); } } catch {}
  if (b.answer && b.answer.folder && b.answer.uid) { try { await withBox(b.answer.folder, c => c.messageFlagsAdd(String(b.answer.uid), ['\\Answered'], { uid: true })); } catch {} }
  if (b.draftUid) { try { const d = await roleFolder('drafts'); if (d) await withBox(d, c => c.messageDelete(String(b.draftUid), { uid: true })); } catch {} }
  return { ok: true };
}
export async function saveDraft(b, settings) {
  const opts = buildMail({ ...b, draft: true, brand: false }, settings);
  const d = await roleFolder('drafts', true); const c = await imap();
  const r = await c.append(d, await raw(opts), ['\\Seen', '\\Draft']);
  if (b.draftUid) { try { await withBox(d, c2 => c2.messageDelete(String(b.draftUid), { uid: true })); } catch {} }
  return { ok: true, uid: r && r.uid };
}
