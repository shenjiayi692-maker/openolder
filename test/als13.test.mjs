// Live 13 -> 12 (prepared, not yet verified with a real Live 13 set). Synthetic sets only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { gunzipSync, gzipSync, strFromU8, strToU8 } from 'fflate';
import { inspect13, downgrade13to12, LIVE12_HEADER } from '../src/lib/als13.js';

const set = (minor, creator) => `<?xml version="1.0" encoding="UTF-8"?>
<Ableton MajorVersion="5" MinorVersion="${minor}" SchemaChangeCount="1" Creator="${creator}" Revision="x">
\t<LiveSet>
\t\t<Tracks>
\t\t\t<MidiTrack Id="1"><DeviceChain><Devices><PluginDevice Id="7"><PluginDesc><Vst3PluginInfo Id="0"><Name Value="Serum" /></Vst3PluginInfo></PluginDesc></PluginDevice></Devices></DeviceChain></MidiTrack>
\t\t\t<AudioTrack Id="2" />
\t\t</Tracks>
\t</LiveSet>
</Ableton>
`;
const gz = (x) => gzipSync(strToU8(x));

test('inspect reads a Live 13 set', () => {
  const r = inspect13(gz(set('13.0_13010', 'Ableton Live 13.0b1')));
  assert.equal(r.major, 13);
  assert.equal(r.canDowngrade, true);
  assert.deepEqual(r.tracks, { midi: 1, audio: 1, returns: 0, groups: 0 });
  assert.deepEqual(r.plugins, ['Serum']);
});

test('converts the version stamp only and keeps the rest byte for byte', () => {
  const src = set('13.0_13010', 'Ableton Live 13.0b1');
  const out = strFromU8(gunzipSync(downgrade13to12(gz(src)).bytes));
  assert.match(out, new RegExp(`MinorVersion="${LIVE12_HEADER.MinorVersion}"`));
  assert.match(out, new RegExp(`Creator="${LIVE12_HEADER.Creator}"`));
  assert.equal(out.slice(out.indexOf('<LiveSet>')), src.slice(src.indexOf('<LiveSet>')));
});

test('refuses Live 12 and older sets, and non-Live files', () => {
  assert.throws(() => downgrade13to12(gz(set('12.0_12402', 'Ableton Live 12.4.6'))), /already from Live 12/);
  assert.throws(() => inspect13(gz('<foo/>')), /does not look like an Ableton Live set/);
});
