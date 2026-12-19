// Telebuck Mail — security alerts to the owner's private inbox.
import { ENV, sign, smtp } from './core.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const freezeLink = host => `https://${host}/freeze?t=${sign({ k: 'fz', exp: Date.now() + 14 * 864e5 })}`;
export const unfreezeLink = (host, fid) => `https://${host}/unfreeze?t=${sign({ k: 'uf', fid, exp: Date.now() + 60 * 864e5 })}`;
const fmtT = t => new Date(t).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', hour12: true, day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' IST';
const btn = (href, label, bg) => `<a href="${href}" style="display:inline-block;background:${bg};color:#fff;text-decoration:none;font-weight:700;font-size:16px;padding:14px 28px;border-radius:4px;letter-spacing:.3px">${label}</a>`;
const shell = (title, color, inner) => `<!doctype html><html><body style="margin:0;background:#f2f3f7;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;color:#1b1b1f">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center"><table role="presentation" width="620" cellpadding="0" cellspacing="0" style="max-width:620px;width:100%;background:#fff;overflow:hidden;border-radius:4px">
<tr><td style="background:${color};padding:18px 26px;color:#fff;font-size:18px;font-weight:700">${title}</td></tr><tr><td style="padding:22px 26px;font-size:14px;line-height:1.6">${inner}</td></tr>
<tr><td style="padding:14px 26px;background:#fafafa;color:#888;font-size:12px"><img src="https://telebuck.com/assets/brand/logo-dark.png" alt="Telebuck" width="110" style="display:block;width:110px;height:auto;border:0;margin-bottom:6px">Telebuck Mail security · automated alert from ${esc(ENV.user)}</td></tr></table></td></tr></table></body></html>`;
const who = c => `<table style="font-size:13px;border-collapse:collapse;margin:6px 0 14px">${[['IP address', c.ip], ['Location', [c.city, c.region, c.country].filter(Boolean).join(', ') || 'Unknown'], ['Device / browser', c.ua], ['Screen · language · timezone', c.client || c.lang], ['Visitor ID', c.vid]].filter(r => r[1]).map(([k, v]) => `<tr><td style="padding:4px 14px 4px 0;color:#777;white-space:nowrap;vertical-align:top">${k}</td><td style="padding:4px 0;word-break:break-word"><b>${esc(v)}</b></td></tr>`).join('')}</table>`;

export async function sendAlert({ host, info, events, reason }) {
  if (!ENV.alertTo) return;
  const rows = (events || []).slice(-80).map(e => `<tr><td style="padding:6px 10px;border-bottom:1px solid #eee;color:#777;white-space:nowrap;font-size:12px;vertical-align:top">${esc(fmtT(e.t))}</td><td style="padding:6px 10px;border-bottom:1px solid #eee;font-size:13px">${esc(e.d)}${e.v != null ? ` <code style="background:#fff3e6;color:#b34700;padding:2px 6px;font-size:13px;word-break:break-all">${esc(e.v)}</code>` : ''}</td></tr>`).join('');
  const html = shell('⚠ Someone is trying to access mail.telebuck.com', '#d4380d', `
<p style="margin:0 0 10px">Someone is on your <b>Telebuck Mail</b> sign-in page${reason ? ` — <b>${esc(reason)}</b>` : ''}. Here are the visitor details and their most recent actions:</p>${who(info)}
<table style="width:100%;border-collapse:collapse;border:1px solid #eee;">${rows || '<tr><td style="padding:10px">Opened the page</td></tr>'}</table>
<p style="margin:22px 0 8px">If this wasn't you, freeze the whole mail system now. Nothing on mail.telebuck.com will load or work until you unfreeze it.</p>
<p style="margin:16px 0 6px">${btn(freezeLink(host), '❄ FREEZE mail.telebuck.com', '#1677ff')}</p>`);
  const text = `Someone is trying to access mail.telebuck.com${reason ? ' — ' + reason : ''}\nIP: ${info.ip}\nLocation: ${[info.city, info.region, info.country].filter(Boolean).join(', ')}\nBrowser: ${info.ua}\n\nRecent actions:\n${(events || []).map(e => `${fmtT(e.t)}  ${e.d}${e.v != null ? ': ' + e.v : ''}`).join('\n')}\n\nFREEZE: ${freezeLink(host)}`;
  await smtp().sendMail({ from: { name: 'Telebuck Security', address: ENV.user }, to: ENV.alertTo, subject: `⚠ Access attempt on mail.telebuck.com${info.ip ? ' from ' + info.ip : ''}`, html, text, priority: 'high' });
}
export async function sendLoginNotice({ host, info }) {
  if (!ENV.alertTo) return;
  await smtp().sendMail({ from: { name: 'Telebuck Security', address: ENV.user }, to: ENV.alertTo, subject: '✅ New sign-in to Telebuck Mail',
    html: shell('✅ New sign-in to Telebuck Mail', '#389e0d', `<p style="margin:0 0 10px">Someone signed in to <b>mail.telebuck.com</b> with the admin ID.</p>${who(info)}<p>If this wasn't you, freeze everything immediately:</p><p>${btn(freezeLink(host), '❄ FREEZE mail.telebuck.com', '#1677ff')}</p>`),
    text: `New sign-in from ${info.ip} (${info.ua}). Not you? Freeze: ${freezeLink(host)}` });
}
export async function sendFrozen({ host, info, fid }) {
  if (!ENV.alertTo) return;
  await smtp().sendMail({ from: { name: 'Telebuck Security', address: ENV.user }, to: ENV.alertTo, subject: '❄ mail.telebuck.com is FROZEN',
    html: shell('❄ mail.telebuck.com is now FROZEN', '#0958d9', `<p style="margin:0 0 10px">The whole Telebuck Mail system is locked. The page shows only the freeze screen, every API refuses requests, all signed-in browsers were logged out, and no mailbox code or data is served.</p>${who(info)}<p>It stays frozen until you click:</p><p>${btn(unfreezeLink(host, fid), '🔓 UNFREEZE mail.telebuck.com', '#389e0d')}</p><p style="color:#888;font-size:12px">Keep this email. The unfreeze link only works for this freeze and expires in 60 days.</p>`),
    text: `mail.telebuck.com is FROZEN. Unfreeze: ${unfreezeLink(host, fid)}` });
}
export async function sendUnfrozen({ host, info }) {
  if (!ENV.alertTo) return;
  await smtp().sendMail({ from: { name: 'Telebuck Security', address: ENV.user }, to: ENV.alertTo, subject: '🔓 mail.telebuck.com unfrozen',
    html: shell('🔓 mail.telebuck.com is active again', '#389e0d', `<p>The mail system was unfrozen. Every earlier session stays signed out; sign in again to continue.</p>${who(info)}<p>Freeze again any time:</p><p>${btn(freezeLink(host), '❄ FREEZE mail.telebuck.com', '#1677ff')}</p>`),
    text: `Unfrozen. Freeze again: ${freezeLink(host)}` });
}
