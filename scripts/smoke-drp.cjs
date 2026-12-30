// E2E for the DaVinci Resolve page. BASE_URL= to run against a deployed preview.
const { chromium } = require('playwright');
const http = require('http'); const fs = require('fs'); const path = require('path');
const dist = path.resolve(__dirname, '../dist'); const PORT = +(process.env.PORT || 8815);
const BASE = process.env.BASE_URL || `http://localhost:${PORT}`;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(dist, p); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(PORT);
const fx = (n) => path.resolve(__dirname, '../test/fixtures', n);
(async () => {
  const b = await chromium.launch(); let fail = 0; const ok = (c, m) => { console.log(c ? 'PASS' : 'FAIL', m); if (!c) fail++; };
  for (const [name, width] of [['desktop', 1280], ['phone', 390]]) {
    const p = await (await b.newContext({ acceptDownloads: true, viewport: { width, height: 900 } })).newPage();
    p.on('pageerror', (e) => ok(false, `pageerror ${e.message}`));
    const counts = []; p.on('request', (q) => { if (q.url().endsWith('/api/e')) { const c = JSON.parse(q.postData()); counts.push(`${c.e}:${c.d}`); } });
    await p.goto(BASE + '/davinci-resolve-downgrade/');
    ok(!/Test version|[\u4e00-\u9fff]/.test(await p.textContent('body')), `${name}: no test banner, English only`);
    await p.setInputFiles('#file', fx('drp/fixture_marker_colors-01.drp'));
    await p.waitForSelector('[data-t="19"]');
    for (const t of [20, 19]) {
      const [d] = await Promise.all([p.waitForEvent('download'), p.click(`[data-t="${t}"]`)]);
      ok(d.suggestedFilename() === `fixture_marker_colors-01_Resolve${t}.drp`, `${name}: download for ${t}`);
      await p.waitForSelector('#done h3');
      ok(/Markers converted\s*16/.test((await p.textContent('#done')).replace(/\s+/g, ' ')), `${name}: 16 markers in the report`);
      const { inspectDrp } = await import('../src/lib/drp.js');
      ok(inspectDrp(new Uint8Array(fs.readFileSync(await d.path()))).release === String(t), `${name}: file is in the ${t} format`);
    }
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name}: no sideways scroll`);
    // feedback box (the endpoint is faked here; functions/api/feedback.js has its own tests)
    ok(JSON.stringify(counts) === JSON.stringify(['view:direct', 'drp_ok:r21', 'drp_convert_ok:r21:20', 'drp_convert_ok:r21:19']), `${name}: counts ${counts.join(' ')}`);
    let sent = null; let answer = 201;
    await p.route('**/api/feedback', (r) => { sent = r.request().postDataJSON(); return r.fulfill({ status: answer, body: '' }); });
    await p.click('#done [data-feedback]');
    ok(/fixture_marker/.test(await p.textContent('#fb-ctx')) === false && /format 17/.test(await p.textContent('#fb-ctx')) && /Resolve 19/.test(await p.textContent('#fb-ctx')), `${name}: versions included, file name not`);
    await p.click('#fb [type=submit]'); ok(/choose the kind/.test(await p.textContent('#fb-status')) && !sent, `${name}: kind is required`);
    await p.selectOption('#fb select', 'crash'); await p.fill('#fb textarea', '打开就闪退');
    if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}_fb_${name}.png` });
    answer = 500; await p.click('#fb [type=submit]'); await p.waitForFunction(() => /could not be sent/.test(document.querySelector('#fb-status').textContent)); ok(await p.inputValue('#fb textarea') === '打开就闪退', `${name}: a failed send keeps the text`);
    answer = 201; await p.click('#fb [type=submit]'); await p.waitForFunction(() => /Sent/.test(document.querySelector('#fb-status').textContent)); ok(sent.kind === 'crash' && sent.message === '打开就闪退' && /davinci/.test(sent.page), `${name}: feedback sent`);
    await p.click('#fb-close'); ok(!(await p.isVisible('#fb')), `${name}: box closes`);
    if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}_${name}.png`, fullPage: true });
    await p.setInputFiles('#file', fx('drp/media-clip-r19.drp'));
    await p.waitForFunction(() => /already in the Resolve 19 format/.test(document.querySelector('#targets').textContent)); ok(true, `${name}: a 19 project is recognised`);
    await p.setInputFiles('#file', fx('fixture_ppro27.prproj'));
    ok(/choose a DaVinci Resolve/.test(await p.textContent('#status')), `${name}: wrong file type`);
    await p.click('#status [data-feedback]'); ok(await p.inputValue('#fb select') === 'convert_error' && /choose a DaVinci/.test(await p.textContent('#fb-ctx')), `${name}: an error message is attached`);
  }
  await b.close(); server.close(); console.log('failures:', fail); process.exit(fail ? 1 : 0);
})();
