// E2E for the Premiere pages in headless Chromium: single project, batch, Production (.zip and folder), bad file.
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path'); const zlib = require('zlib'); const os = require('os');
const { zipSync, unzipSync } = require(path.resolve(__dirname, '../node_modules/fflate'));
const dist = path.resolve(__dirname, '../dist');
const PORT = +(process.env.PORT || 8810);
const BASE = process.env.BASE_URL || `http://localhost:${PORT}`;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(dist, p); if (!f.startsWith(dist) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(PORT);
const FX = path.resolve(__dirname, '../test/fixtures');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'oo-'));
const ver = (buf) => +/<Project ObjectID="1"[^>]*\bVersion="(\d+)"/.exec(zlib.gunzipSync(buf).toString())[1];
const boundsOk = (buf) => { const x = zlib.gunzipSync(buf).toString(); const d = x.match(/<VideoComponentParam[ \t\r\n][^>]*\bVersion="\d+"[^>]*>[\s\S]*?<\/VideoComponentParam>/g) || []; return d.length > 0 && d.every((s) => s.includes('<LowerBound>') && s.includes('<UpperBound>')); };

// fixtures on disk
const p26 = path.join(FX, 'fixture_ppro26.prproj');
const p26b = path.join(tmp, 'second edit.prproj'); fs.copyFileSync(p26, p26b);
const prodDir = path.join(tmp, 'MyProd'); fs.mkdirSync(path.join(prodDir, 'sub'), { recursive: true });
fs.copyFileSync(path.join(FX, 'fixture_prproduction.prodset'), path.join(prodDir, 'MyProd.prodset'));
fs.copyFileSync(p26, path.join(prodDir, 'Edit A.prproj')); fs.copyFileSync(p26, path.join(prodDir, 'sub', 'Edit B.prproj'));
fs.writeFileSync(path.join(prodDir, 'notes.txt'), 'hi');
const prodZip = path.join(tmp, 'MyProd.zip');
fs.writeFileSync(prodZip, Buffer.from(zipSync({
  'MyProd/MyProd.prodset': new Uint8Array(fs.readFileSync(path.join(prodDir, 'MyProd.prodset'))),
  'MyProd/Edit A.prproj': new Uint8Array(fs.readFileSync(p26)),
  'MyProd/sub/Edit B.prproj': new Uint8Array(fs.readFileSync(p26)),
  'MyProd/notes.txt': new TextEncoder().encode('hi'),
})));

(async () => {
  const proxy = process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' } : undefined;
  const b = await chromium.launch({ ...(proxy ? { proxy } : {}), ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}) });
  let fail = 0;
  const check = (label, cond, extra = '') => { console.log(`${cond ? 'PASS' : 'FAIL'} ${label} ${extra}`); if (!cond) fail++; };
  async function run(pagePath, setFiles, pick, useFolder) {
    const ctx = await b.newContext({ acceptDownloads: true, ignoreHTTPSErrors: true, viewport: { width: 1280, height: 1000 } });
    const p = await ctx.newPage(); p.on('pageerror', (e) => { fail++; console.log('pageerror', e.message); });
    const events = [];
    p.on('request', req => { if (req.method() === 'POST' && req.url().endsWith('/api/e')) events.push(JSON.parse(req.postData()).e); });
    await p.goto(BASE + pagePath);
    await p.setInputFiles(useFolder ? '#folder' : '#file', setFiles);
    await p.waitForSelector('#result:not([hidden])', { timeout: 60000 });
    if (pick) await p.selectOption('#target', { label: pick });
    const sel = await p.$eval('#target', (s) => s.options[s.selectedIndex].textContent);
    const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 60000 }), p.click('#convert')]);
    const out = path.join(tmp, dl.suggestedFilename()); await dl.saveAs(out);
    if (process.env.SHOT && pagePath === '/') await p.screenshot({ path: process.env.SHOT });
    const st = await p.textContent('#status');
    await ctx.close();
    return { out, name: dl.suggestedFilename(), sel, st, events };
  }

  const keysPage = await b.newPage();
  await keysPage.goto(BASE + '/');
  for (const id of ['file', 'folder']) {
    const [chooser] = await Promise.all([keysPage.waitForEvent('filechooser'), keysPage.press('#pick-' + id, 'Enter')]);
    check('keyboard picks ' + id, await chooser.element().evaluate(el => el.id) === id);
  }
  await keysPage.close();
  const broken = path.join(tmp, 'broken.prproj');
  fs.writeFileSync(broken, 'broken file');
  const mixed = await run('/', [p26, p26b, broken]);
  check('partial batch counts only once', /2 of 3/.test(mixed.st) && /broken.prproj/.test(mixed.st) &&
    mixed.events.filter(e => e.startsWith('convert_')).join(',') === 'convert_partial' && !mixed.events.includes('conv_nth'), mixed.st);
  // 1. single project on the 2026->2025 page (default target 2025)
  let r = await run('/premiere-2026-to-2025/', p26);
  check('single 2026->2025', r.sel === 'Premiere Pro 2025' && ver(fs.readFileSync(r.out)) === 43 && boundsOk(fs.readFileSync(r.out)), r.name);
  // 2. 2026->2024 page default
  r = await run('/premiere-2026-to-2024/', p26);
  check('page default 2024', r.sel === 'Premiere Pro 2024' && ver(fs.readFileSync(r.out)) === 42, r.name);
  // 2b. error page: default target 2025, fields restored
  r = await run('/project-could-not-be-loaded-damaged/', p26);
  check('damaged-error page 2026->2025', r.sel === 'Premiere Pro 2025' && ver(fs.readFileSync(r.out)) === 43 && boundsOk(fs.readFileSync(r.out)), r.name);
  // 3. batch of two -> zip
  r = await run('/', [p26, p26b], 'Premiere Pro 2025');
  const z = unzipSync(new Uint8Array(fs.readFileSync(r.out)));
  check('batch zip', /\.zip$/.test(r.name) && Object.keys(z).length === 2 && Object.values(z).every((u) => ver(Buffer.from(u)) === 43), Object.keys(z).join(', '));
  // 4. Production as .zip
  r = await run('/premiere-production-downgrade/', prodZip, 'Premiere Pro 2025');
  const pz = unzipSync(new Uint8Array(fs.readFileSync(r.out)));
  const keys = Object.keys(pz).sort();
  const prodset = pz['MyProd_downgraded/MyProd_downgraded.prodset'];
  const prodsetTxt = prodset ? new TextDecoder('utf-16le').decode(prodset) : '';
  check('production zip', keys.includes('MyProd_downgraded/sub/Edit B.prproj') && prodsetTxt.includes('"mProjectVersion":43') && ver(Buffer.from(pz['MyProd_downgraded/Edit A.prproj'])) === 43, keys.join(', '));
  // 5. Production as a folder
  try {
    r = await run('/premiere-production-downgrade/', prodDir, 'Premiere Pro 2025', true);
    const fz = unzipSync(new Uint8Array(fs.readFileSync(r.out)));
    check('production folder', Object.keys(fz).includes('MyProd_downgraded/MyProd_downgraded.prodset'), Object.keys(fz).length + ' files');
  } catch (e) { check('production folder', false, e.message.split('\n')[0]); }
  // 5b. (12-12 review) two same-named projects from different folders: the zip keeps both, the second as _2
  try {
    const dup = path.join(tmp, 'Clients'); fs.mkdirSync(path.join(dup, 'a'), { recursive: true }); fs.mkdirSync(path.join(dup, 'b'), { recursive: true });
    fs.copyFileSync(p26, path.join(dup, 'a', 'edit.prproj')); fs.copyFileSync(p26, path.join(dup, 'b', 'edit.prproj'));
    r = await run('/', dup, 'Premiere Pro 2025', true);
    const dz = Object.keys(unzipSync(new Uint8Array(fs.readFileSync(r.out))));
    check('batch same names', dz.length === 2 && new Set(dz).size === 2 && dz.some((k) => /_2\.prproj$/.test(k)), dz.join(', '));
  } catch (e) { check('batch same names', false, e.message.split('\n')[0]); }
  // 5c. (12-12 review) after a conversion: did-it-open yes/no each send one "opened" count; copy link
  {
    const ctx3 = await b.newContext({ acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] }); const p3 = await ctx3.newPage();
    p3.on('pageerror', (e) => { fail++; console.log('pageerror', e.message); });
    await p3.goto(BASE + '/premiere-27-to-2026/');
    await p3.setInputFiles('#file', path.join(FX, 'fixture_ppro27.prproj'));
    await p3.waitForSelector('#result:not([hidden])', { timeout: 60000 });
    const opened = [];
    p3.on('request', (req) => { if (req.url().endsWith('/api/e') && /"opened"/.test(req.postData() || '')) opened.push(JSON.parse(req.postData()).d); });
    let sent = null, answer = 500; // the endpoint is faked here; functions/api/feedback.js has its own tests
    await p3.route('**/api/feedback', (r) => { sent = r.request().postDataJSON(); return r.fulfill({ status: answer, body: '' }); });
    for (const ans of ['yes', 'no']) {
      await Promise.all([p3.waitForEvent('download', { timeout: 60000 }), p3.click('#convert')]);
      await p3.waitForSelector('#after:not([hidden])');
      await p3.click(`[data-opened="${ans}"]`); await p3.waitForTimeout(300);
    }
    const tip = await p3.$eval('#tip', (e) => !e.hidden && e.querySelector('a').href);
    check('tip link after conversion', tip === 'https://ko-fi.com/jiayi0607', String(tip));
    const noMsg = await p3.textContent('#after-msg');
    const boxOpen = await p3.$eval('#fb', (d) => d.open);
    await p3.click('#fb [type=submit]'); const noKind = await p3.textContent('#fb .status');
    await p3.selectOption('#fb select', 'wont_open'); await p3.click('#fb [type=submit]'); await p3.waitForFunction(() => /could not be sent/.test(document.querySelector('#fb .status').textContent));
    answer = 201; await p3.click('#fb [type=submit]'); await p3.waitForFunction(() => /^Sent/.test(document.querySelector('#fb .status').textContent));
    const mail = await p3.$eval('#fb .status a', (a) => a.href);
    check('feedback box after "No"', boxOpen && /choose/.test(noKind) && sent.kind === 'wont_open' && sent.page === '/premiere-27-to-2026/' && /Converted: single:2026\nSaved with: 27/.test(sent.context) && !/fixture/.test(JSON.stringify(sent)) && mail.startsWith('mailto:hello@openolder.com'), JSON.stringify(sent).slice(0, 160));
    await p3.click('#fb [data-close]');
    check('feedback box closes', !(await p3.$eval('#fb', (d) => d.open)));
    await p3.click('#copy-link'); await p3.waitForTimeout(300);
    const copyTxt = await p3.textContent('#copy-link');
    check('after: opened yes/no counted', opened.length === 2 && /^yes:/.test(opened[0]) && /^no:/.test(opened[1]) && /Tell us what happened/.test(noMsg), opened.join(' | '));
    check('after: copy link', copyTxt === 'Link copied', copyTxt);
    // 5d. the same file chosen twice in a row is read again
    await p3.goto(BASE + '/');
    await p3.setInputFiles('#file', p26); await p3.waitForSelector('#result:not([hidden])', { timeout: 60000 });
    await p3.evaluate(() => { document.querySelector('#result').hidden = true; document.querySelector('#items').innerHTML = ''; });
    await p3.setInputFiles('#file', p26);
    let again = true; try { await p3.waitForSelector('#result:not([hidden])', { timeout: 20000 }); } catch (_) { again = false; }
    check('same file twice', again && /2026/.test(await p3.textContent('#items')));
    await ctx3.close();
  }
  // 5e. (12-12 review) a .prodset on its own: clear hint, no report link
  {
    const ctx4 = await b.newContext(); const p4 = await ctx4.newPage();
    await p4.goto(BASE + '/premiere-production-downgrade/');
    await p4.setInputFiles('#file', path.join(FX, 'fixture_prproduction.prodset')); await p4.waitForTimeout(2000);
    const ps = await p4.textContent('#status');
    check('prodset alone', /whole Production folder/.test(ps) && !(await p4.$('#status a[href^="mailto:"]')), ps.slice(0, 100));
    // 5f. demo video: a YouTube link (no in-page player) on the English home and 27->2026 pages only
    // (VIDEO_EMBED true since 12-12: a play button; nothing loads from YouTube until it is clicked)
    const vid = async (u) => { await p4.goto(BASE + u); return { btn: !!(await p4.$('.video [data-yt]')), any: !!(await p4.$('.video')), yt: (await p4.$$('iframe')).length }; };
    const [vh, v27, ves, vx] = [await vid('/'), await vid('/premiere-27-to-2026/'), await vid('/es/'), await vid('/prproj-to-xml/')];
    check('demo video blocks', vh.btn && v27.btn && !vh.yt && !v27.yt && !ves.any && !vx.any, JSON.stringify({ vh, v27, ves, vx }));
    await p4.goto(BASE + '/'); await p4.click('.video [data-yt]');
    const fr = await p4.$eval('.video iframe', (f) => f.src.startsWith('https://www.youtube-nocookie.com/embed/') && f.referrerPolicy === 'strict-origin-when-cross-origin').catch(() => false);
    check('demo video player on click', fr);
    // Ableton page stays free of payment links (licence)
    await p4.goto(BASE + '/ableton-12-to-11/');
    check('no payment link on Ableton page', !(await p4.content()).includes('ko-fi.com'));
    // 5g. 404 page
    if (!process.env.BASE_URL) { await p4.goto(BASE + '/404.html'); check('404 page', /Page not found/i.test(await p4.title()), await p4.title()); }
    await ctx4.close();
  }
  // 6. bad file
  const ctx = await b.newContext(); const p = await ctx.newPage(); await p.goto(BASE + '/');
  const bad = path.join(tmp, 'not_a_project.prproj'); fs.writeFileSync(bad, 'hello');
  await p.setInputFiles('#file', bad); await p.waitForTimeout(2000);
  const st = await p.textContent('#status'); const cell = await p.textContent('#items').catch(() => '');
  check('bad file message', /could not be read|does not look like/i.test(st + cell), (st + ' ' + cell).trim().slice(0, 120));
  if (!process.env.BASE_URL) {
    for (const [code, bytes] of [
      ['zip_unpack', Buffer.from([0x50, 0x4b, 0])],
      ['zip_no_project', zipSync({ 'notes.txt': Buffer.from('no project') })],
    ]) {
      const event = p.waitForRequest(req => req.url().endsWith('/api/e') && req.postData()?.includes('analyze_fail'));
      await p.setInputFiles('#file', { name: 'input.zip', mimeType: 'application/zip', buffer: Buffer.from(bytes) });
      const detail = JSON.parse((await event).postData()).d;
      check(code, detail === code + ':zip:zip:lt1mb', detail);
    }
    for (const [reason, buffer, message] of [
      ['gzip', Buffer.from([0x1f, 0x8b, 0]), 'could not be decompressed'],
      ['no-version', zlib.gzipSync('<PremiereData/>'), 'Could not find the project version'],
      ['not-premiere', zlib.gzipSync('<other/>'), 'does not look like'],
    ]) {
      const event = p.waitForRequest(req => req.url().endsWith('/api/e') && req.postData()?.includes('analyze_fail'));
      await p.setInputFiles('#file', { name: 'sample.prproj', mimeType: 'application/octet-stream', buffer });
      const detail = JSON.parse((await event).postData()).d;
      check('visible error and diagnostic ' + reason, (await p.textContent('#status')).includes(message) &&
        detail === reason + ':prproj:gzip:lt1mb', detail);
    }
    // timeline files: say what they are, no report link (seen in the stats 2026-12)
    for (const [name, text, want, message] of [
      ['cut.fcpxml', '<?xml version="1.0"?>\n<fcpxml version="1.11"/>', 'fcpxml:fcpxml:xml:lt1mb', 'fcpxml-to-xml'],
      ['export.prproj', '<?xml version="1.0"?>\n<xmeml version="4"/>', 'xmeml:prproj:xml:lt1mb', 'File > Import'],
    ]) {
      const event = p.waitForRequest(req => req.url().endsWith('/api/e') && req.postData()?.includes('analyze_fail'));
      await p.setInputFiles('#file', { name, mimeType: 'application/octet-stream', buffer: Buffer.from(text) });
      const detail = JSON.parse((await event).postData()).d;
      const link = await p.$eval('#status', (el) => el.querySelector('a') ? el.querySelector('a').getAttribute('href') : '');
      check('timeline file ' + name, (await p.textContent('#status')).includes(message) && detail === want && link === (name.endsWith('.fcpxml') ? '/fcpxml-to-xml/' : ''), detail + ' ' + link);
    }
    // a converter that cannot load (old browser) says so instead of blaming the file size
    {
      const c3 = await b.newContext(); const p3 = await c3.newPage();
      await p3.route(/\/worker\.js/, (route) => route.fulfill({ status: 200, contentType: 'text/javascript', body: 'this is not javascript (' }));
      await p3.goto(BASE + '/');
      const ev = p3.waitForRequest(req => req.url().endsWith('/api/e') && req.postData()?.includes('"crash"'));
      await p3.setInputFiles('#file', p26);
      const detail = JSON.parse((await ev).postData()).d;
      await p3.waitForFunction(() => /could not start/.test(document.querySelector('#status').textContent), null, { timeout: 10000 }).catch(() => {});
      check('worker start failure', detail === 'start' && /could not start/.test(await p3.textContent('#status')), detail);
      await c3.close();
    }
  }
  // 6b. PRPROJ to XML page: download the project's own XML
  {
    const ctx2 = await b.newContext({ acceptDownloads: true }); const p2 = await ctx2.newPage(); p2.on('pageerror', (e) => { fail++; console.log('pageerror', e.message); });
    await p2.goto(BASE + '/prproj-to-xml/');
    await p2.setInputFiles('#file', p26);
    await p2.waitForSelector('#result:not([hidden])', { timeout: 60000 });
    const [dl] = await Promise.all([p2.waitForEvent('download', { timeout: 60000 }), p2.click('#xml')]);
    const out = path.join(tmp, dl.suggestedFilename()); await dl.saveAs(out);
    check('prproj-to-xml extract', dl.suggestedFilename() === 'fixture_ppro26.xml' && fs.readFileSync(out).equals(zlib.gunzipSync(fs.readFileSync(p26))), dl.suggestedFilename());
    check('xml button only on prproj-to-xml', !(await p.goto(BASE + '/').then(() => p.$('#xml'))));
    await ctx2.close();
  }
  // 7. all pages load
  for (const s of ['/', '/premiere-27-to-2026/', '/premiere-2026-to-2023/', '/project-saved-in-newer-version/', '/project-could-not-be-loaded-damaged/', '/open-premiere-project-in-older-version/', '/licenses/', '/ableton-12-to-11/']) {
    const res = await p.goto(BASE + s); check('page ' + s, res.status() === 200);
  }
  await b.close(); server.close(); console.log('failures:', fail); process.exit(fail ? 1 : 0);
})();
