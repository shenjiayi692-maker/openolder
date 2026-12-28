// Feedback box (Cloudflare Pages Function + D1, same binding "DB" as e.js). Only for the pages listed below.
// Stores what the visitor typed, the optional email address, and the technical line shown to them in the box
// (Resolve version, target, conversion report or error message). Never a file, IP address or cookie.
const SITE = 'openolder.com';
const PAGES = ['davinci-resolve-downgrade'];
const LOCAL = ['localhost', '127.0.0.1'];
const KINDS = ['wont_open', 'crash', 'missing', 'convert_error', 'works', 'other'];
const DAILY_LIMIT = 200; // all visitors together; stops a flood, far above real use
const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i;
const text = (s, max) => (typeof s === 'string' ? s : '').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').trim().slice(0, max);
const reply = (status) => new Response(null, { status });

export async function onRequestPost({ request, env }) {
  const host = new URL(request.url).hostname.replace(/^www\./, '');
  let from = '';
  try { from = new URL(request.headers.get('origin') || request.headers.get('referer') || '').hostname.replace(/^www\./, ''); } catch (_) { /* ignore */ }
  if (from !== host || !(host === SITE || LOCAL.includes(host))) return reply(403);
  if (!env.DB) return reply(503);
  const raw = await request.text();
  if (raw.length > 20000) return reply(413);
  let b;
  try { b = JSON.parse(raw); } catch (_) { return reply(400); }
  if (!b || typeof b !== 'object') return reply(400);
  if (b.website) return reply(204); // honeypot field people never see
  const page = text(b.page, 60).replace(/^\/+|\/+$/g, '');
  const kind = KINDS.includes(b.kind) ? b.kind : '';
  const message = text(b.message, 4000);
  const email = text(b.email, 254);
  if (!PAGES.includes(page) || !kind || (!message && kind !== 'works') || (email && !EMAIL_RE.test(email))) return reply(400);
  const created = new Date().toISOString();
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS feedback (id INTEGER PRIMARY KEY AUTOINCREMENT, created TEXT NOT NULL, site TEXT NOT NULL, page TEXT NOT NULL, kind TEXT NOT NULL, message TEXT NOT NULL, email TEXT NOT NULL, context TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new')").run();
  const today = await env.DB.prepare('SELECT COUNT(*) AS n FROM feedback WHERE site = ? AND created >= ?').bind(host, created.slice(0, 10)).first();
  if (today && today.n >= DAILY_LIMIT) return reply(429);
  await env.DB.prepare('INSERT INTO feedback (created, site, page, kind, message, email, context) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .bind(created, host, page, kind, message, email, text(b.context, 3000)).run();
  return reply(201);
}
