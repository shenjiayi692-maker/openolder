// Tests for the read-only project viewer (src/lib/prproj-view.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gzipSync, strToU8 } from 'fflate';
import { summarize, mediaCsv } from '../src/lib/prproj-view.js';
import { DowngradeError } from '../src/lib/prproj.js';

const fx = (n) => new Uint8Array(fs.readFileSync(new URL(`./fixtures/${n}`, import.meta.url)));

for (const [file, version, release] of [['fixture_ppro27.prproj', 46, '27'], ['fixture_ppro26.prproj', 45, '2026'], ['fixture_ppro25.prproj', 43, '2025']]) {
  test(`summarises ${file}`, () => {
    const s = summarize(fx(file));
    assert.equal(s.version, version);
    assert.equal(s.release, release);
    assert.equal(s.partial, false);
    assert.equal(s.sequences.length, 16);
    assert.ok(s.sequences.some((q) => q.name === 'mask'));
    assert.ok(s.sequences.some((q) => q.size === '3840×2160'));
    assert.ok(s.bins.includes('Sequences') && s.bins.includes('Assets'));
    assert.ok(s.clipCount > 0);
    assert.equal(s.media.length, 10);
    assert.ok(s.generated.includes('Black Video') && !s.media.some((m) => m.name === 'Black Video'));
    assert.ok(s.media.every((m) => m.kind !== 'other'));
    assert.equal(s.clipCount, 29);
    const wav = s.media.find((m) => m.name === 'LPCM 7.1.wav');
    assert.ok(wav, 'lists a known media file');
    assert.equal(wav.kind, 'audio');
    assert.equal(wav.folder, '/Volumes/rushes_test/Camera_Sample_Files/_AUDIO');
    assert.equal(new Set(s.media.map((m) => m.path)).size, s.media.length, 'no duplicate paths');
  });
}

test('decodes XML entities in names and paths', () => {
  const xml = `<?xml version="1.0"?><PremiereData Version="3"><Project ObjectID="1" ClassID="x" Version="45"></Project>
<Sequence ObjectUID="a" ClassID="b" Version="1"><Name>Rock &amp; Roll</Name></Sequence>
<Media ObjectUID="m" ClassID="c" Version="1"><ActualMediaFilePath>C:\\Shoot\\A&amp;B.mov</ActualMediaFilePath><Title>A&amp;B.mov</Title></Media>
</PremiereData>`;
  const s = summarize(gzipSync(strToU8(xml)));
  assert.equal(s.version, 45);
  assert.equal(s.sequences[0].name, 'Rock & Roll');
  assert.equal(s.media[0].path, 'C:\\Shoot\\A&B.mov');
  assert.equal(s.media[0].folder, 'C:\\Shoot');
  assert.equal(s.media[0].kind, 'video');
});

test('rejects files that are not Premiere projects', () => {
  assert.throws(() => summarize(strToU8('<xml>hello</xml>')), (e) => e instanceof DowngradeError && e.code === 'not-premiere');
});

test('media CSV escapes quotes and commas', () => {
  const csv = mediaCsv([{ name: 'a,"b".wav', kind: 'audio', folder: '/x', path: '/x/a,"b".wav' }]);
  assert.equal(csv, 'File name,Type,Folder,Full path\r\n"a,""b"".wav","audio","/x","/x/a,""b"".wav"\r\n');
});
