import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sign, verify } from '../src/signature.ts';

const secret = 'whsec_MfKQ9r8GKYqrTwjUPD8ILPZIo2LaLaSw';
const body = '{"type":"order.updated","timestamp":"2027-01-26T09:00:00Z","data":{"ids":["ord_1"]}}';
const now = 1_800_000_000;
const headers = { id: 'msg_1', timestamp: String(now), signature: sign(secret, 'msg_1', now, body) };

test('accepts a valid signature', () => assert.equal(verify(secret, headers, body, 300, now), true));
test('rejects a tampered body', () => assert.equal(verify(secret, headers, body + ' ', 300, now), false));
test('rejects an old timestamp', () => assert.equal(verify(secret, headers, body, 300, now + 301), false));
test('accepts any of several signatures (rotation)', () =>
  assert.equal(verify(secret, { ...headers, signature: `v1,old ${headers.signature}` }, body, 300, now), true));
