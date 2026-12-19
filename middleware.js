// Routes every request on the mail hosts to the Telebuck Mail function (runs before static files).
const MAIL_HOSTS = new Set(['mail.telebuck.com', 'telebuck-mail.vercel.app', 'send.telebuck.com']);
export const config = { matcher: '/((?!assets/).*)' };
export default function middleware(req) {
  const u = new URL(req.url);
  if (!MAIL_HOSTS.has(u.hostname) || u.pathname.startsWith('/api/')) return;
  const dest = new URL('/api/mail', u);
  u.searchParams.forEach((v, k) => dest.searchParams.set(k, v));
  dest.searchParams.set('p', u.pathname);
  return new Response(null, { headers: { 'x-middleware-rewrite': dest.toString() } });
}
