import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { onRequestPost } from '../functions/api/feedback.js';

function d1() {
  const db = new DatabaseSync(':memory:');
  const stmt = (sql, args = []) => ({ bind: (...a) => stmt(sql, a), run: async () => db.prepare(sql).run(...args), first: async () => db.prepare(sql).get(...args) });
  return { db, prepare: (s) => stmt(s) };
}
const good = { page: '/davinci-resolve-downgrade/', kind: 'crash', message: '打开就闪退 <b>x</b>', email: '', context: 'target: Resolve 19' };
const post = (DB, body, origin = 'https://openolder.com') => onRequestPost({ env: { DB }, request: new Request('https://openolder.com/api/feedback', { method: 'POST', headers: { origin }, body: typeof body === 'string' ? body : JSON.stringify(body) }) });

test('a message is stored as typed', async () => {
  const DB = d1();
  assert.equal((await post(DB, good)).status, 201);
  const [r] = DB.db.prepare('SELECT * FROM feedback').all();
  assert.equal(r.message, good.message); assert.equal(r.kind, 'crash'); assert.equal(r.status, 'new'); assert.equal(r.page, 'davinci-resolve-downgrade');
});
test('bad requests are refused and nothing is stored', async () => {
  const DB = d1(); await post(DB, good);
  for (const [b, want, o] of [[{ ...good, kind: 'x' }, 400], [{ ...good, message: '  ' }, 400], [{ ...good, email: 'nope' }, 400], [{ ...good, page: '/made-up/' }, 400], ['{', 400], ['null', 400], [{ ...good, message: 'a'.repeat(30000) }, 413], [good, 403, 'https://evil.example'], [{ ...good, website: 'spam' }, 204]]) assert.equal((await post(DB, b, o)).status, want);
  assert.equal(DB.db.prepare('SELECT COUNT(*) n FROM feedback').get().n, 1);
});
test('"it worked" needs no text, and a flood is stopped', async () => {
  const DB = d1();
  assert.equal((await post(DB, { ...good, kind: 'works', message: '' })).status, 201);
  for (let i = 1; i < 200; i++) await post(DB, good);
  assert.equal((await post(DB, good)).status, 429);
});
