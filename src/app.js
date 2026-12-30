// OpenOlder UI: Premiere Pro project / Production downgrader.
(function () {
  const CFG = Object.assign({ defaultTarget: null }, window.OPENOLDER_CONFIG || {});
  // UI messages; translated pages set window.OPENOLDER_I18N (built from src/i18n/<lang>.json "app").
  const MSG = Object.assign({
    readingOne: 'Reading {name}…', readingMany: 'Reading {n} files…', production: 'Production', prodCounts: '{projects} projects, {other} other files',
    version: 'version {v}', noOlderProduction: 'There is no older Premiere version this Production can be converted to.',
    notProjects: 'None of these files could be read as Premiere Pro projects.', alreadyOldest: 'These projects are already from the oldest Premiere version we know.',
    converting: 'Converting…', doneProject: 'Done. Open the downloaded project in Premiere Pro {version}. Features that only exist in newer versions will not appear.',
    doneFiles: 'Done. Open the downloaded files in Premiere Pro {version}. Features that only exist in newer versions will not appear.',
    partial: 'Partial download. {included} of {total} files included. Could not convert: {names}.', errors: {}, sendFile: 'Email us the file',
    noStart: 'The converter could not start in this browser. Please update your browser (Chrome, Edge, Firefox or Safari) or try another one, then drop the file again.',
    crashed: 'The converter stopped, most likely because this project is too large for the memory available to this browser tab. Close other tabs and drop the file again; converting to 2026 needs the least memory.',
    untested: 'This project was saved by a Premiere release newer than Premiere {newest}. Converting it has not been tested yet, so the result may not open. Keep the original. If it fails, email hello@openolder.com: support for the new release is being added.',
    thanksYes: 'Thanks! Good to know it works.', thanksNo: 'Sorry about that.', copied: 'Link copied',
    fbOpen: 'Tell us what happened', fbTitle: 'What happened in Premiere?', fbKind: 'Problem', fbChoose: 'Choose one',
    fbWont: 'Premiere showed an error and did not open it', fbCrash: 'Premiere crashed or froze', fbMissing: 'It opened, but something is missing or wrong', fbNotTried: 'I have not tried it yet', fbOther: 'Something else',
    fbDetails: 'Details (optional)', fbHint: 'What did Premiere say? What is missing?', fbEmail: 'Email, if you want a reply', fbAlso: 'Also sent with your message',
    fbNote: 'Your project is not sent. We keep your message and email only to fix the problem and answer you.', fbSend: 'Send', fbClose: 'Close',
    fbPick: 'Please choose what happened.', fbWrite: 'Please write a few words about what happened.', fbBadMail: 'Please check the email address, or leave it empty.',
    fbSending: 'Sending…', fbSent: 'Sent. Thank you! If you can, email us the project too (it holds only the edit, no media):', fbFail: 'It could not be sent. Please try again, or email hello@openolder.com.',
  }, window.OPENOLDER_I18N || {});
  const t = (k, v) => MSG[k].replace(/\{(\w+)\}/g, (_, n) => v[n]);
  const tErr = (m) => MSG.errors[m] || m;
  const $ = (s) => document.querySelector(s);
  const drop = $('#drop'), input = $('#file'), folderInput = $('#folder'), status = $('#status');
  const panel = $('#result'), list = $('#items'), targetEl = $('#target'), btn = $('#convert');
  const RELEASES = [[38, '2020.1'], [39, '2021'], [40, '2022'], [41, '2023'], [42, '2024'], [43, '2025'], [45, '2026'], [46, '27']];
  const RELEASES_ALL = [[22, 'CS4'], [23, 'CS5'], [24, 'CS5.5'], [25, 'CS6'], [26, 'CC'], [27, '2014'], [28, '2014.1'], [29, '2015'], [30, '2015.1'], [32, '2017'], [33, '2018'], [34, '2018.1'], [35, '2019'], [36, '2019.1'], [37, '2020'], ...RELEASES];

  let reqId = 0; const pending = new Map(); let analysis = null;
  // The worker can crash on a huge project (out of memory). Fail the waiting request so the page
  // does not hang, and start a fresh worker next time (the files have to be dropped again).
  // A worker that never said "ready" did not load at all (e.g. an old browser without module workers),
  // which is a different problem from running out of memory (seen as 6 crashes on 1-10 MB files, 2026-12-14).
  let worker = null; let workerReady = false;
  const getWorker = () => {
    if (worker) return worker;
    workerReady = false;
    worker = new Worker('/worker.js', { type: 'module' });
    worker.onmessage = (e) => { if (e.data && e.data.ready) { workerReady = true; return; } const p = pending.get(e.data.id); if (!p) return; pending.delete(e.data.id); e.data.ok ? p.resolve(e.data.result) : p.reject(Object.assign(new Error(e.data.error), { code: e.data.code, path: e.data.path })); };
    worker.onerror = (e) => {
      if (e && e.preventDefault) e.preventDefault();
      try { worker.terminate(); } catch (_) { /* ignore */ }
      worker = null; analysis = null;
      const waiting = [...pending.values()]; pending.clear();
      const started = workerReady;
      waiting.forEach((p) => p.reject(new Error(started ? MSG.crashed : MSG.noStart)));
      track('crash', started ? 'worker' : 'start');
    };
    return worker;
  };
  const call = (type, payload) => new Promise((resolve, reject) => { const id = ++reqId; pending.set(id, { resolve, reject }); getWorker().postMessage({ id, type, payload }); });
  const setStatus = (m, k) => { status.textContent = m; status.className = 'status ' + (k || ''); };
  // After an error, a mail link with a fixed subject tag so real reports stand out from sales email.
  // A Final Cut file dropped here: a direct link to the timeline converter (9 such drops on 2026-12-17).
  const addFcpxmlLink = () => {
    const a = document.createElement('a'); a.href = '/fcpxml-to-xml/'; a.textContent = 'FCPXML to Premiere XML →';
    status.append(' ', a);
  };
  const addReportLink = (detail, where) => {
    const a = document.createElement('a');
    const body = `Hi,\n\nThis project did not work in OpenOlder (${location.pathname}).\nWhat it said: ${detail}\nPremiere version that saved it (if known):\nVersion I need to open it in:\n\nI have attached the .prproj (it contains no media, only the edit), or: I can't share it.\n\n`;
    a.href = `mailto:hello@openolder.com?subject=${encodeURIComponent('[OpenOlder feedback] Project that does not convert')}&body=${encodeURIComponent(body)}`;
    a.textContent = MSG.sendFile;
    (where || status).append(' ', a);
  };
  // Anonymous usage count (see functions/api/e.js): event name and a short category only.
  const track = (e, d) => { try { navigator.sendBeacon('/api/e', JSON.stringify({ e, d: d || '', p: location.pathname })); } catch (_) { /* ignore */ } };
  // One anonymous visit count per page view, with where it came from: utm_source from the link, else the referring site's domain, else direct/internal.
  try { const q = new URLSearchParams(location.search).get('utm_source'); let src = q ? 'utm:' + q : ''; if (!src) { const r = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : ''; src = !r ? 'direct' : (r === location.hostname.replace(/^www\./, '') ? 'internal' : r); } track('view', src); } catch (_) { /* ignore */ }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const relName = (v) => (RELEASES_ALL.find(([n]) => n === v) || [, t('version', { v })])[1];

  // After a successful conversion: ask whether the project opened (one anonymous yes/no count) and offer the
  // page link to keep or pass on. A tip link shows only when the build sets one (scripts/build.mjs TIP_URL).
  const after = $('#after'), afterQ = $('#after-q'), afterMsg = $('#after-msg');
  let lastDone = '', lastFrom = '';
  const showAfter = (mode, target) => {
    if (!after) return;
    lastFrom = [...new Set(analysis.items.map((it) => it.version).filter(Boolean))].map(relName).join(', ');
    lastDone = `${mode}:${relName(target)}`;
    afterQ.hidden = false; afterMsg.hidden = true; afterMsg.textContent = '';
    if (CFG.tipUrl) { $('#tip-link').href = CFG.tipUrl; $('#tip').hidden = false; }
    after.hidden = false;
  };
  // Feedback box after "No, it did not open" (functions/api/feedback.js). Built only when needed, so the pages' own
  // text does not change. The project and its file name are never sent; the visitor can read what is.
  let fb = null;
  const openFeedback = () => {
    const context = [`Converted: ${lastDone}`, `Saved with: ${lastFrom}`, `Page language: ${document.documentElement.lang}`, `Browser: ${navigator.userAgent}`].join('\n');
    if (!fb) {
      const css = document.createElement('style');
      css.textContent = '.fb{width:min(560px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow:auto;box-sizing:border-box;border:1px solid var(--line);border-radius:14px;background:var(--card);color:var(--fg);padding:22px}.fb::backdrop{background:rgba(0,0,0,.5)}.fb h2{margin:0 0 12px;font-size:1.15rem}.fb label{display:block;margin:12px 0 0;font-size:.92rem}.fb select,.fb textarea,.fb input{display:block;width:100%;box-sizing:border-box;margin-top:6px;padding:9px 10px;font:inherit;font-size:16px;color:var(--fg);background:var(--bg-soft);border:1px solid var(--line);border-radius:8px}.fb details{margin-top:12px;font-size:.88rem}.fb pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:.8rem}.fb-hp{position:absolute;left:-9999px}';
      document.head.append(css);
      fb = document.createElement('dialog'); fb.id = 'fb'; fb.className = 'fb'; fb.setAttribute('aria-labelledby', 'fb-h');
      const m = (k) => esc(MSG[k]);
      fb.innerHTML = `<form method="dialog" novalidate><h2 id="fb-h">${m('fbTitle')}</h2>
        <label>${m('fbKind')}<select name="kind"><option value="">${m('fbChoose')}</option><option value="wont_open">${m('fbWont')}</option><option value="crash">${m('fbCrash')}</option><option value="missing">${m('fbMissing')}</option><option value="not_tried">${m('fbNotTried')}</option><option value="other">${m('fbOther')}</option></select></label>
        <label>${m('fbDetails')}<textarea name="message" rows="4" maxlength="4000" placeholder="${m('fbHint')}"></textarea></label>
        <label>${m('fbEmail')}<input name="email" type="email" maxlength="254" autocomplete="email"></label>
        <div class="fb-hp" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>
        <details><summary>${m('fbAlso')}</summary><pre></pre></details>
        <p class="small muted">${m('fbNote')}</p><p class="status" role="status" aria-live="polite"></p>
        <div class="actions"><button type="submit" class="btn-primary">${m('fbSend')}</button><button type="button" class="link" data-close>${m('fbClose')}</button></div></form>`;
      document.body.append(fb);
      const form = fb.querySelector('form'), out = fb.querySelector('.status'), send = form.querySelector('[type=submit]');
      const say = (text, k) => { out.textContent = text; out.className = 'status ' + (k || ''); };
      fb.querySelector('[data-close]').addEventListener('click', () => fb.close());
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const kind = form.kind.value;
        if (!kind) return say(MSG.fbPick, 'error');
        if (kind === 'other' && !form.message.value.trim()) return say(MSG.fbWrite, 'error');
        if (!form.email.checkValidity()) return say(MSG.fbBadMail, 'error');
        send.disabled = true; say(MSG.fbSending, 'busy');
        try {
          const r = await fetch('/api/feedback', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ page: location.pathname, kind, message: form.message.value, email: form.email.value, website: form.website.value, context: fb.querySelector('pre').textContent }) });
          if (!r.ok) throw new Error(String(r.status));
          form.reset(); say(MSG.fbSent, 'ok'); addReportLink(`converted to ${lastDone}, but the result did not open`, out);
        } catch (_) { send.disabled = false; say(MSG.fbFail, 'error'); }
      });
    }
    fb.querySelector('pre').textContent = context;
    fb.querySelector('.status').textContent = ''; fb.querySelector('[type=submit]').disabled = false;
    fb.showModal();
  };
  if (after) {
    after.querySelectorAll('[data-opened]').forEach((b) => b.addEventListener('click', () => {
      const yes = b.dataset.opened === 'yes';
      track('opened', `${yes ? 'yes' : 'no'}:${lastDone}`);
      afterQ.hidden = true; afterMsg.textContent = yes ? MSG.thanksYes : MSG.thanksNo; afterMsg.hidden = false;
      if (yes) return;
      const again = document.createElement('button'); again.type = 'button'; again.className = 'link'; again.textContent = MSG.fbOpen;
      again.addEventListener('click', openFeedback); afterMsg.append(' ', again);
      openFeedback();
    }));
    $('#copy-link').addEventListener('click', async (e) => {
      const link = location.origin + location.pathname;
      try { await navigator.clipboard.writeText(link); e.target.textContent = MSG.copied; } catch (_) { e.target.textContent = link; } // no clipboard access: show the link to copy by hand
      track('share_copy', lastDone);
    });
    $('#tip-link').addEventListener('click', () => track('tip_click', lastDone));
  }
  // Demo video: nothing is requested from YouTube until the visitor clicks play.
  document.querySelectorAll('[data-yt]').forEach((b) => b.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(b.dataset.yt)}?autoplay=1&rel=0`;
    f.referrerPolicy = 'strict-origin-when-cross-origin'; // YouTube refuses to play (error 153) without the embedding site's origin
    f.title = b.dataset.title || 'Demo video'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
    b.replaceWith(f); track('video_play', '');
  }));

  document.querySelectorAll('[data-ytlink]').forEach((a) => a.addEventListener('click', () => track('video_play', 'link')));

  function download(name, bytes) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([bytes])); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
  }

  // Read dropped folders recursively (Chrome, Edge, Firefox, Safari).
  async function entriesToItems(entries) {
    const out = [];
    const readAll = (reader) => new Promise((res, rej) => { const acc = []; const step = () => reader.readEntries((b) => { if (!b.length) return res(acc); acc.push(...b); step(); }, rej); step(); });
    async function walk(entry, prefix) {
      if (entry.isFile) {
        const file = await new Promise((res, rej) => entry.file(res, rej));
        out.push({ path: prefix + entry.name, file });
      } else if (entry.isDirectory) {
        for (const child of await readAll(entry.createReader())) await walk(child, prefix + entry.name + '/');
      }
    }
    for (const e of entries) if (e) await walk(e, '');
    return out;
  }

  function fillTargets(sourceVersion, minVersion) {
    targetEl.innerHTML = '';
    const opts = RELEASES_ALL.filter(([v]) => v < sourceVersion && v >= (minVersion || 0)).reverse();
    opts.forEach(([v, n], i) => {
      const o = document.createElement('option'); o.value = v; o.textContent = `Premiere Pro ${n}`;
      if ((CFG.defaultTarget && v === CFG.defaultTarget) || (!CFG.defaultTarget && i === 0)) o.selected = true;
      targetEl.appendChild(o);
    });
    if (CFG.defaultTarget && ![...targetEl.options].some((o) => o.selected && +o.value === CFG.defaultTarget) && targetEl.options.length) targetEl.options[0].selected = true;
    return opts.length;
  }

  // For diagnosing failed reads without knowing the file: its extension, what its first bytes say it is, and a size range.
  async function describe(it) {
    const f = it && it.file;
    if (!f) return 'none:none:none';
    const m = /\.([a-z0-9]{1,8})$/i.exec(f.name || ''); const ext = m ? m[1].toLowerCase() : 'none';
    let sig = 'unread';
    try {
      const b = new Uint8Array(await f.slice(0, 8).arrayBuffer());
      const s = (x) => x.every((v, i) => b[i] === v);
      sig = !b.length ? 'empty' : s([0x1f, 0x8b]) ? 'gzip' : s([0x50, 0x4b]) ? 'zip' : s([0x37, 0x7a, 0xbc, 0xaf]) ? '7z'
        : (s([0x3c]) || s([0xef, 0xbb, 0xbf, 0x3c]) || s([0xff, 0xfe]) || s([0x7b])) ? 'xml' : s([0x25, 0x50, 0x44, 0x46]) ? 'pdf' : 'other';
    } catch (_) { /* keep 'unread' */ }
    const mb = f.size / 1e6;
    const size = mb < 1 ? 'lt1mb' : mb < 10 ? '1-10mb' : mb < 50 ? '10-50mb' : 'gt50mb';
    return `${ext}:${sig}:${size}`;
  }
  const failedItem = (items, analysis) => {
    const bad = analysis && analysis.items ? analysis.items.find((x) => x.error) : null;
    return (bad && items.find((x) => x.path === bad.path)) || items[0];
  };

  async function handle(items) {
    if (!items.length) return;
    panel.hidden = true; if (after) after.hidden = true; setStatus(items.length === 1 ? t('readingOne', { name: items[0].path }) : t('readingMany', { n: items.length }), 'busy');
    try {
      analysis = await call('analyse', { items });
      if (analysis.mode === 'production') {
        list.innerHTML = `<tr><td class="lname">${esc(analysis.name)} <span class="muted">(${esc(MSG.production)})</span></td><td>Premiere Pro ${esc(relName(analysis.version))}</td><td class="num">${esc(t('prodCounts', { projects: analysis.projects, other: analysis.other }))}</td></tr>`;
        if (!fillTargets(analysis.version, analysis.firstProduction)) return track('analyze_fail', `no_older:prod:${analysis.version}`), setStatus(MSG.noOlderProduction, 'error');
      } else {
        list.innerHTML = analysis.items.map((it) => `<tr><td class="lname">${esc(it.path.split('/').pop())}</td><td>${it.error ? `<span class="err">${esc(tErr(it.error))}</span>` : 'Premiere Pro ' + esc(it.release || relName(it.version))}</td><td></td></tr>`).join('');
        const ok = analysis.items.filter((it) => !it.error);
        if (!ok.length) {
          const first = analysis.items[0];
          const code = ['gzip', 'no-version', 'not-premiere', 'fcpxml', 'xmeml'].includes(first.code) ? first.code : 'read';
          track('analyze_fail', `${code}:${await describe(failedItem(items, analysis))}`);
          const message = analysis.items.length === 1 ? tErr(first.error) : MSG.notProjects;
          setStatus(message, 'error');
          if (code === 'fcpxml') return addFcpxmlLink();
          return code === 'xmeml' ? undefined : addReportLink(message); // a timeline file is not a bug
        }
        if (!fillTargets(Math.min(...ok.map((it) => it.version)))) return track('analyze_fail', `no_older:proj:${Math.min(...ok.map((it) => it.version))}`), setStatus(MSG.alreadyOldest, 'error');
      }
      const mode = analysis.mode === 'production' ? 'production' : items.length > 1 ? 'batch' : 'single';
      const from = analysis.mode === 'production' ? analysis.version : Math.min(...analysis.items.filter((it) => !it.error).map((it) => it.version));
      track('analyze_ok', `${mode}:${relName(from)}`);
      panel.hidden = false;
      $('#batch').hidden = analysis.mode === 'production';
      // A release newer than the newest one we know (e.g. Premiere 27): may have changed the format again.
      const newest = 46; // newest release verified in real Premiere (27, verified 2026-11-22)
      const maxSeen = analysis.mode === 'production' ? analysis.version : Math.max(...analysis.items.filter((it) => !it.error).map((it) => it.version));
      setStatus(maxSeen > newest ? t('untested', { newest: relName(newest) }) : '', maxSeen > newest ? 'error' : '');
      if (maxSeen > newest) addReportLink(`project version ${maxSeen}`);
    } catch (err) {
      const kind = ['zip_unpack', 'zip_no_project', 'aep', 'fcpxml', 'xmeml', 'prodset_only'].includes(err.code) ? err.code
        : err.message === MSG.crashed ? 'crash' : err.message === MSG.noStart ? 'nostart' : 'error';
      const input = items.find(item => item.path === err.path) || items[0];
      track('analyze_fail', `${kind}:${await describe(input)}`);
      setStatus(tErr(err.message), 'error');
      if (kind === 'fcpxml') addFcpxmlLink();
      if (!['aep', 'fcpxml', 'xmeml', 'prodset_only', 'nostart'].includes(kind)) addReportLink(err.message); // an After Effects or timeline file, or a .prodset on its own, is not a bug
    }
  }

  async function convert() {
    if (!analysis) return;
    btn.disabled = true; if (after) after.hidden = true; setStatus(MSG.converting, 'busy');
    try {
      const target = parseInt(targetEl.value, 10);
      const r = await call('convert', { target });
      download(r.name, r.bytes);
      let msg = t(/\.zip$/.test(r.name) ? 'doneFiles' : 'doneProject', { version: relName(target) });
      if (r.errors?.length) {
        const included = r.count ?? (r.projects != null ? r.projects + r.copied : 1);
        msg = t('partial', { included, total: included + r.errors.length, n: r.errors.length, names: r.errors.map((e) => e.path.split('/').pop()).join(', ') });
      }
      const mode = analysis.mode === 'production' ? 'production' : r.errors?.length || /\.zip$/.test(r.name) ? 'batch' : 'single';
      if (r.errors?.length) {
        track('convert_partial', `${mode}:${relName(target)}`);
        setStatus(msg, 'error');
        addReportLink(r.errors.map((e) => tErr(e.error || '')).join('; '));
        return;
      }
      track('convert_ok', `${mode}:${relName(target)}`);
      // How often the same browser converts: today's count on this computer (1, 2, 3-5, 6+) and whether it also converted on an earlier day.
      // Kept only in this browser's localStorage (date and two small numbers); only the bucket is sent, for deciding a fair free allowance.
      try {
        const day = new Date().toISOString().slice(0, 10);
        const u = JSON.parse(localStorage.getItem('oo_use') || '{}');
        const ret = u.first && u.first < day ? 'ret' : 'new';
        const n = u.day === day ? (u.n || 0) + 1 : 1;
        localStorage.setItem('oo_use', JSON.stringify({ first: u.first || day, day, n }));
        track('conv_nth', `${n === 1 ? '1' : n === 2 ? '2' : n <= 5 ? '3-5' : '6plus'}:${ret}:${mode}`);
      } catch (_) { /* storage blocked: skip */ }
      setStatus(msg, 'ok');
      showAfter(mode, target);
    } catch (err) {
      const kind = /too large/i.test(err.message) ? 'too_large' : err.message === MSG.crashed ? 'crash' : /damaged|decompress/i.test(err.message) ? 'damaged' : 'error';
      track('convert_fail', kind);
      if (!analysis) panel.hidden = true; // the worker restarted: the files must be dropped again
      setStatus(tErr(err.message), 'error'); addReportLink(err.message);
    } finally { btn.disabled = false; }
  }

  drop.addEventListener('click', (e) => { if (!e.target.closest('#pick-folder, input')) input.click(); });
  $('#pick-folder').addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); folderInput.click(); });
  // Take the list and then empty the input: otherwise choosing the same file again fires no "change" event and nothing happens.
  input.addEventListener('change', () => { const fs = [...input.files].map((f) => ({ path: f.name, file: f })); input.value = ''; handle(fs); });
  folderInput.addEventListener('change', () => { const fs = [...folderInput.files].map((f) => ({ path: f.webkitRelativePath || f.name, file: f })); folderInput.value = ''; handle(fs); });
  ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', async (e) => {
    const its = e.dataTransfer.items;
    if (its && its.length && its[0].webkitGetAsEntry) handle(await entriesToItems([...its].map((i) => i.webkitGetAsEntry())));
    else handle([...e.dataTransfer.files].map((f) => ({ path: f.name, file: f })));
  });
  btn.addEventListener('click', convert);
  // PRPROJ to XML page only (pages.json "xmlExtract"): download the project's own XML, unzipped in the browser.
  if (CFG.xmlExtract) {
    const xb = document.createElement('button'); xb.id = 'xml'; xb.type = 'button'; xb.className = 'btn-primary btn-secondary'; xb.textContent = 'Download the project XML';
    btn.after(xb);
    xb.addEventListener('click', async () => {
      if (!analysis) return;
      xb.disabled = true; setStatus('Extracting the XML…', 'busy');
      try {
        const r = await call('xml', {});
        download(r.name, r.bytes);
        let msg = r.count > 1 ? `Done. ${r.count} XML files are in the downloaded .zip.` : 'Done. This is Premiere\'s own project XML (not Final Cut Pro XML): open it in a text editor or a script.';
        if (r.errors?.length) msg += ` ${r.errors.length} file(s) could not be read: ${r.errors.map((e) => e.path.split('/').pop()).join(', ')}.`;
        track('xml_extract_ok', r.count > 1 ? 'multi' : 'one');
        setStatus(msg, r.errors?.length ? 'error' : 'ok');
      } catch (err) {
        track('xml_extract_fail', err.message === MSG.crashed ? 'crash' : /decompress/i.test(err.message) ? 'damaged' : 'error');
        if (!analysis) panel.hidden = true;
        setStatus(tErr(err.message), 'error');
      } finally { xb.disabled = false; }
    });
  }
  // Version list as CSV (file, saved with, status). Opens in Excel; a BOM keeps accents readable.
  $('#csv').addEventListener('click', () => {
    if (!analysis || analysis.mode === 'production') return;
    const q = (v) => `"${String(v).replace(/"/g, '""')}"`;
    const rows = [['file', 'saved_with', 'project_version', 'status']].concat(analysis.items.map((it) => [
      it.path, it.error ? 'unknown' : `Premiere ${it.release || relName(it.version)}`, it.error ? '' : it.version, it.error ? tErr(it.error) : 'ok',
    ]));
    download('premiere_project_versions.csv', new TextEncoder().encode('\ufeff' + rows.map((r) => r.map(q).join(',')).join('\r\n') + '\r\n'));
    track('versions_csv', `n${Math.min(analysis.items.length, 50)}`);
  });
})();
