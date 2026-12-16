// OpenOlder UI: Ableton Live 13 -> 12 converter (prepared 2026-12-16, not yet verified with a real Live 13 set).
(function () {
  const $ = (s) => document.querySelector(s);
  const drop = $('#drop'), input = $('#file'), status = $('#status'), panel = $('#result'), btn = $('#convert');
  const worker = new Worker('/worker-als13.js', { type: 'module' });
  let reqId = 0; const pending = new Map(); let current = null;
  worker.onmessage = (e) => { const p = pending.get(e.data.id); if (!p) return; pending.delete(e.data.id); e.data.ok ? p.resolve(e.data.result) : p.reject(new Error(e.data.error)); };
  const call = (type, payload) => new Promise((resolve, reject) => { const id = ++reqId; pending.set(id, { resolve, reject }); worker.postMessage({ id, type, payload }); });
  // Anonymous usage count (see functions/api/e.js): event name and a short category only.
  const track = (e, d) => { try { navigator.sendBeacon('/api/e', JSON.stringify({ e, d: d || '', p: location.pathname })); } catch (_) { /* ignore */ } };
  // One anonymous visit count per page view, with where it came from: utm_source from the link, else the referring site's domain, else direct/internal.
  try { const q = new URLSearchParams(location.search).get('utm_source'); let src = q ? 'utm:' + q : ''; if (!src) { const r = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : ''; src = !r ? 'direct' : (r === location.hostname.replace(/^www\./, '') ? 'internal' : r); } track('view', src); } catch (_) { /* ignore */ }
  const setStatus = (m, k) => { status.textContent = m; status.className = 'status ' + (k || ''); };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function download(name, bytes) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([bytes])); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
  }
  function renderReport(r, name) {
    const t = r.tracks;
    const rows = [
      ['File', esc(name)],
      ['Saved with', esc(r.creator || `Live (version ${r.minor})`)],
      ['Tracks', `${t.midi} MIDI · ${t.audio} audio · ${t.returns} return · ${t.groups} group`],
      ['Plug-ins', r.plugins.length ? r.plugins.map(esc).join(', ') : 'None'],
    ];
    let html = `<table class="spec"><tbody>${rows.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join('')}</tbody></table>`;
    if (r.canDowngrade && r.live13Only.length) html += `<p class="warnbox"><strong>Live 13 devices Live 12 will not load:</strong> ${r.live13Only.map((d) => esc(`${d.label} (${d.count}×)`)).join('; ')}. Freeze and flatten those tracks in Live 13 first if you want to keep their sound.</p>`;
    $('#report').innerHTML = html;
    btn.hidden = !r.canDowngrade;
  }
  async function handle(file) {
    if (!file) return;
    if (!/\.als$/i.test(file.name)) return track('als_fail', 'not_als'), setStatus('Please choose an Ableton Live set (.als).', 'error');
    panel.hidden = true; setStatus(`Reading ${file.name}…`, 'busy');
    try {
      const r = await call('inspect', { file }); current = file; renderReport(r, file.name); panel.hidden = false;
      track('als_ok', `live${r.major ?? 'unknown'}`);
      setStatus(r.canDowngrade ? '' : (r.major === 12 ? 'This set is from Live 12. To open it in Live 11, use the Live 12 to 11 converter: openolder.com/ableton-12-to-11/' : `This set is from Live ${r.major ?? '?'}. Only Live 13 sets need converting for Live 12.`), r.canDowngrade ? '' : 'ok');
    } catch (err) { track('als_fail', 'error'); setStatus(err.message, 'error'); }
  }
  async function convert() {
    if (!current) return; btn.disabled = true; setStatus('Converting…', 'busy');
    try {
      const r = await call('downgrade', { file: current });
      download(current.name.replace(/\.als$/i, '') + '_Live12.als', r.bytes);
      track('als_convert_ok', 'live12');
      setStatus('Done. Open the downloaded set in Live 12 and check it before you rely on it. Keep the original.', 'ok');
    } catch (err) { track('als_convert_fail', 'error'); setStatus(err.message, 'error'); } finally { btn.disabled = false; }
  }
  drop.addEventListener('click', () => input.click());
  drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
  input.addEventListener('change', () => handle(input.files[0]));
  ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', (e) => handle(e.dataTransfer.files[0]));
  btn.addEventListener('click', convert);
})();
