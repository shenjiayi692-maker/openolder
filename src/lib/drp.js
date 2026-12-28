// DaVinci Resolve project (.drp) downgrade: 21/20 -> 20/19. PROTOTYPE, not used by any page.
//
// Own code. The format is undocumented; facts used here come from comparing real exports and from
// notes published in MIT-licensed projects: Kirtikklz/drp-inspect (container, blob layout),
// higuchiki/drpkit (marker list in 21) and samuelgursky/davinci-resolve-mcp (19 marker list, 19
// speed-map shape, import gate). See docs/research/drp-prototype.md for what is verified and what is not.

import { unzipSync, zipSync, strFromU8, strToU8 } from 'fflate';
import { decompress as unzstd } from 'fzstd';

export const DRP_TARGETS = {
  20: { project: 15, app: '20.3.2.0009' },
  19: { project: 14, app: '19.1.3.0007' },
};
const NAMES = { 14: '19', 15: '20', 16: '21', 17: '21' };

export class DrpError extends Error {
  constructor(code, message) { super(message); this.code = code; }
}

// ---- bytes ----------------------------------------------------------------
const view = (b) => new DataView(b.buffer, b.byteOffset, b.byteLength);
const cat = (...a) => {
  const out = new Uint8Array(a.reduce((n, x) => n + x.length, 0));
  let o = 0;
  for (const x of a) { out.set(x, o); o += x.length; }
  return out;
};
const u32 = (n) => { const b = new Uint8Array(4); view(b).setUint32(0, n >>> 0); return b; };
export const unhex = (h) => Uint8Array.from({ length: h.length / 2 }, (_, i) => parseInt(h.substr(i * 2, 2), 16));
export const hex = (b) => { let s = ''; for (const x of b) s += x.toString(16).padStart(2, '0'); return s; };

// ---- field list ("FieldsBlob"): u32 1, u32 count, then name/type/flag/value. Values stay raw bytes. ----
const SIZE = { 1: 1, 2: 4, 3: 4, 4: 8, 5: 8, 6: 8, 7: 4, 0x10: 9 };
const T = { INT: 2, I64: 5, DOUBLE: 6, STRING: 0x0a, BYTES: 0x0c };
export function readFields(b) {
  const v = view(b);
  if (b.length < 8 || v.getUint32(0) !== 1) return null;
  const count = v.getUint32(4);
  const out = [];
  let o = 8;
  while (out.length < count) {
    if (o + 4 > b.length) return null;
    const n = v.getUint32(o); o += 4;
    if (n % 2 || n > 400 || o + n + 5 > b.length) return null;
    let name = '';
    for (let i = 0; i < n; i += 2) name += String.fromCharCode(v.getUint16(o + i));
    o += n;
    const type = v.getUint32(o); const flag = b[o + 4]; o += 5;
    let len = SIZE[type];
    if (type === T.STRING || type === T.BYTES) {
      if (o + 4 > b.length) return null;
      const l = v.getInt32(o); len = 4 + Math.max(l, 0);
    }
    if (len === undefined || o + len > b.length) return null;
    out.push({ name, type, flag, raw: b.subarray(o, o + len) });
    o += len;
  }
  return o === b.length ? out : null;
}
export function writeFields(fields) {
  const parts = [u32(1), u32(fields.length)];
  for (const f of fields) {
    const n = new Uint8Array(f.name.length * 2);
    for (let i = 0; i < f.name.length; i++) view(n).setUint16(i * 2, f.name.charCodeAt(i));
    parts.push(u32(n.length), n, u32(f.type), Uint8Array.of(f.flag), f.raw);
  }
  return cat(...parts);
}
const field = (fs, name) => fs.find((f) => f.name === name);
const payload = (f) => f.raw.subarray(4);
const bytesField = (name, data) => ({ name, type: T.BYTES, flag: 0, raw: cat(u32(data.length), data) });
const doubleField = (name, x) => { const raw = new Uint8Array(8); view(raw).setFloat64(0, x); return { name, type: T.DOUBLE, flag: 0, raw }; };
const intField = (name, x) => { const raw = new Uint8Array(4); view(raw).setInt32(0, x); return { name, type: T.INT, flag: 0, raw }; };

// ---- protobuf wire ----------------------------------------------------------
function readProto(b) {
  const out = [];
  let o = 0;
  const varint = () => {
    let x = 0n; let s = 0n;
    for (;;) {
      if (o >= b.length || s > 63n) return null;
      const c = b[o++]; x |= BigInt(c & 127) << s; s += 7n;
      if (c < 128) return x;
    }
  };
  while (o < b.length) {
    const tag = varint();
    if (tag === null || tag < 8n) return null;
    const f = Number(tag >> 3n); const w = Number(tag & 7n);
    if (w === 0) { const v = varint(); if (v === null) return null; out.push({ f, w, v }); }
    else if (w === 1 || w === 5 || w === 2) {
      const l = w === 1 ? 8 : w === 5 ? 4 : varint();
      if (l === null || o + Number(l) > b.length) return null;
      out.push({ f, w, v: b.subarray(o, o + Number(l)) }); o += Number(l);
    } else return null;
  }
  return out;
}
function varintBytes(n) {
  const out = []; let x = BigInt(n);
  do { const c = Number(x & 127n); x >>= 7n; out.push(x ? c | 128 : c); } while (x);
  return Uint8Array.from(out);
}
const msg = (f, body) => cat(varintBytes(f * 8 + 2), varintBytes(body.length), body);

// 0x81 = zstd, 0x80 = stored. Written as a zstd frame of raw blocks, which is what 19 itself writes for small lists.
const unwrap = (b) => (b[0] === 0x81 ? unzstd(b.subarray(1)) : b[0] === 0x80 ? b.subarray(1) : null);
function wrap(p) {
  const head = new Uint8Array(9);
  head.set([0x28, 0xb5, 0x2f, 0xfd, 0xa0]);
  view(head).setUint32(5, p.length, true);
  const parts = [Uint8Array.of(0x81), head];
  let o = 0;
  do {
    const n = Math.min(p.length - o, 131072);
    const h = (n << 3) | (o + n === p.length ? 1 : 0);
    parts.push(Uint8Array.of(h & 255, (h >> 8) & 255, (h >> 16) & 255), p.subarray(o, o + n));
    o += n;
  } while (o < p.length);
  return cat(...parts);
}

// ---- markers ------------------------------------------------------------------
// 21:    2 { 2 { 1 { 1: zigzag(frame) }, 2: record } ... }
// 19/20: 2 { 1 { 1: frame,               2: record } ... }   (record bytes are the same)
function markersOf(p) {
  const top = readProto(p);
  if (!top || top.length !== 1 || top[0].f !== 2 || top[0].w !== 2) return null;
  const list = readProto(top[0].v);
  if (!list || !list.length) return null;
  const out = [];
  for (const e of list) {
    if (e.w !== 2 || (e.f !== 1 && e.f !== 2)) return null;
    const m = readProto(e.v);
    const rec = m && m.find((x) => x.f === 2 && x.w === 2);
    if (!rec) return null;
    const pos = m.find((x) => x.f === 1);
    let frame = 0n;
    if (e.f === 2) {
      if (!pos || pos.w !== 2) return null;
      const t = readProto(pos.v); if (!t) return null;
      const z = t.length ? t[0].v : 0n;
      if (typeof z !== 'bigint') return null;
      frame = (z >> 1n) ^ -(z & 1n);
    } else if (pos) { if (pos.w !== 0) return null; frame = pos.v; }
    out.push({ frame, record: rec.v, isNew: e.f === 2 });
  }
  return out;
}
export function readMarkers(blobData) {
  const v = view(blobData);
  if (blobData.length < 9 || v.getUint32(0) !== 10001) return null;
  const p = unwrap(blobData.subarray(8));
  return p && markersOf(p);
}
export function writeOldMarkers(markers) {
  const list = [...markers].sort((a, b) => (a.frame < b.frame ? 1 : a.frame > b.frame ? -1 : 0))
    .map((m) => msg(1, cat(Uint8Array.of(8), varintBytes(m.frame), msg(2, m.record))));
  const w = wrap(msg(2, cat(...list)));
  return cat(u32(10001), u32(w.length), w);
}

// ---- speed changes ----------------------------------------------------------
// 21 stores the points as protobuf behind a 0x80/0x81 marker; 19 stores a field list of field lists and
// silently plays the clip at 100% when it meets the 21 form.
export function readSpeed(b) {
  const fs = readFields(b);
  const kf = fs && field(fs, 'KeyframesBA');
  if (!kf) return null;
  const data = payload(kf);
  const old = readFields(data);
  if (old) return { fields: fs, form: 'old', points: null };
  const p = data.length ? unwrap(data) : null;
  const list = p && readProto(p);
  if (!list || !list.length || list.some((x) => x.f !== 1 || x.w !== 2)) return { fields: fs, form: 'unknown', points: null };
  const points = [];
  for (const e of list) {
    const pt = { x: 0, y: 0 };
    for (const k of readProto(e.v) || []) {
      if (k.w === 1 && k.f === 1) pt.x = view(k.v).getFloat64(0, true);
      else if (k.w === 1 && k.f === 2) pt.y = view(k.v).getFloat64(0, true);
      else if (k.w === 2 && k.f === 3 && k.v.length >= 32) pt.ease = [0, 8, 16, 24].map((i) => view(k.v).getFloat64(i, true));
      else return { fields: fs, form: 'unknown', points: null };
    }
    points.push(pt);
  }
  if (points[0].x !== 0) points.unshift({ x: 0, y: 0 });
  return { fields: fs, form: 'new', points };
}
const EASE_STEPS = 16;
/** Replace each eased corner by short straight pieces of the same curve. */
export function flattenEases(points) {
  const out = [];
  for (const p of points) {
    if (!p.ease) { out.push({ x: p.x, y: p.y }); continue; }
    const [ix, iy, ox, oy] = p.ease;
    for (let i = 0; i <= EASE_STEPS; i++) {
      const u = i / EASE_STEPS; const a = (1 - u) ** 3; const c = u ** 3;
      out.push({ x: p.x + a * ix + c * ox, y: p.y + a * iy + c * oy });
    }
  }
  return out.filter((p, i) => i === 0 || p.x > out[i - 1].x + 1e-9);
}
export function writeOldSpeed({ fields: fs, points }) {
  let pts = flattenEases(points);
  const ys = pts.map((p) => p.y);
  const lo = Math.min(...ys); const hi = Math.max(...ys);
  const freeze = hi - lo < 1e-9;
  if (freeze) pts = [{ x: 0, y: hi }, { x: 60000, y: hi }];
  const one = ({ x, y }) => writeFields([intField('interp', 0), doubleField('YOut', 0), doubleField('YIn', 0),
    doubleField('Y', y), doubleField('XOut', 0), doubleField('XIn', 0), doubleField('X', x)]);
  const keys = pts.map((p, i) => bytesField(String(i), one(p))).reverse();
  const get = (n) => field(fs, n);
  const out = [];
  if (freeze) out.push(doubleField('YMin', hi));
  out.push(doubleField('YMax', hi));
  out.push(freeze ? doubleField('XMax', 60000) : get('XMax') || doubleField('XMax', pts[pts.length - 1].x));
  for (const n of ['UniqueId', 'LastValidYOffset']) if (get(n)) out.push(get(n));
  out.push(bytesField('KeyframesBA', writeFields(keys)));
  if (get('DbType')) out.push(get('DbType'));
  return { bytes: writeFields(out), freeze };
}

// ---- project ----------------------------------------------------------------
const count = (s, re) => (s.match(re) || []).length;
const HEADER = /<!--DbAppVer="([^"]*)" DbPrjVer="(\d+)"-->/;

function open(bytes) {
  let zip;
  try { zip = unzipSync(bytes); } catch { throw new DrpError('not-zip', 'This does not look like a DaVinci Resolve project export (.drp).'); }
  const files = {};
  // Resolve writes bin names as UTF-8 without the zip UTF-8 flag, so fflate hands them back as Latin-1.
  for (const [name, data] of Object.entries(zip)) {
    let n = name;
    if (/[\x80-\xff]/.test(name) && !/[^\x00-\xff]/.test(name)) {
      try { n = new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(name, (c) => c.charCodeAt(0))); } catch { /* keep */ }
    }
    files[n] = data;
  }
  if (!files['project.xml']) throw new DrpError('no-project', 'There is no project.xml inside. Export the project from Resolve\'s Project Manager.');
  return files;
}

export function inspectDrp(bytes) {
  const files = open(bytes);
  const project = strFromU8(files['project.xml']);
  const h = HEADER.exec(project);
  const gate = /<ProjectVersion>(\d+)<\/ProjectVersion>/.exec(project);
  if (!h || !gate) throw new DrpError('no-version', 'Could not find the Resolve version in this project.');
  const version = parseInt(gate[1], 10);
  return { files, project, app: h[1], version, release: NAMES[version] || null };
}

/**
 * @param {Uint8Array} bytes  .drp contents
 * @param {19|20} target
 * @returns {{bytes: Uint8Array, report: object}}
 */
export function downgradeDrp(bytes, target) {
  const to = DRP_TARGETS[target];
  if (!to) throw new DrpError('bad-target', `Unknown target ${target}.`);
  const { files, app, version, release } = inspectDrp(bytes);
  if (!release) throw new DrpError('unknown-version', `Project format ${version} has not been tested.`);
  if (version <= to.project) throw new DrpError('not-newer', `This project was saved by Resolve ${release}; Resolve ${target} can already open it.`);

  const r = {
    source: { app, release, format: version }, target: { release: String(target), format: to.project },
    contents: { timelines: 0, videoClips: 0, audioClips: 0, transitions: 0, generatorsAndSubtitles: 0, fusionComps: 0, grades: 0 },
    converted: { markers: 0, markerLists: 0, speedConstant: 0, speedRamp: 0, speedEased: 0, speedFreeze: 0 },
    alreadyOld: { markers: 0, speed: 0 },
    removed: [], notConverted: [], check: [],
    copied: new Set(), // data blocks passed through without a 19/20 sample to compare against
  };
  const out = {};
  for (const [name, data] of Object.entries(files)) {
    if (!name.endsWith('.xml')) { out[name] = data; continue; }
    let s = strFromU8(data);
    const c = r.contents;
    if (name.startsWith('SeqContainer/')) c.timelines += count(s, /<Sm2SequenceContainer\b/g);
    c.videoClips += count(s, /<Sm2TiVideoClip\b/g);
    c.audioClips += count(s, /<Sm2TiAudioClip\b/g);
    c.transitions += count(s, /<Sm2TiTransition\b/g);
    c.generatorsAndSubtitles += count(s, /<Sm2TiGenerator\b/g);
    c.fusionComps += count(s, /<CompositionBA>[0-9a-fA-F]/g);
    c.grades += count(s, /<ListMgt::LmVersionTable\b/g);

    s = s.replace(HEADER, `<!--DbAppVer="${to.app}" DbPrjVer="${to.project}"-->`);
    if (name === 'project.xml') {
      s = s.replace(/<ProjectVersion>\d+<\/ProjectVersion>/, `<ProjectVersion>${to.project}</ProjectVersion>`);
      s = projectSettings(s, r, target);
    }
    s = s.replace(/<(\w*LockableBlob)\b[^>]*>[\s\S]*?<\/\1>/g, (el, tag) => (/^Sm2(Sequence|TiItem)/.test(tag)
      ? el.replace(/<FieldsBlob>([0-9a-fA-F]+)<\/FieldsBlob>/, (all, h) => markerBlob(all, h, r))
      : (/<FieldsBlob>[0-9a-fA-F]/.test(el) && r.copied.add(tag), el)));
    s = s.replace(/<MediaTimemapBA>([0-9a-fA-F]+)<\/MediaTimemapBA>/g, (all, h) => speedBlob(all, h, r));
    s = freezeIn(s);
    s = dropContainer(s, 'GeometryTrackVec', r);
    s = dropContainer(s, 'FusionCompHolderItems', r);
    out[name] = strToU8(s);
  }
  if (target === 19 && r.contents.audioClips) r.check.push('clip-eq-19');
  if (r.contents.fusionComps) r.check.push('fusion');
  r.copied = [...r.copied];
  return { bytes: zipSync(out, { level: 6 }), report: r };
}

// Bit 2 of ProjectFeatures is set in 20 and 21 exports and clear in 19 exports.
function projectSettings(s, r, target) {
  return s.replace(/<FieldsBlob>([0-9a-fA-F]{16,})<\/FieldsBlob>/g, (all, h) => {
    const fs = readFields(unhex(h));
    if (!fs || !field(fs, 'ProjectFeatures')) return all;
    const keep = fs.filter((f) => f.name !== 'AutoStingerLinkState' && f.name !== 'TimelineViewOptionsBA');
    for (const f of fs) if (!keep.includes(f)) r.removed.push(f.name);
    for (const f of keep) if (f.name === 'ProjectFeatures') {
      const raw = f.raw.slice(); if (target === 19 && raw[7] & 2) { raw[7] &= ~2; r.removed.push('ProjectFeatures:2'); }
      f.raw = raw;
    }
    return `<FieldsBlob>${hex(writeFields(keep))}</FieldsBlob>`;
  });
}

function markerBlob(all, h, r) {
  const fs = readFields(unhex(h));
  const bd = fs && field(fs, 'BlobData');
  if (!bd) return all;
  let list = null;
  try { list = readMarkers(payload(bd)); } catch { list = null; }
  if (!list) { r.notConverted.push('unrecognised-lockable-blob'); return all; }
  if (!list[0].isNew) { r.alreadyOld.markers += list.length; return all; }
  r.converted.markers += list.length; r.converted.markerLists += 1;
  return `<FieldsBlob>${hex(writeFields(fs.map((f) => (f === bd ? bytesField('BlobData', writeOldMarkers(list)) : f))))}</FieldsBlob>`;
}

const FREEZE = 'data-freeze';
function speedBlob(all, h, r) {
  if (h.startsWith('02')) return all; // normal speed
  let sp = null;
  try { sp = readSpeed(unhex(h)); } catch { sp = null; }
  if (!sp || sp.form === 'unknown') { r.notConverted.push('unrecognised-speed'); return all; }
  if (sp.form === 'old') { r.alreadyOld.speed += 1; return all; }
  const { bytes, freeze } = writeOldSpeed(sp);
  if (freeze) r.converted.speedFreeze += 1;
  else if (sp.points.some((p) => p.ease)) r.converted.speedEased += 1;
  else if (sp.points.length > 2) r.converted.speedRamp += 1;
  else r.converted.speedConstant += 1;
  return `<MediaTimemapBA${freeze ? ` ${FREEZE}` : ''}>${hex(bytes)}</MediaTimemapBA>`;
}
// A held frame in 19 has an empty <In>.
const freezeIn = (s) => s.replace(new RegExp(`<In>[^<]*</In>((?:(?!<In[ />])[\\s\\S])*?)<MediaTimemapBA ${FREEZE}>`, 'g'), '<In/>$1<MediaTimemapBA>')
  .replaceAll(`<MediaTimemapBA ${FREEZE}>`, '<MediaTimemapBA>');

function dropContainer(s, tag, r) {
  s = s.replace(new RegExp(`[ \\t]*<${tag}/>\\r?\\n?`, 'g'), '');
  return s.replace(new RegExp(`[ \\t]*<${tag}>[\\s\\S]*?</${tag}>\\r?\\n?`, 'g'), () => { r.removed.push(`${tag} (had content)`); return ''; });
}
