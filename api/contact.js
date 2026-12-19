// Vercel serverless function: contact form -> notify contact@telebuck.com + auto-reply to sender.
// Env: SMTP_PASS (required), SMTP_USER (default contact@telebuck.com), SMTP_HOST, SMTP_PORT.
import nodemailer from 'nodemailer';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clip = (s, n) => String(s ?? '').slice(0, n).trim();

export default async function handler(req, res) {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false, error: 'Method not allowed' }); }
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  b = b || {};
  if (b.website) return res.status(200).json({ ok: true }); // honeypot

  const f = {
    name: clip(b.name, 120), email: clip(b.email, 200), phone: clip(b.phone, 25), company: clip(b.company, 160), svc: clip(b.svc, 300),
    budget: clip(b.budget, 80), timeline: clip(b.timeline, 80), msg: clip(b.msg, 5000), page: clip(b.page, 300)
  };
  if (!f.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) return res.status(400).json({ ok: false, error: 'Please enter your name and a valid email.' });
  if (f.phone && (f.phone.replace(/\D/g, '').length < 7 || /[^0-9+()\-\s]/.test(f.phone))) return res.status(400).json({ ok: false, error: 'Please enter a valid phone number.' });
  if (!process.env.SMTP_PASS) return res.status(500).json({ ok: false, error: 'Mail is not configured yet.' });

  const user = process.env.SMTP_USER || 'contact@telebuck.com';
  const port = Number(process.env.SMTP_PORT || 465);
  const tx = nodemailer.createTransport({ host: process.env.SMTP_HOST || 'smtp.hostinger.com', port, secure: port === 465, auth: { user, pass: process.env.SMTP_PASS } });

  const rows = [['Name', f.name], ['Email', f.email], ['Phone', f.phone], ['Company', f.company], ['Services', f.svc], ['Budget', f.budget], ['Timeline', f.timeline], ['From page', f.page]]
    .filter(r => r[1]).map(([k, v]) => `<tr><td style="padding:6px 14px 6px 0;color:#666">${k}</td><td style="padding:6px 0"><b>${esc(v)}</b></td></tr>`).join('');
  const first = esc(f.name.split(' ')[0]);
  const wrap = inner => `<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:auto;color:#111"><div style="height:4px;background:#6028F0"></div><div style="padding:20px 4px 0"><a href="https://telebuck.com"><img src="https://telebuck.com/assets/brand/logo-dark.png" alt="Telebuck" width="150" style="display:block;width:150px;height:auto;border:0"></a></div><div style="padding:18px 4px 24px">${inner}</div><p style="color:#888;font-size:12px;border-top:1px solid #eee;padding-top:12px"><img src="https://telebuck.com/assets/brand/mark.png" alt="Telebuck" width="18" height="18" style="width:18px;height:18px;vertical-align:middle;border:0;margin-right:6px">Websites, ERP, CRM &amp; apps · <a href="https://telebuck.com" style="color:#6028F0">telebuck.com</a></p></div>`;

  try {
    await tx.sendMail({
      from: `"Telebuck Website" <${user}>`, to: user, replyTo: `"${f.name.replace(/"/g, '')}" <${f.email}>`,
      subject: `New enquiry: ${f.name}${f.svc ? ' — ' + f.svc : ''}`,
      text: `${rows.replace(/<[^>]+>/g, ' ')}\n\n${f.msg}`,
      html: wrap(`<h2 style="margin:0 0 14px">New website enquiry</h2><table style="font-size:14px">${rows}</table><p style="white-space:pre-wrap;background:#f6f6f4;padding:14px;">${esc(f.msg) || '<i>No message</i>'}</p><p style="color:#666;font-size:13px">Hit reply to answer ${first} directly.</p>`)
    });
    await tx.sendMail({
      from: `"Telebuck" <${user}>`, to: f.email, replyTo: user,
      subject: 'Thanks, we received your enquiry — Telebuck',
      text: `Hi ${f.name.split(' ')[0]},\n\nThanks for contacting Telebuck. We've received your enquiry${f.svc ? ' about ' + f.svc : ''} and will reply within 24 hours.${f.phone ? ' We may also call or WhatsApp you on ' + f.phone + '.' : ''}\nNeed us sooner? Call or WhatsApp +91 86684 21584.\n\nYour message:\n${f.msg}\n\n— Team Telebuck\ncontact@telebuck.com · telebuck.com`,
      html: wrap(`<h2 style="margin:0 0 14px">Thanks, ${first}! 👋</h2><p>We've received your enquiry${f.svc ? ' about <b>' + esc(f.svc) + '</b>' : ''} and our team will get back to you within <b>24 hours</b>.</p>${f.phone ? `<p>We may also call or WhatsApp you on <b>${esc(f.phone)}</b>.</p>` : ''}<p>Need us sooner? Call or WhatsApp <a href="tel:+918668421584" style="color:#6028F0"><b>+91 86684 21584</b></a>.</p>${f.msg ? `<p style="color:#666;font-size:13px;margin-bottom:4px">Your message</p><p style="white-space:pre-wrap;background:#f6f6f4;padding:14px;">${esc(f.msg)}</p>` : ''}<p>Just reply to this email if you'd like to add anything.</p><p>— Team Telebuck</p><p><img src="https://telebuck.com/assets/brand/logo-dark.png" alt="Telebuck" width="110" style="width:110px;height:auto;border:0"></p>`)
    });
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('contact mail failed:', e && e.message);
    return res.status(502).json({ ok: false, error: 'Could not send right now.' });
  }
}
