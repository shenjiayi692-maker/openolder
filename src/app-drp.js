// OpenOlder UI: DaVinci Resolve project downgrade.
(function () {
  const $ = (s) => document.querySelector(s);
  const drop = $('#drop'), input = $('#file'), status = $('#status'), panel = $('#result');
  const track = (e, d) => { try { navigator.sendBeacon('/api/e', JSON.stringify({ e, d: d || '', p: location.pathname })); } catch (_) { /* ignore */ } };
  try { const q = new URLSearchParams(location.search).get('utm_source'); let src = q ? 'utm:' + q : ''; if (!src) { const r = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : ''; src = !r ? 'direct' : (r === location.hostname.replace(/^www\./, '') ? 'internal' : r); } track('view', src); } catch (_) { /* ignore */ }
  const worker = new Worker('/worker-drp.js', { type: 'module' });
  let reqId = 0; const pending = new Map(); let current = null; let context = {};
  worker.onmessage = (e) => { const p = pending.get(e.data.id); if (!p) return; pending.delete(e.data.id); e.data.ok ? p.resolve(e.data.result) : p.reject(Object.assign(new Error(e.data.error), { code: e.data.code })); };
  worker.onerror = () => { for (const p of pending.values()) p.reject(new Error('This browser could not run the converter. Please try an up-to-date Chrome, Edge, Firefox or Safari.')); pending.clear(); };
  const call = (payload) => new Promise((resolve, reject) => { const id = ++reqId; pending.set(id, { resolve, reject }); worker.postMessage({ id, payload }); });
  const FB_BUTTON = '<button type="button" class="link" data-feedback>Report this problem</button>';
  const setStatus = (m, k) => { status.textContent = m; status.className = 'status ' + (k || ''); if (k === 'error') { context.error = m; status.insertAdjacentHTML('beforeend', ' ' + FB_BUTTON); } };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const table = (rows) => `<table class="spec"><tbody>${rows.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join('')}</tbody></table>`;
  const list = (a) => (a.length ? `<ul>${a.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '');

  function reportHtml(r) {
    const c = r.contents, v = r.converted;
    const speeds = [[v.speedConstant, 'constant'], [v.speedRamp, 'straight ramp'], [v.speedEased, 'eased ramp'], [v.speedFreeze, 'freeze frame']].filter(([n]) => n);
    const check = [];
    if (v.speedEased) check.push('Eased speed ramps were rebuilt from short straight pieces. Play them once.');
    if (v.speedFreeze) check.push('Freeze frames were rewritten. Check that they hold the right frame.');
    if (r.check.includes('clip-eq-19')) check.push('If a clip uses the clip equalizer, Resolve 19 may fail to open this copy: it has 4 bands where Resolve 20 and 21 have 6, and this is not converted yet. Remove those settings in a duplicate of the project before exporting it.');
    if (r.check.includes('fusion')) check.push('Fusion compositions and Text+ titles are copied unchanged. Tools the older Resolve does not have will not render.');
    if (r.removed.some((x) => /had content/.test(x))) check.push('A track feature that only exists in the newer Resolve was removed.');
    const bad = r.notConverted.length;
    return table([
      ['Timelines', c.timelines], ['Clips', `${c.videoClips} video, ${c.audioClips} audio`],
      ['Markers converted', v.markers],
      ['Speed changes converted', speeds.length ? speeds.map(([n, t]) => `${n} ${t}`).join(' · ') : '0'],
      ['Copied unchanged', `${c.grades} clip grade records · ${c.generatorsAndSubtitles} titles, subtitles and generators · ${c.fusionComps} Fusion compositions`],
      ...(bad ? [['Not converted', `${bad} item${bad > 1 ? 's' : ''} in a form this tool does not know. They may be missing in the older Resolve.`]] : []),
    ]) + (check.length ? `<h3>Please check</h3>${list(check)}` : '');
  }

  async function convert(target) {
    const { file } = current; context.target = `Resolve ${target}`; delete context.error; delete context.report;
    $('#done').innerHTML = ''; setStatus(`Converting for Resolve ${target}…`, 'busy');
    try {
      const { bytes, report } = await call({ file, target });
      const name = file.name.replace(/\.drp$/i, '') + `_Resolve${target}.drp`;
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([bytes], { type: 'application/zip' })); a.download = name;
      document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 5000);
      setStatus(`Downloaded ${name}`, 'ok'); track('drp_convert_ok', `r${report.source.release}:${target}`);
      context.report = { ...report.contents, converted: report.converted, removed: report.removed, notConverted: report.notConverted, check: report.check };
      $('#done').innerHTML = `<h3>Conversion report: Resolve ${esc(report.source.release)} to ${target}</h3>${reportHtml(report)}<p>Did it open in Resolve ${target}? If not, or if something is missing: ${FB_BUTTON}</p>`;
    } catch (err) { track('drp_convert_fail', err.code || 'error'); setStatus(err.message, 'error'); }
  }

  async function handle(file) {
    if (!file) return;
    panel.hidden = true; $('#done').innerHTML = ''; context = {};
    if (!/\.drp$/i.test(file.name)) return track('drp_fail', 'ext'), setStatus('Please choose a DaVinci Resolve project export (.drp).', 'error');
    setStatus(`Reading ${file.name}…`, 'busy');
    try {
      const r = await call({ file }); current = { file }; context.savedWith = `Resolve ${r.app} (format ${r.version})`; context.size = `${Math.max(1, Math.round(file.size / 1024))} KB`;
      $('#report').innerHTML = table([['File', esc(file.name)], ['Saved with', `DaVinci Resolve ${esc(r.app)} <span class="muted">(project format ${r.version})</span>`]]);
      const targets = [[20, 15], [19, 14]].filter(([, f]) => f < r.version);
      $('#targets').innerHTML = !r.release ? '<p class="warnbox">This project was saved by a Resolve version this tool does not know yet.</p>'
        : targets.length ? targets.map(([t]) => `<button type="button" class="btn-primary" data-t="${t}">Convert for Resolve ${t}</button>`).join(' ')
          : '<p class="muted">This project is already in the Resolve 19 format. Resolve 19 and newer can import it as it is.</p>';
      panel.hidden = false; setStatus(''); track(r.release ? 'drp_ok' : 'drp_fail', r.release ? `r${r.release}` : `format${r.version}`);
    } catch (err) { track('drp_fail', err.code || 'error'); setStatus(err.message, 'error'); }
  }
  $('#targets').addEventListener('click', (e) => { const t = e.target.closest('[data-t]'); if (t) convert(Number(t.dataset.t)); });
  drop.addEventListener('click', () => input.click());
  drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
  input.addEventListener('change', () => { const f = input.files[0]; handle(f); input.value = ''; });
  ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', (e) => handle(e.dataTransfer.files[0]));

  // Feedback box: sends the message to /api/feedback (functions/api/feedback.js). The file name and the file are never included.
  const fb = $('#fb'), form = $('#fb-form'), fbStatus = $('#fb-status'), send = form.querySelector('[type=submit]');
  const say = (m, k) => { fbStatus.textContent = m; fbStatus.className = 'status ' + (k || ''); };
  const contextText = () => [`Browser: ${navigator.userAgent}`, ...Object.entries(context).map(([k, v]) => `${k}: ${typeof v === 'string' ? v : JSON.stringify(v)}`)].join('\n');
  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-feedback]')) return;
    if (context.error && !form.kind.value) form.kind.value = 'convert_error';
    $('#fb-ctx').textContent = contextText(); say(''); send.disabled = false; fb.showModal();
  });
  $('#fb-close').addEventListener('click', () => fb.close());
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.kind.value) return say('Please choose the kind of problem.', 'error');
    if (!form.message.value.trim() && form.kind.value !== 'works') return say('Please write a few words about what happened.', 'error');
    if (!form.email.checkValidity()) return say('Please check the email address, or leave it empty.', 'error');
    send.disabled = true; say('Sending…', 'busy');
    try {
      const r = await fetch('/api/feedback', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ page: location.pathname, kind: form.kind.value, message: form.message.value, email: form.email.value, website: form.website.value, context: contextText() }) });
      if (!r.ok) throw new Error(String(r.status));
      form.reset(); say('Sent. Thank you!', 'ok');
    } catch (_) {
      send.disabled = false; say('It could not be sent. Please try again, or email hello@openolder.com.', 'error');
    }
  });
})();
