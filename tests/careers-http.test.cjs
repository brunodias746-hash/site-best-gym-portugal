const { test } = require('node:test');
const assert = require('node:assert/strict');
const handler = require('../api/leads.js');
const { careers, cv } = require('./helpers/cv-fixtures.cjs');
const { MAX_CV_BYTES } = require('../lib/cv-validation.cjs');
let sequence = 0;
async function request(body, headers = {}, ip) {
  const result = { headers: {} };
  const req = { method: 'POST', headers: { host: 'bestgym.web.app', origin: 'https://bestgym.web.app', 'content-type': 'application/json', 'x-forwarded-for': ip || 'test-' + ++sequence, ...headers }, body };
  const res = { setHeader: (k, v) => { result.headers[k] = v; }, status: n => { result.status = n; return res; }, json: value => { result.body = value; return res; } };
  await handler(req, res, { env: {} }); return result;
}
test('careers HTTP contract rejects bad origin/content and preserves the old request-size limit', async () => {
  assert.equal((await request(careers(), { origin: 'https://outside.example' })).status, 403);
  assert.equal((await request(careers(), { 'content-type': 'text/plain' })).status, 415);
  assert.equal((await request('{')).status, 400);
  assert.equal((await request(careers(), { 'content-length': String(8 * 1024 * 1024 + 1) })).status, 413);
  assert.equal((await request({ type: 'contact', padding: 'x'.repeat(16001) })).status, 413);
  const big = careers(); big.data.message = 'x'.repeat(20000);
  assert.equal((await request(big)).body.code, 'invalid_field');
  const unavailable = await request(careers());
  assert.equal(unavailable.status, 503); assert.equal(unavailable.body.code, 'transport_pending');
  assert.equal(unavailable.headers['Cache-Control'], 'no-store');
});
test('careers rate limit is separate from the existing forms and never claims success', async () => {
  for (let i = 0; i < 3; i++) assert.equal((await request(careers(), {}, 'limited-careers')).status, 503);
  const limited = await request(careers(), {}, 'limited-careers');
  assert.equal(limited.status, 429); assert.equal(limited.headers['Retry-After'], '900');
  assert.notEqual((await request({ type: 'contact' }, {}, 'limited-careers')).status, 429);
});

test('a full 5 MiB CV fits the real encoded JSON HTTP contract, without bypassing validation', async () => {
  const bytes = Buffer.alloc(MAX_CV_BYTES, 32);
  Buffer.from('%PDF-1.4\n').copy(bytes); Buffer.from('%%EOF\n').copy(bytes, bytes.length - 6);
  const payload = careers(); payload.data.cv = cv('pdf', bytes);
  const json = JSON.stringify(payload), size = Buffer.byteLength(json);
  assert.ok(size > MAX_CV_BYTES && size < 8 * 1024 * 1024);
  const response = await request(json, { 'content-length': String(size) });
  assert.equal(response.status, 503);
  assert.equal(response.body.code, 'transport_pending', 'full-size request reached transport after successful parsing and validation');
  payload.data.cv = cv('pdf', Buffer.concat([bytes, Buffer.from(' ')]));
  const rejected = await request(JSON.stringify(payload));
  assert.equal(rejected.status, 400); assert.equal(rejected.body.code, 'file_too_large');
});
