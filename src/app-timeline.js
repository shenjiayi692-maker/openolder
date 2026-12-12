// OpenOlder UI: Final Cut Pro XML <-> Premiere Pro XML timeline converter.
(function () {
  const $ = (s) => document.querySelector(s);
  const drop = $('#drop'), input = $('#file'), status = $('#status'), panel = $('#result');
  const worker = new Worker('/worker-timeline.js', { type: 'module' });
  let reqId = 0; const pending = new Map();
  worker.onmessage = (e) => { const p = pending.get(e.data.id); if (!p) return; pending.delete(e.data.id); e.data.ok ? p.resolve(e.data.result) : p.reject(Object.assign(new Error(e.data.error), { code: e.data.code })); };
  const call = (payload) => new Promise((resolve, reject) => { const id = ++reqId; pending.set(id, { resolve, reject }); worker.postMessage({ id, payload }); });
  // Anonymous usage count (see functions/api/e.js): event name and a short category only.
  const track = (e, d) => { try { navigator.sendBeacon('/api/e', JSON.stringify({ e, d: d || '', p: location.pathname })); } catch (_) { /* ignore */ } };
  // One anonymous visit count per page view, with where it came from: utm_source from the link, else the referring site's domain, else direct/internal.
  try { const q = new URLSearchParams(location.search).get('utm_source'); let src = q ? 'utm:' + q : ''; if (!src) { const r = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : ''; src = !r ? 'direct' : (r === location.hostname.replace(/^www\./, '') ? 'internal' : r); } track('view', src); } catch (_) { /* ignore */ }
  const setStatus = (m, k) => { status.textContent = m; status.className = 'status ' + (k || ''); };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const LABEL = { fcpxml: 'Final Cut Pro XML (.fcpxml)', xmeml: 'Premiere Pro XML (.xml)' };
  const SKIP = { transitions: ['transition', 'transitions'], titles: ['title, generator or graphic', 'titles, generators or graphics'], effects: ['effect', 'effects'], markers: ['marker', 'markers'], nested: ['nested sequence', 'nested sequences'], multicam: ['multicam clip (the active angle was kept)', 'multicam clips (the active angle was kept)'], speed: ['speed change', 'speed changes'] };
  function download(name, text) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/xml' })); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
  }
  async function handle(file) {
    if (!file) return;
    if (/\.fcpxmld$/i.test(file.name) || (!file.size && !file.type)) return track('tl_fail', 'bundle'), setStatus('This looks like an .fcpxmld bundle. Drag the bundle itself onto this box, or on a Mac right-click it, choose Show Package Contents, and choose the Info.fcpxml file inside.', 'error');
    if (!/\.(fcpxml|xml)$/i.test(file.name)) return track('tl_fail', 'ext'), setStatus('Please choose an .fcpxml or .xml file.', 'error');
    panel.hidden = true; setStatus(`Converting ${file.name}…`, 'busy');
    try {
      const r = await call({ file });
      const base = file.name.replace(/\.(fcpxml|xml)$/i, '');
      const outName = r.to === 'xmeml' ? `${base}_premiere.xml` : `${base}.fcpxml`;
      const seq = r.sequences.map((s) => `<tr><td>${esc(s.name)}</td><td>${s.video}</td><td>${s.audio}</td><td>${s.fps} fps · ${esc(s.size)}</td></tr>`).join('');
      const skipped = Object.entries(r.skipped).filter(([, n]) => n > 0).map(([k, n]) => `<li>${n} ${SKIP[k][n === 1 ? 0 : 1]}</li>`).join('');
      $('#report').innerHTML =
        `<p><strong>${LABEL[r.from]}</strong> → <strong>${LABEL[r.to]}</strong></p>` +
        `<div class="table-wrap"><table class="layers"><thead><tr><th>Sequence</th><th>Video clips</th><th>Audio clips</th><th>Format</th></tr></thead><tbody>${seq}</tbody></table></div>` +
        `<p class="muted">${r.media} media file${r.media === 1 ? '' : 's'} linked. The media itself is not included: keep it in the same place, or relink after import.</p>` +
        (skipped ? `<div class="warnbox"><p>Not converted (only the cuts are):</p><ul>${skipped}</ul></div>` : '') +
        `<div class="actions"><button id="dl" type="button" class="btn-primary">Download ${esc(outName)}</button></div>` +
        `<p class="small muted">${r.to === 'xmeml' ? 'In Premiere Pro: File > Import, choose the .xml. It opens as a new sequence.' : 'In Final Cut Pro: File > Import > XML. In DaVinci Resolve: File > Import > Timeline.'}</p>`;
      $('#dl').addEventListener('click', () => { download(outName, r.xml); track('tl_download', r.to); });
      panel.hidden = false; setStatus('');
      track('tl_ok', `${r.from}:${r.sequences.length > 1 ? 'multi' : 'one'}`);
    } catch (err) { track('tl_fail', err.code || 'error'); setStatus(err.message, 'error'); }
  }
  drop.addEventListener('click', () => input.click());
  drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
  input.addEventListener('change', () => handle(input.files[0]));
  ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
  // A dragged .fcpxmld bundle arrives as a folder (seen in the stats, 2026-12: 7 of ~50 tries): read the Info.fcpxml inside.
  const fileOf = (entry) => new Promise((res, rej) => entry.file(res, rej));
  async function fromBundle(dir) {
    const reader = dir.createReader(); let all = [], batch;
    do { batch = await new Promise((res, rej) => reader.readEntries(res, rej)); all = all.concat(batch); } while (batch.length);
    const f = all.find((x) => x.isFile && /^info\.fcpxml$/i.test(x.name)) || all.find((x) => x.isFile && /\.fcpxml$/i.test(x.name));
    if (!f) return null;
    return new File([await fileOf(f)], dir.name.replace(/\.fcpxmld$/i, '') + '.fcpxml', { type: 'application/xml' });
  }
  drop.addEventListener('drop', async (e) => {
    const it = e.dataTransfer.items && e.dataTransfer.items[0];
    const entry = it && it.webkitGetAsEntry ? it.webkitGetAsEntry() : null; // must be read before any await
    if (entry && entry.isDirectory) {
      let f = null; try { f = await fromBundle(entry); } catch (_) { /* unreadable folder */ }
      if (f) return handle(f);
      return track('tl_fail', 'bundle_empty'), setStatus('No .fcpxml file was found inside this folder. Drop the .fcpxml file itself.', 'error');
    }
    handle(e.dataTransfer.files[0]);
  });
})();
