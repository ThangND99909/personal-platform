import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';

import fromWebsite from '../src/api/lead/policies/from-website.ts';

const isAllowed = (secret?: string) =>
  fromWebsite({ request: { headers: secret === undefined ? {} : { 'x-lead-secret': secret } } });

const original = process.env.LEAD_SECRET;
beforeEach(() => {
  process.env.LEAD_SECRET = 'right-secret';
});
afterEach(() => {
  if (original === undefined) delete process.env.LEAD_SECRET;
  else process.env.LEAD_SECRET = original;
});

test('the website can save a contact request', () => {
  assert.equal(isAllowed('right-secret'), true);
});

test('nobody else can', () => {
  for (const secret of [undefined, '', 'wrong', 'wrong-secret']) {
    assert.equal(isAllowed(secret), false, `secret: ${secret}`);
  }
});

test('a missing setting closes the door instead of opening it', () => {
  delete process.env.LEAD_SECRET;
  assert.equal(isAllowed(undefined), false);
  assert.equal(isAllowed(''), false);
});
