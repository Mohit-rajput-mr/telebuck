// Telebuck Mail — HTML documents. App code is only ever sent to a signed-in, unfrozen session.
import fs from 'node:fs';
import path from 'node:path';
const dir = path.join(process.cwd(), 'mailapp');
const cache = {};
export const file = f => cache[f] ?? (cache[f] = fs.readFileSync(path.join(dir, f), 'utf8'));
export const fileBuf = f => fs.readFileSync(path.join(dir, f));
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const head = (title, nonce, css) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex,nofollow,noarchive"><meta name="referrer" content="no-referrer"><meta name="theme-color" content="#0f1020"><title>${esc(title)}</title><link rel="icon" href="/_a/mark.png"><style nonce="${nonce}">${css}</style></head>`;

export const loginPage = (nonce, msg = '') => `${head('Telebuck Mail · Sign in', nonce, file('login.css'))}<body>
<div class="bg"><i></i><i></i><i></i></div>
<main class="card" role="main">
  <img class="logo" src="/_a/logo-light.svg" alt="Telebuck" width="190">
  <h1>Telebuck Mail</h1><p class="sub">Sign in to continue to <b>contact@telebuck.com</b></p>
  <form id="f" autocomplete="off" novalidate>
    <label><span>Login ID</span><input id="u" name="u" autocomplete="username" autocapitalize="none" spellcheck="false" required maxlength="80" data-field="Login ID"></label>
    <label><span>Password</span><div class="pw"><input id="p" name="p" type="password" autocomplete="current-password" required maxlength="200" data-field="Password"><button type="button" id="eye" aria-label="Show password" data-act="Show/hide password button"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" /><circle cx="12" cy="12" r="3" /></svg></button></div></label>
    <p id="err" class="err" role="alert">${esc(msg)}</p>
    <button class="go" id="go" type="submit" data-act="Sign in button">Sign in</button>
  </form>
  <p class="note">🔒 Private system. Every visit, click and keystroke on this page is recorded and reported to the owner.</p>
</main>
<script nonce="${nonce}">${file('login.js')}</script></body></html>`;

export const appPage = (nonce, boot) => `${head('Telebuck Mail', nonce, file('app.css'))}<body>
<div id="root"></div>
<script nonce="${nonce}">window.__TB=${JSON.stringify(boot).replace(/</g, '\\u003c')};</script>
<script nonce="${nonce}">${file('app.js')}</script></body></html>`;

export const frozenPage = (nonce, extra = '') => `${head('Telebuck Mail · Frozen', nonce, file('frozen.css'))}<body>
<canvas id="snow"></canvas><div class="frost"></div>
<main class="ice"><div class="flake">❄</div><h1>System frozen</h1><p>mail.telebuck.com has been locked by its owner.<br>Nothing here is accessible until it is unfrozen.</p>${extra}</main>
<script nonce="${nonce}">${file('frozen.js')}</script></body></html>`;

export const confirmPage = (nonce, { title, text, action, t, label, frozen }) => {
  const inner = `<form method="post" action="/api/mail/?a=${action}" class="cf"><input type="hidden" name="t" value="${esc(t)}"><p>${esc(text)}</p><button type="submit">${esc(label)}</button></form>`;
  if (frozen) return frozenPage(nonce, inner);
  return `${head('Telebuck Mail · ' + title, nonce, file('login.css'))}<body><div class="bg"><i></i><i></i><i></i></div><main class="card"><img class="logo" src="/_a/logo-light.svg" alt="Telebuck" width="190"><h1>${esc(title)}</h1>${inner.replace('class="cf"', 'class="cf conf"')}</main></body></html>`;
};
export const donePage = (nonce, title, text, frozen) => frozen ? frozenPage(nonce, `<p class="cf" style="margin-top:18px"><b>✓ ${esc(title)}</b><br>${esc(text)}</p>`) : `${head('Telebuck Mail', nonce, file('login.css'))}<body><div class="bg"><i></i><i></i><i></i></div><main class="card"><img class="logo" src="/_a/logo-light.svg" alt="Telebuck" width="190"><h1>✓ ${esc(title)}</h1><p class="sub">${esc(text)}</p></main></body></html>`;
export const msgPage = (nonce, title, text) => `${head('Telebuck Mail', nonce, file('login.css'))}<body><div class="bg"><i></i><i></i><i></i></div><main class="card"><img class="logo" src="/_a/logo-light.svg" alt="Telebuck" width="190"><h1>${esc(title)}</h1><p class="sub">${esc(text)}</p><p><a class="go" style="display:block;text-align:center;text-decoration:none" href="/">Continue</a></p></main></body></html>`;
export const outPage = (nonce, boot) => `${head('Telebuck Send', nonce, file('app.css') + file('out.css'))}<body>
<div id="app"></div><script nonce="${nonce}">window.__TB=${JSON.stringify(boot).replace(/</g, '\\u003c')}</script><script nonce="${nonce}" src="/_a/xlsx.js"></script><script nonce="${nonce}">${file('out.js')}</script></body></html>`;
