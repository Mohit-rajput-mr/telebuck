// Telebuck Send — tiny document store kept in a hidden folder of the contact@ mailbox (no extra database).
// Each document is one message: Subject "TBO [key]", body = base64(JSON). Updating = append new, delete old.
import { ENV, imap, withBox, rand } from './core.js';

export const OUT = 'Telebuck-Outreach';
let ready = false;
async function ensure() {
  if (ready) return; const c = await imap(); const l = await c.list();
  if (!l.some(b => b.path === OUT || b.name === OUT)) { try { await c.mailboxCreate(OUT); } catch {} }
  ready = true;
}
const rec = (key, data) => {
  const b = Buffer.from(JSON.stringify(data)).toString('base64').replace(/.{76}/g, '$&\r\n');
  return `From: Telebuck Send <${ENV.user}>\r\nTo: ${ENV.user}\r\nSubject: TBO [${key}]\r\nDate: ${new Date().toUTCString()}\r\nMessage-ID: <${rand(9)}@telebuck.com>\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Transfer-Encoding: 7bit\r\n\r\n${b}\r\n`;
};
const keyOf = s => { const m = /\[([^\]]+)\]/.exec(s || ''); return m ? m[1] : ''; };

// find {uid,key} for subjects containing `[prefix` (exact key when exact=true)
async function find(prefix, exact) {
  await ensure();
  return withBox(OUT, async c => {
    try { await c.noop(); } catch {}
    const uids = await c.search({ subject: '[' + prefix + (exact ? ']' : '') }, { uid: true }); if (!uids || !uids.length) return [];
    const out = []; for await (const m of c.fetch(uids.join(','), { uid: true, envelope: true }, { uid: true })) {
      const k = keyOf(m.envelope.subject); if (exact ? k === prefix : k.startsWith(prefix)) out.push({ uid: m.uid, key: k });
    }
    return out.sort((a, b) => a.uid - b.uid);
  });
}
async function readUids(uids) {
  if (!uids.length) return new Map();
  return withBox(OUT, async c => {
    const out = new Map(); for await (const m of c.fetch(uids.join(','), { uid: true, source: true }, { uid: true })) {
      const s = m.source.toString(); const body = s.slice(s.indexOf('\r\n\r\n') + 4).replace(/\s+/g, '');
      try { out.set(m.uid, JSON.parse(Buffer.from(body, 'base64').toString())); } catch {}
    }
    return out;
  }, true);
}
async function del(uids) { if (uids.length) await withBox(OUT, c => c.messageDelete(uids.join(','), { uid: true })); }

export async function get(key) { const f = await find(key, true); if (!f.length) return null; const last = f[f.length - 1]; return (await readUids([last.uid])).get(last.uid) ?? null; }
export async function getMany(prefix) { // -> [{key, data}] latest per key
  const f = await find(prefix, false); const latest = new Map(); for (const x of f) latest.set(x.key, x.uid);
  const data = await readUids([...latest.values()]); return [...latest.entries()].map(([key, uid]) => ({ key, data: data.get(uid) })).filter(x => x.data != null);
}
export async function keys(prefix) { return [...new Set((await find(prefix, false)).map(x => x.key))]; }
export async function put(key, data) {
  await ensure(); const old = await find(key, true); const c = await imap();
  await c.append(OUT, rec(key, data), ['\\Seen']); await del(old.map(o => o.uid));
}
export async function add(key, data) { await ensure(); const c = await imap(); await c.append(OUT, rec(key, data), ['\\Seen']); } // append-only events
export async function remove(prefix, exact = true) { await del((await find(prefix, exact)).map(o => o.uid)); }

// Cross-instance lock: everyone appends a claim; the lowest live UID owns it. Stale claims (> ttl) are ignored/removed.
export async function lock(name, ttl = 90e3) {
  const me = rand(8); await add('lock:' + name, { me, at: Date.now() });
  const claims = await withBox(OUT, async c => {
    const uids = await c.search({ subject: '[lock:' + name + ']' }, { uid: true }); const out = [];
    if (uids && uids.length) for await (const m of c.fetch(uids.join(','), { uid: true, source: true }, { uid: true })) {
      const s = m.source.toString(); try { out.push({ uid: m.uid, ...JSON.parse(Buffer.from(s.slice(s.indexOf('\r\n\r\n') + 4).replace(/\s+/g, ''), 'base64').toString()) }); } catch {}
    }
    return out.sort((a, b) => a.uid - b.uid);
  });
  const stale = claims.filter(x => Date.now() - x.at > ttl); if (stale.length) await del(stale.map(x => x.uid));
  const live = claims.filter(x => Date.now() - x.at <= ttl); const mine = live.find(x => x.me === me);
  if (!mine || live[0].me !== me) { if (mine) await del([mine.uid]); return null; }
  return { release: () => del([mine.uid]).catch(() => {}) };
}
