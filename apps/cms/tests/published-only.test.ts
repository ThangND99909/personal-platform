import assert from 'node:assert/strict';
import { test } from 'node:test';

import publishedOnly from '../src/middlewares/published-only.ts';

async function run(path: string, query: Record<string, unknown>) {
  const ctx = { path, query };
  let calledNext = false;
  // Only the parts of a Koa context that the middleware uses.
  await (publishedOnly as Function)()(ctx, async () => {
    calledNext = true;
  });
  assert.ok(calledNext, 'the request must go on');
  return ctx.query;
}

test('visitors cannot ask the public API for drafts', async () => {
  assert.deepEqual(await run('/api/albums', { status: 'draft', sort: 'name' }), { sort: 'name' });
});

test('the admin can still open drafts', async () => {
  const query = { status: 'draft' };
  assert.deepEqual(await run('/content-manager/collection-types/api::album.album', query), query);
});
