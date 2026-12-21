// Wakes the Telebuck Send worker a few times a day (Vercel Cron). The worker only sends what is due,
// then keeps itself running while sends are coming up, so extra wake-ups are harmless.
export default async function handler(req, res) {
  let out = {};
  try {
    const r = await fetch('https://send.telebuck.com/api/mail/?a=tick', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
    out = { status: r.status, body: (await r.text()).slice(0, 300) };
  } catch (e) { out = { error: String(e.message || e) }; }
  res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(out));
}
