// E2E for the PRPROJ viewer and the FCPXML <-> Premiere XML converter, in headless Chromium.
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path'); const os = require('os');
const dist = path.resolve(__dirname, '../dist');
const PORT = +(process.env.PORT || 8813);
const BASE = process.env.BASE_URL || `http://localhost:${PORT}`;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(dist, p); if (!f.startsWith(dist) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(PORT);
const src = fs.readFileSync(path.resolve(__dirname, '../test/timeline.test.mjs'), 'utf8');
const fcpx = path.join(os.tmpdir(), 'oo_edit.fcpxml');
fs.writeFileSync(fcpx, src.match(/const FCPX = `([\s\S]*?)`;/)[1]);
(async () => {
  const proxy = process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' } : undefined;
  const b = await chromium.launch({ ...(proxy ? { proxy } : {}), ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}) });
  const ctx = await b.newContext({ acceptDownloads: true, ignoreHTTPSErrors: true, viewport: { width: 1280, height: 1000 } });
  const p = await ctx.newPage(); let fail = 0; p.on('pageerror', (e) => { fail++; console.log('pageerror', e.message); });
  // viewer
  await p.goto(BASE + '/prproj-viewer/');
  await p.setInputFiles('#file', path.resolve(__dirname, '../test/fixtures/fixture_ppro27.prproj'));
  await p.waitForSelector('#result:not([hidden])', { timeout: 30000 });
  const rep = (await p.textContent('#report')).replace(/\s+/g, ' ');
  console.log('viewer:', rep.slice(0, 220));
  if (!/Premiere 27/.test(rep) || !/LPCM 7\.1\.wav/.test(rep) || !/Sequences\s*16/.test(rep)) fail++;
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT.replace(/(\.\w+)$/, '_viewer$1'), fullPage: true });
  const [csv] = await Promise.all([p.waitForEvent('download'), p.click('#csv')]);
  const csvText = fs.readFileSync(await csv.path(), 'utf8');
  console.log('csv:', csv.suggestedFilename(), csvText.split('\r\n').length - 2, 'rows'); if (!csvText.startsWith('File name,Type,Folder,Full path')) fail++;
  // converter: fcpxml -> premiere xml -> fcpxml
  await p.goto(BASE + '/fcpxml-to-xml/');
  await p.setInputFiles('#file', fcpx);
  await p.waitForSelector('#result:not([hidden])', { timeout: 30000 });
  const r1 = (await p.textContent('#report')).replace(/\s+/g, ' ');
  console.log('converter:', r1.slice(0, 260));
  if (!/Edit & Cut/.test(r1) || !/1 transition(?!s)/.test(r1)) fail++;
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT.replace(/(\.\w+)$/, '_timeline$1'), fullPage: true });
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#dl')]);
  const out = path.join(os.tmpdir(), dl.suggestedFilename()); await dl.saveAs(out);
  const x = fs.readFileSync(out, 'utf8');
  console.log('download:', dl.suggestedFilename(), x.length, 'bytes'); if (!x.includes('<xmeml version="4">') || !/_premiere\.xml$/.test(out)) fail++;
  await p.setInputFiles('#file', out);
  await p.waitForFunction(() => /Premiere Pro XML \(\.xml\) → Final Cut/.test(document.querySelector('#report').textContent), null, { timeout: 30000 });
  const [dl2] = await Promise.all([p.waitForEvent('download'), p.click('#dl')]);
  const x2 = fs.readFileSync(await dl2.path(), 'utf8');
  console.log('back:', dl2.suggestedFilename(), /<fcpxml version="1\.8">/.test(x2)); if (!/<fcpxml version="1\.8">/.test(x2)) fail++;
  // a dragged .fcpxmld bundle (a folder holding Info.fcpxml)
  await p.goto(BASE + '/fcpxml-to-xml/');
  const fx = fs.readFileSync(fcpx, 'utf8');
  await p.evaluate((text) => {
    const file = { isFile: true, isDirectory: false, name: 'Info.fcpxml', file: (ok) => ok(new File([text], 'Info.fcpxml')) };
    let done = false;
    const dir = { isFile: false, isDirectory: true, name: 'My Edit.fcpxmld', createReader: () => ({ readEntries: (ok) => { ok(done ? [] : [file]); done = true; } }) };
    const ev = new Event('drop', { bubbles: true, cancelable: true });
    Object.defineProperty(ev, 'dataTransfer', { value: { items: [{ webkitGetAsEntry: () => dir }], files: [] } });
    document.querySelector('#drop').dispatchEvent(ev);
  }, fx);
  await p.waitForSelector('#result:not([hidden])', { timeout: 30000 });
  const rb = (await p.textContent('#report')).replace(/\s+/g, ' ');
  console.log('bundle drop:', rb.slice(0, 120)); if (!/Edit & Cut/.test(rb) || !/My Edit_premiere\.xml/.test(rb)) fail++;
  // reverse-direction page
  await p.goto(BASE + '/xml-to-fcpxml/');
  await p.setInputFiles('#file', out);
  await p.waitForSelector('#result:not([hidden])', { timeout: 30000 });
  const r3 = (await p.textContent('#report')).replace(/\s+/g, ' ');
  console.log('xml-to-fcpxml:', r3.slice(0, 120)); if (!/→ Final Cut Pro XML/.test(r3)) fail++;
  const home = await (await ctx.newPage()).goto(BASE + '/').then((r) => r.text());
  if (!/id="more-tools"[^]*\/xml-to-fcpxml\//.test(home)) { fail++; console.log('home: more-tools strip missing'); }
  // wrong file
  await p.setInputFiles('#file', path.resolve(__dirname, '../package.json'));
  await p.waitForFunction(() => document.querySelector('#status').textContent.length > 0);
  console.log('wrong file:', await p.textContent('#status'));
  await b.close(); server.close(); console.log('failures:', fail); process.exit(fail ? 1 : 0);
})();
