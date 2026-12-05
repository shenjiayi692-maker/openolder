// OpenOlder UI: read-only Premiere Pro project viewer (version, sequences, bins, media list).
(function () {
  const $ = (s) => document.querySelector(s);
  const drop = $('#drop'), input = $('#file'), status = $('#status'), panel = $('#result');
  const worker = new Worker('/worker-view.js', { type: 'module' });
  let reqId = 0; const pending = new Map(); let last = null;
  worker.onmessage = (e) => { const p = pending.get(e.data.id); if (!p) return; pending.delete(e.data.id); e.data.ok ? p.resolve(e.data.result) : p.reject(Object.assign(new Error(e.data.error), { code: e.data.code })); };
  const call = (payload) => new Promise((resolve, reject) => { const id = ++reqId; pending.set(id, { resolve, reject }); worker.postMessage({ id, payload }); });
  // Anonymous usage count (see functions/api/e.js): event name and a short category only.
  const track = (e, d) => { try { navigator.sendBeacon('/api/e', JSON.stringify({ e, d: d || '', p: location.pathname })); } catch (_) { /* ignore */ } };
  // One anonymous visit count per page view, with where it came from: utm_source from the link, else the referring site's domain, else direct/internal.
  try { const q = new URLSearchParams(location.search).get('utm_source'); let src = q ? 'utm:' + q : ''; if (!src) { const r = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : ''; src = !r ? 'direct' : (r === location.hostname.replace(/^www\./, '') ? 'internal' : r); } track('view', src); } catch (_) { /* ignore */ }
  const setStatus = (m, k) => { status.textContent = m; status.className = 'status ' + (k || ''); };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const relLabel = (r) => (r.release ? (/^\d{4}/.test(r.release) || /^C/.test(r.release) ? `Premiere Pro ${r.release}` : `Premiere ${r.release}`) : `an unknown release`);
  const csvOf = (media) => {
    const q = (s) => `"${String(s).replace(/"/g, '""')}"`;
    return ['File name,Type,Folder,Full path', ...media.map((m) => [m.name, m.kind, m.folder, m.path].map(q).join(','))].join('\r\n') + '\r\n';
  };
  function download(name, text) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' })); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
  }
  function render(r, name) {
    const counts = { video: 0, audio: 0, image: 0, other: 0 };
    r.media.forEach((m) => { counts[m.kind]++; });
    const rows = [
      ['File', esc(name)],
      ['Saved with', `${esc(relLabel(r))} <span class="muted">(project version ${r.version})</span>`],
      ['Sequences', String(r.sequences.length)],
      ['Bins', r.bins.length ? r.bins.map(esc).join(', ') : 'None'],
      ['Clips in the project panel', String(r.clipCount)],
      ['Linked media files', `${r.media.length} <span class="muted">(${[['video', counts.video], ['audio', counts.audio], ['image', counts.image], ['other', counts.other]].filter(([, n]) => n).map(([k, n]) => `${n} ${k}`).join(' · ') || 'none'})</span>`],
    ];
    if (r.generated && r.generated.length) rows.push(['Made in Premiere', `${r.generated.length} <span class="muted">(${r.generated.map(esc).join(', ')}): no file needed</span>`]);
    let html = `<table class="spec"><tbody>${rows.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join('')}</tbody></table>`;
    if (r.partial) html += '<p class="warnbox">This project is too large to list its contents in the browser, so only the version is shown.</p>';
    if (r.unrecognised) html += '<p class="warnbox">This project was saved by a Premiere release newer than the ones this tool knows. The version number is shown as it is in the file.</p>';
    if (r.version > 43) html += `<p class="muted">Need to open it in an older Premiere Pro? <a href="/">Convert it here</a>.</p>`;
    if (r.sequences.length) {
      html += `<h3>Sequences</h3><div class="table-wrap"><table class="layers"><thead><tr><th>Name</th><th>Frame size</th></tr></thead><tbody>${r.sequences.map((s) => `<tr><td>${esc(s.name)}</td><td>${esc(s.size || '–')}</td></tr>`).join('')}</tbody></table></div>`;
    }
    if (r.media.length) {
      html += `<h3>Media files the project links to</h3><div class="actions"><button id="csv" type="button" class="link">Download this list as CSV</button></div>`;
      html += `<div class="table-wrap"><table class="layers"><thead><tr><th>File</th><th>Type</th><th>Folder</th></tr></thead><tbody>${r.media.map((m) => `<tr><td>${esc(m.name)}</td><td>${esc(m.kind)}</td><td class="small muted">${esc(m.folder)}</td></tr>`).join('')}</tbody></table></div>`;
    }
    $('#report').innerHTML = html;
    const b = $('#csv');
    if (b) b.addEventListener('click', () => { download(name.replace(/\.prproj$/i, '') + '_media.csv', csvOf(last.media)); track('view_csv', String(last.media.length > 100 ? '100+' : last.media.length)); });
  }
  async function handle(file) {
    if (!file) return;
    if (!/\.prproj$/i.test(file.name)) return track('view_fail', 'not_prproj'), setStatus('Please choose a Premiere Pro project (.prproj).', 'error');
    panel.hidden = true; setStatus(`Reading ${file.name}…`, 'busy');
    try {
      const r = await call({ file }); last = r; render(r, file.name); panel.hidden = false; setStatus('');
      track('view_ok', `v${r.version}${r.partial ? ':partial' : ''}`);
    } catch (err) { track('view_fail', err.code || 'error'); setStatus(err.message, 'error'); }
  }
  drop.addEventListener('click', () => input.click());
  drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
  input.addEventListener('change', () => handle(input.files[0]));
  ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', (e) => handle(e.dataTransfer.files[0]));
})();
