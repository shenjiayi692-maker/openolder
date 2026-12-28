import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { unzipSync, zipSync, strFromU8, strToU8 } from 'fflate';
import { inspectDrp, downgradeDrp, readMarkers, readFields, writeFields, readSpeed, writeOldSpeed, flattenEases, unhex, hex } from '../src/lib/drp.js';

const dir = new URL('./fixtures/drp/', import.meta.url);
const load = (n) => new Uint8Array(readFileSync(new URL(n, dir)));
const txt = (n) => readFileSync(new URL(n, dir), 'utf8').trim();
const xmls = (b) => Object.fromEntries(Object.entries(unzipSync(b)).map(([k, v]) => [k, strFromU8(v)]));
const val = (fs, n) => fs.find((f) => f.name === n);
const markerData = (b) => {
  const m = /<Sm2SequenceLockableBlob[\s\S]*?<FieldsBlob>([0-9a-f]+)</.exec(xmls(b)['project.xml']);
  return readMarkers(val(readFields(unhex(m[1])), 'BlobData').raw.subarray(4));
};
const dbl = (f) => new DataView(f.raw.buffer, f.raw.byteOffset).getFloat64(0);
// A 19-style speed map back to points, read independently of the writer's helpers.
const oldPoints = (bytes) => readFields(val(readFields(bytes), 'KeyframesBA').raw.subarray(4))
  .map((k) => { const f = readFields(k.raw.subarray(4)); return { i: Number(k.name), x: dbl(val(f, 'X')), y: dbl(val(f, 'Y')) }; })
  .sort((a, b) => a.i - b.i);

test('field lists round-trip byte for byte in every sample', () => {
  let n = 0;
  for (const f of ['media-clip-h264.drp', 'media-clip-r19.drp', 'compound-nav-r21.drp', 'fixture_markers-01.drp']) {
    for (const s of Object.values(xmls(load(f)))) for (const [, h] of s.matchAll(/<\w*(?:Blob|BA)>(00000001[0-9a-f]+)</g)) {
      const fs = readFields(unhex(h)); if (!fs) continue;
      assert.equal(hex(writeFields(fs)), h); n += 1;
    }
  }
  assert.ok(n > 50, `only ${n}`);
});

test('version, gate and headers are lowered in every member', () => {
  const src = load('media-clip-h264.drp');
  assert.equal(inspectDrp(src).release, '21');
  for (const [target, format] of [[20, '15'], [19, '14']]) {
    const { bytes, report } = downgradeDrp(src, target);
    const f = xmls(bytes);
    assert.deepEqual(Object.keys(f).sort(), Object.keys(xmls(src)).sort());
    assert.match(f['project.xml'], new RegExp(`<ProjectVersion>${format}</ProjectVersion>`));
    for (const s of Object.values(f)) assert.ok(!s.includes('DbPrjVer="17"'));
    assert.equal(report.contents.videoClips, 1);
    assert.deepEqual(report.notConverted, []);
  }
  assert.throws(() => downgradeDrp(load('media-clip-r19.drp'), 19), (e) => e.code === 'not-newer');
  assert.throws(() => downgradeDrp(new Uint8Array([1, 2, 3]), 19), (e) => e.code === 'not-zip');
});

test('for 19 nothing is left that the matching 19 export does not have', () => {
  const a = xmls(downgradeDrp(load('media-clip-h264.drp'), 19).bytes); const b = xmls(load('media-clip-r19.drp'));
  const tags = (o) => new Set(Object.values(o).join('').match(/<[\w:]+/g));
  assert.deepEqual([...tags(a)].filter((t) => !tags(b).has(t)), []);
  const feat = (o) => { for (const [, h] of o['project.xml'].matchAll(/<FieldsBlob>([0-9a-f]+)</g)) { const f = readFields(unhex(h)); if (f && val(f, 'ProjectFeatures')) return f; } return null; };
  assert.equal(val(feat(a), 'ProjectFeatures').raw[7], val(feat(b), 'ProjectFeatures').raw[7]);
  assert.equal(val(feat(xmls(downgradeDrp(load('media-clip-h264.drp'), 20).bytes)), 'ProjectFeatures').raw[7], 3);
  assert.equal(val(feat(a), 'TimelineViewOptionsBA'), undefined);
});

test('markers: same frames and same records, in the old layout', () => {
  for (const f of ['fixture_markers-01.drp', 'fixture_marker_colors-01.drp']) {
    const before = markerData(load(f)); assert.ok(before.length && before.every((m) => m.isNew));
    const { bytes, report } = downgradeDrp(load(f), 19);
    const after = markerData(bytes); assert.ok(after.every((m) => !m.isNew));
    const key = (l) => l.map((m) => `${m.frame}:${hex(m.record)}`).sort();
    assert.deepEqual(key(after), key(before));
    assert.equal(report.converted.markers, before.length);
  }
  assert.equal(markerData(load('fixture_marker_colors-01.drp')).length, 16);
});

test('speed changes: straight ramp keeps its points, eased ramp follows the frames Resolve rendered', () => {
  const ramp = readSpeed(unhex(txt('retimed-timemap-r21-hand-ramp.hex')));
  const pts = oldPoints(writeOldSpeed(ramp).bytes);
  assert.deepEqual(pts.map(({ x, y }) => ({ x, y })), ramp.points);
  const frames = JSON.parse(readFileSync(new URL('r21-eased-render-frames.json', dir), 'utf8'));
  for (const [f, got] of [['retimed-timemap-r21-eased.hex', frames.eased], ['retimed-timemap-r21-eased-3seg.hex', frames.eased3seg]]) {
    const e = readSpeed(unhex(txt(f))); assert.ok(e.points.some((p) => p.ease));
    const p = oldPoints(writeOldSpeed(e).bytes);
    const at = (x) => { let i = 1; while (i < p.length - 1 && p[i].x < x) i += 1; const a = p[i - 1]; const b = p[i]; return a.y + (b.y - a.y) * (x - a.x) / (b.x - a.x); };
    const off = got.map((g, n) => Math.abs(g - Math.floor(30 * at(n / 30) + 2e-3)));
    assert.ok(Math.max(...off) <= 1, `${f}: ${Math.max(...off)} frames off`);
    assert.ok(off.filter(Boolean).length <= got.length * 0.02, `${f}: ${off.filter(Boolean).length} of ${got.length}`);
  }
});

test('held frame gets the 19 freeze shape', () => {
  const ramp = readSpeed(unhex(txt('retimed-timemap-r21-hand-ramp.hex')));
  const { bytes, freeze } = writeOldSpeed({ fields: ramp.fields, points: [{ x: 0, y: 2 }, { x: 5, y: 2 }] });
  assert.ok(freeze);
  const f = readFields(bytes);
  assert.deepEqual([dbl(val(f, 'YMin')), dbl(val(f, 'YMax')), dbl(val(f, 'XMax'))], [2, 2, 60000]);
});

test('whole project with markers and three kinds of speed change', () => {
  const z = unzipSync(load('fixture_marker_colors-01.drp')); const m = unzipSync(load('media-clip-h264.drp'));
  const seq = Object.keys(m).find((n) => n.startsWith('SeqContainer/'));
  const s = strFromU8(m[seq]); const clip = /<Element>\s*<Sm2TiVideoClip[\s\S]*?<\/Sm2TiVideoClip>\s*<\/Element>/.exec(s)[0];
  const maps = ['hand-ramp', 'eased', 'eased-3seg'].map((n) => txt(`retimed-timemap-r21-${n}.hex`));
  z[seq] = strToU8(s.replace(clip, maps.map((h) => clip.replace(/<MediaTimemapBA>[0-9a-f]+</, `<MediaTimemapBA>${h}<`)).join('')));
  z['MediaPool/Master/001_素材/MpFolder.xml'] = strToU8('<!--DbAppVer="21.1.1.0010" DbPrjVer="17"--><Sm2MpFolder/>');
  const { bytes, report } = downgradeDrp(zipSync(z), 20);
  assert.equal(report.converted.markers, 16);
  assert.equal(report.converted.speedRamp, 1); assert.equal(report.converted.speedEased, 2);
  assert.deepEqual(report.notConverted, []);
  const out = unzipSync(bytes);
  assert.ok(out['MediaPool/Master/001_素材/MpFolder.xml']);
  for (const [, h] of strFromU8(out[seq]).matchAll(/<MediaTimemapBA>(00[0-9a-f]+)</g)) assert.equal(readSpeed(unhex(h)).form, 'old');
});
