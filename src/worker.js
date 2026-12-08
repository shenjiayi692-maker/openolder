// Premiere conversion worker. Files never leave the browser.
import { inspect, downgrade, projectXmlBytes, downgradeProduction, prodsetVersion, releaseName, FIRST_PRODUCTION_VERSION, projectHead } from './lib/prproj.js';
import { unzipSync, zipSync } from './vendor/fflate.js';

const isProj = (p) => /\.prproj$/i.test(p);
const isProdset = (p) => /\.prodset$/i.test(p);
// A project with a wrong or shortened extension (seen in the stats as ".prp", gzip, 2026-12) is still a
// project: look at the content (gzip or plain XML whose head is <PremiereData>), not only the name.
function looksLikeProject(bytes) {
  const gz = bytes.length > 2 && bytes[0] === 0x1f && bytes[1] === 0x8b;
  const xml = bytes.length > 1 && (bytes[0] === 0x3c || (bytes[0] === 0xef && bytes[1] === 0xbb));
  if (!gz && !xml) return false;
  try { return projectHead(bytes, 4096).includes('<PremiereData'); } catch (_) { return false; }
}
const withoutExt = (p) => p.split('/').pop().replace(/\.[^.]+$/, '');

// Expand dropped items into {path, bytes}; zip archives are unpacked.
async function load(items) {
  const files = [];
  for (const it of items) {
    const bytes = new Uint8Array(await it.file.arrayBuffer());
    if (/\.zip$/i.test(it.path)) {
      let entries;
      try { entries = unzipSync(bytes); } catch (_) { throw Object.assign(new Error(`${it.path} could not be unzipped.`), { code: 'zip_unpack', path: it.path }); }
      for (const [p, b] of Object.entries(entries)) {
        if (p.endsWith('/') || p.startsWith('__MACOSX/') || /(^|\/)\.DS_Store$/.test(p)) continue;
        files.push({ path: p, bytes: b });
      }
    } else files.push({ path: it.path, bytes });
  }
  for (const f of files) f.proj = isProj(f.path) || (!isProdset(f.path) && looksLikeProject(f.bytes));
  return files;
}

function analyse(files, items = []) {
  const prodset = files.filter((f) => isProdset(f.path));
  if (prodset.length === 1) {
    const v = prodsetVersion(prodset[0].bytes);
    return { mode: 'production', name: prodset[0].path.split('/')[0], version: v, projects: files.filter((f) => f.proj).length, other: files.filter((f) => !f.proj && !isProdset(f.path)).length };
  }
  if (prodset.length > 1) throw new Error('These files contain more than one .prodset. Convert one Production at a time.');
  const projects = files.filter((f) => f.proj);
  if (!projects.length && items.length === 1 && /\.zip$/i.test(items[0].path)) {
    throw Object.assign(new Error('No Premiere Pro project (.prproj) found.'), { code: 'zip_no_project' });
  }
  if (!projects.length && files.some((f) => /\.aepx?$/i.test(f.path))) {
    throw Object.assign(new Error('This is an After Effects project (.aep). OpenOlder converts Premiere Pro projects (.prproj). After Effects can save a copy for the previous major version itself: File > Save As > Save a Copy As (previous version).'), { code: 'aep' });
  }
  if (!projects.length) throw new Error('No Premiere Pro project (.prproj) found.');
  return { mode: 'projects', items: projects.map((f) => { try { const i = inspect(f.bytes); return { path: f.path, version: i.version, release: i.release }; } catch (e) { return { path: f.path, error: e.message, code: e.code || 'read' }; } }) };
}

let cache = null;

self.onmessage = async (e) => {
  const { id, type, payload } = e.data;
  try {
    if (type === 'analyse') {
      cache = await load(payload.items);
      self.postMessage({ id, ok: true, result: { ...analyse(cache, payload.items), firstProduction: FIRST_PRODUCTION_VERSION } });
    } else if (type === 'xml') {
      // PRPROJ to XML page: the raw project XML of each dropped project (inside a Production too).
      const out = []; const errors = [];
      for (const f of (cache || []).filter((x) => x.proj)) {
        try { out.push({ name: withoutExt(f.path) + '.xml', bytes: projectXmlBytes(f.bytes) }); } catch (err) { errors.push({ path: f.path, error: err.message }); }
      }
      if (!out.length) throw new Error(errors[0]?.error || 'No Premiere Pro project (.prproj) found.');
      if (out.length === 1) {
        self.postMessage({ id, ok: true, result: { name: out[0].name, bytes: out[0].bytes, errors, count: 1 } }, [out[0].bytes.buffer]);
      } else {
        const seen = {}; const entries = {};
        for (const f of out) { let n = f.name; if (seen[n]) n = n.replace(/\.xml$/, `_${++seen[f.name]}.xml`); else seen[n] = 1; entries[n] = f.bytes; }
        const zip = zipSync(entries);
        self.postMessage({ id, ok: true, result: { name: 'premiere_project_xml.zip', bytes: zip, errors, count: out.length } }, [zip.buffer]);
      }
    } else if (type === 'convert') {
      const target = payload.target;
      const a = analyse(cache);
      if (a.mode === 'production') {
        const r = downgradeProduction(cache, target);
        const zip = zipSync(Object.fromEntries(r.files.map((f) => [f.path, [f.bytes, { level: 0 }]])));
        self.postMessage({ id, ok: true, result: { name: `${r.folder}_Premiere${releaseName(r.targetVersion)}.zip`, bytes: zip, errors: r.errors, projects: r.projects, copied: r.copied } }, [zip.buffer]);
        return;
      }
      const out = []; const errors = [];
      for (const f of cache.filter((x) => x.proj)) {
        try {
          const r = downgrade(f.bytes, target);
          const base = withoutExt(f.path);
          out.push({ name: `${base}_Premiere${releaseName(r.targetVersion)}.prproj`, bytes: r.bytes });
        } catch (err) { errors.push({ path: f.path, error: err.message }); }
      }
      if (!out.length) throw new Error(errors[0]?.error || 'Nothing could be converted.');
      if (out.length === 1) {
        self.postMessage({ id, ok: true, result: { name: out[0].name, bytes: out[0].bytes, errors } }, [out[0].bytes.buffer]);
      } else {
        const zip = zipSync(Object.fromEntries(out.map((f) => [f.name, [f.bytes, { level: 0 }]])));
        self.postMessage({ id, ok: true, result: { name: `Premiere${releaseName(target)}_projects.zip`, bytes: zip, errors } }, [zip.buffer]);
      }
    }
  } catch (err) {
    const msg = err?.message && err.message !== '[object Object]' ? err.message : 'Something went wrong while reading these files.';
    self.postMessage({ id, ok: false, error: msg, code: err.code, path: err.path });
  }
};
