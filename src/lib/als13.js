// Ableton Live 13 -> Live 12 set conversion (OpenOlder's own code, written from scratch; it does not use live_set).
//
// STATUS 2026-12-16: PREPARED, NOT VERIFIED. No real Live 13 set has been available yet. Before this page goes live:
//   1. Get a set saved by Live 13 (beta or release) and a set saved by the newest Live 12.
//   2. Read the real <Ableton ...> header of both and fix LIVE12_HEADER below to the Live 12 values.
//   3. Diff a Live 13 set against the same set saved in Live 12 and add every renamed or new element to
//      LIVE13_ONLY_DEVICES / the rules in downgrade13to12().
//   4. Open the converted copy in real Live 12 (Jiayi does this) before the page claims anything works.
//
// What it does now: reads the gzipped XML, checks that Live 13 saved it, rewrites only the version stamp in the root
// <Ableton> element, and reports tracks, plug-ins and any known Live 13-only devices. Everything else is copied as is.

import { gunzipSync, gzipSync, strFromU8, strToU8 } from 'fflate';

export class Als13Error extends Error {
  constructor(code, message) { super(message); this.code = code; }
}

// UNVERIFIED placeholder: replace with the header of a real set saved by the newest Live 12 (see STATUS above).
export const LIVE12_HEADER = { MinorVersion: '12.0_12402', Creator: 'Ableton Live 12.4' };
export const LIVE12_HEADER_VERIFIED = false;

// Devices that only exist in Live 13. Empty until a real Live 13 set has been compared with Live 12.
export const LIVE13_ONLY_DEVICES = {};

function decode(bytes) {
  const gz = bytes.length >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b;
  let raw = bytes;
  if (gz) {
    try { raw = gunzipSync(bytes); } catch (_) { throw new Als13Error('gzip', 'This file is damaged and could not be decompressed.'); }
  }
  return strFromU8(raw);
}

const ROOT_RE = /<Ableton\b[^>]*>/;
const attrRe = (k) => new RegExp(`\\s${k}="([^"]*)"`);

function root(xml) {
  const m = ROOT_RE.exec(xml);
  if (!m) throw new Als13Error('not-als', 'This does not look like an Ableton Live set (.als).');
  const tag = m[0];
  const get = (k) => (attrRe(k).exec(tag) || [])[1];
  const minor = get('MinorVersion') || '';
  const major = parseInt(minor.split('.')[0], 10);
  return { tag, index: m.index, minor, creator: get('Creator') || '', major: Number.isFinite(major) ? major : null };
}

function setAttr(tag, k, v) {
  return attrRe(k).test(tag)
    ? tag.replace(new RegExp(`(\\s${k}=")[^"]*(")`), `$1${v}$2`)
    : tag.replace(/<Ableton\b/, `<Ableton ${k}="${v}"`);
}

const countTag = (xml, name) => (xml.match(new RegExp(`<${name}[\\s>/]`, 'g')) || []).length;

export function inspect13(bytes) {
  const xml = decode(bytes);
  const { minor, creator, major } = root(xml);
  const tracks = { midi: countTag(xml, 'MidiTrack'), audio: countTag(xml, 'AudioTrack'), returns: countTag(xml, 'ReturnTrack'), groups: countTag(xml, 'GroupTrack') };
  const plugins = new Set();
  for (const m of xml.matchAll(/<PlugName Value="([^"]+)"/g)) plugins.add(m[1]);
  for (const m of xml.matchAll(/<(?:Vst3PluginInfo|AuPluginInfo)\b[^>]*>[\s\S]*?<Name Value="([^"]+)"/g)) plugins.add(m[1]);
  const live13Only = Object.entries(LIVE13_ONLY_DEVICES).map(([tag, label]) => ({ label, count: countTag(xml, tag) })).filter((d) => d.count);
  return { creator, minor, major, tracks, plugins: [...plugins].sort(), live13Only, canDowngrade: major === 13, verified: LIVE12_HEADER_VERIFIED };
}

/** Convert a Live 13 set to Live 12. Returns { bytes: gzipped .als, report }. */
export function downgrade13to12(bytes) {
  const xml = decode(bytes);
  const r = root(xml);
  if (r.major !== 13) {
    throw new Als13Error('not-13', r.major && r.major < 13
      ? `This set is already from Live ${r.major}. Only Live 13 sets need converting.`
      : 'Only Live 13 sets can be converted to Live 12.');
  }
  const report = inspect13(bytes);
  let tag = r.tag;
  for (const [k, v] of Object.entries(LIVE12_HEADER)) tag = setAttr(tag, k, v);
  const out = xml.slice(0, r.index) + tag + xml.slice(r.index + r.tag.length);
  if (root(out).major !== 12) throw new Als13Error('verify', 'Conversion check failed.');
  return { bytes: gzipSync(strToU8(out), { level: 6 }), report };
}
