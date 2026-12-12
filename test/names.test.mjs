import test from 'node:test';
import assert from 'node:assert/strict';
import { uniqueNames } from '../src/lib/names.js';

test('uniqueNames leaves distinct names alone', () => {
  assert.deepEqual(uniqueNames(['a.prproj', 'b.prproj']), ['a.prproj', 'b.prproj']);
});

test('uniqueNames numbers repeated names instead of dropping them', () => {
  assert.deepEqual(uniqueNames(['edit.prproj', 'edit.prproj', 'edit.prproj']), ['edit.prproj', 'edit_2.prproj', 'edit_3.prproj']);
});

test('uniqueNames does not collide with a name that already ends in _2', () => {
  const out = uniqueNames(['edit.prproj', 'edit_2.prproj', 'edit.prproj']);
  assert.deepEqual(out, ['edit.prproj', 'edit_2.prproj', 'edit_3.prproj']);
  assert.equal(new Set(out).size, out.length);
});

test('uniqueNames treats names that differ only by case as the same file', () => {
  const out = uniqueNames(['Edit.prproj', 'edit.prproj']);
  assert.deepEqual(out, ['Edit.prproj', 'edit_2.prproj']);
});

test('uniqueNames handles names without an extension', () => {
  assert.deepEqual(uniqueNames(['x', 'x']), ['x', 'x_2']);
});
