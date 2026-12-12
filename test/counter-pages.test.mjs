// The usage counter (functions/api/e.js) only counts pages that exist. This test keeps its list of
// pages equal to the pages the site really has, so adding a page without adding it there fails here
// instead of silently losing that page's statistics.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'src');

test('counter page list matches the pages of the site', () => {
  const code = fs.readFileSync(path.join(root, 'functions/api/e.js'), 'utf8');
  const block = /const OPENOLDER_PAGES = \[([\s\S]*?)\];/.exec(code);
  assert.ok(block, 'OPENOLDER_PAGES not found in functions/api/e.js');
  const listed = [...block[1].matchAll(/'([^']*)'/g)].map((m) => m[1]).sort();

  const pages = JSON.parse(fs.readFileSync(path.join(src, 'pages.json'), 'utf8')).map((p) => p.slug);
  const translated = fs.readdirSync(path.join(src, 'i18n')).filter((f) => f.endsWith('.json')).flatMap((f) => {
    const l = JSON.parse(fs.readFileSync(path.join(src, 'i18n', f), 'utf8'));
    return Object.keys(l.pages).map((slug) => (slug ? `${l.path}/${slug}` : l.path));
  });
  const handWritten = fs.readdirSync(src, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(src, d.name, 'index.html'))).map((d) => d.name);
  const expected = [...new Set([...pages, ...translated, ...handWritten, '404'])].sort();

  assert.deepEqual(listed, expected);
  assert.equal(new Set(listed).size, listed.length, 'a page is listed twice');
});
