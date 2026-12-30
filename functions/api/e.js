// Anonymous usage counter (Cloudflare Pages Function + D1, binding "DB").
// Stores only daily totals: day, site, page path, event name and a short category such as
// an output format or an error type. No IP address, file name, file content or cookie is
// stored, and nothing can identify a visitor.
const SITES = {
  'geounpack.com': ['engine_fail', 'open_ok', 'open_fail', 'preview_fail', 'export_ok', 'export_fail', 'crash'],
  'openolder.com': ['view', 'analyze_ok', 'analyze_fail', 'convert_ok', 'convert_partial', 'convert_fail', 'als_ok', 'als_fail', 'als_convert_ok', 'als_convert_fail', 'versions_csv', 'view_ok', 'view_fail', 'view_csv', 'tl_ok', 'tl_fail', 'tl_download', 'xml_extract_ok', 'xml_extract_fail', 'conv_nth', 'crash', 'drp_ok', 'drp_fail', 'drp_convert_ok', 'drp_convert_fail', 'opened', 'share_copy', 'video_play', 'tip_click'],
};
// Pages that exist on openolder.com, without the slashes ('' is the home page, '404' the not-found page).
// A count sent with any other page path is dropped, so a made-up address cannot add rows to the statistics.
// test/counter-pages.test.mjs fails when this list and the pages the build makes drift apart.
const OPENOLDER_PAGES = [
  '', 'premiere-27-to-2026', 'premiere-2026-to-2025', 'premiere-2026-to-2024', 'premiere-2026-to-2023',
  'project-saved-in-newer-version', 'project-could-not-be-loaded-damaged', 'open-premiere-project-in-older-version',
  'premiere-production-downgrade', 'prproj-to-xml',
  'es', 'es/premiere-2026-to-2025', 'ja', 'ja/premiere-2026-to-2025', 'pt', 'pt/premiere-2026-to-2025',
  'prproj-viewer', 'fcpxml-to-xml', 'xml-to-fcpxml', 'ableton-12-to-11', 'about', 'changelog', 'licenses', '404',
  'davinci-resolve-downgrade',
];
const clean = (s, max) => String(s || '').toLowerCase().replace(/[^a-z0-9_.:/-]+/g, '').slice(0, max);

export async function onRequestPost({ request, env }) {
  const host = new URL(request.url).hostname.replace(/^www\./, '');
  const events = SITES[host];
  // only count requests made by our own pages
  const origin = request.headers.get('origin') || request.headers.get('referer') || '';
  let fromHost = '';
  try { fromHost = new URL(origin).hostname.replace(/^www\./, ''); } catch (_) { /* ignore */ }
  if (!events || fromHost !== host || !env.DB) return new Response(null, { status: 204 });
  let body;
  try { body = JSON.parse(await request.text()); } catch (_) { return new Response(null, { status: 204 }); }
  const event = clean(body.e, 24);
  if (!events.includes(event)) return new Response(null, { status: 204 });
  let page = clean(body.p, 60) || '/';
  if (host === 'openolder.com') {
    // "/about", "/about/" and "/about/index.html" are the same page; anything not on the list is not counted.
    const slug = page.replace(/index\.html$/, '').replace(/^\/+|\/+$/g, '');
    if (!OPENOLDER_PAGES.includes(slug)) return new Response(null, { status: 204 });
    page = slug ? `/${slug}/` : '/';
  }
  const detail = clean(body.d, 40);
  const day = new Date().toISOString().slice(0, 10);
  await env.DB.prepare(
    'INSERT INTO counts (day, site, page, event, detail, n) VALUES (?, ?, ?, ?, ?, 1) ' +
    'ON CONFLICT (day, site, page, event, detail) DO UPDATE SET n = n + 1'
  ).bind(day, host, page, event, detail).run();
  return new Response(null, { status: 204 });
}
