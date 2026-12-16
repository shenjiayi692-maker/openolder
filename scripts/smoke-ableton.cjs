// E2E for the Ableton page: inspect + convert a synthetic Live 12 set in headless Chromium.
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path'); const zlib = require('zlib'); const os = require('os');
const dist = path.resolve(__dirname, '../dist');
const PORT = +(process.env.PORT || 8812);
const BASE = process.env.BASE_URL || `http://localhost:${PORT}`;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(dist, p); if (!f.startsWith(dist) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(PORT);
const src = fs.readFileSync(path.resolve(__dirname, '../test/als.test.mjs'), 'utf8');
const xml = src.slice(src.indexOf('<?xml'), src.indexOf('</Ableton>') + 10).replace(/\\t/g, '\t');
const setFile = path.join(os.tmpdir(), 'synthetic_live12.als'); fs.writeFileSync(setFile, zlib.gzipSync(xml));
(async () => {
  const proxy = process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY, bypass: 'localhost,127.0.0.1' } : undefined;
  const b = await chromium.launch({ ...(proxy ? { proxy } : {}), ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}) });
  const ctx = await b.newContext({ acceptDownloads: true, ignoreHTTPSErrors: true, viewport: { width: 1280, height: 1000 } });
  const p = await ctx.newPage(); let fail = 0; p.on('pageerror', (e) => { fail++; console.log('pageerror', e.message); });
  await p.goto(BASE + '/ableton-12-to-11/');
  await p.setInputFiles('#file', setFile);
  await p.waitForSelector('#result:not([hidden])', { timeout: 30000 });
  const report = await p.textContent('#report'); console.log('report:', report.replace(/\s+/g, ' ').slice(0, 300));
  if (!/128 BPM/.test(report) || !/Serum/.test(report) || !/Roar/.test(report)) fail++;
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT });
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#convert')]);
  const out = path.join(os.tmpdir(), 'oo_live11.als'); await dl.saveAs(out);
  const x = zlib.gunzipSync(fs.readFileSync(out)).toString();
  const ok = x.includes('MinorVersion="11.0_11300"') && x.includes('<MasterTrack>') && !x.includes('<Roar');
  console.log('download:', dl.suggestedFilename(), 'converted ok:', ok); if (!ok) fail++;
  // Live 13 -> 12 page (prepared on branch live13-prep; synthetic Live 13 set = the Live 12 set with a Live 13 stamp)
  const xml13 = xml.replace(/MinorVersion="12\.[^"]*"/, 'MinorVersion="13.0_13010"').replace(/Creator="[^"]*"/, 'Creator="Ableton Live 13.0b1"');
  const set13 = path.join(os.tmpdir(), 'synthetic_live13.als'); fs.writeFileSync(set13, zlib.gzipSync(xml13));
  await p.goto(BASE + '/ableton-13-to-12/');
  await p.setInputFiles('#file', set13);
  await p.waitForSelector('#result:not([hidden])', { timeout: 30000 });
  const r13 = (await p.textContent('#report')).replace(/\s+/g, ' ');
  const [dl13] = await Promise.all([p.waitForEvent('download'), p.click('#convert')]);
  const out13 = path.join(os.tmpdir(), 'oo_live12.als'); await dl13.saveAs(out13);
  const x13 = zlib.gunzipSync(fs.readFileSync(out13)).toString();
  const ok13 = /Serum/.test(r13) && /MinorVersion="12\./.test(x13) && dl13.suggestedFilename().endsWith('_Live12.als');
  console.log('live13 page:', dl13.suggestedFilename(), 'converted ok:', ok13); if (!ok13) fail++;
  // a Live 12 set on the 13 page points to the 12 -> 11 converter
  await p.goto(BASE + '/ableton-13-to-12/'); await p.setInputFiles('#file', setFile); await p.waitForSelector('#result:not([hidden])');
  const st = await p.textContent('#status'); if (!/ableton-12-to-11/.test(st)) { fail++; console.log('live12 on 13 page:', st); }
  await b.close(); server.close(); console.log('failures:', fail); process.exit(fail ? 1 : 0);
})();
