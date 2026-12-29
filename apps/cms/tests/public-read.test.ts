import assert from 'node:assert/strict';
import { test } from 'node:test';

import { grantPublicRead } from '../src/bootstrap/grant-public-read.ts';

/** Runs the real function against a stand-in database and returns the permissions it creates. */
async function grantedActions(existing: string[] = []) {
  const created: string[] = [];
  const strapi = {
    db: {
      query: () => ({
        findOne: async () => ({ id: 1, permissions: existing.map((action) => ({ action })) }),
        create: async ({ data }: { data: { action: string } }) => created.push(data.action),
      }),
    },
  };
  await grantPublicRead(strapi as unknown as Parameters<typeof grantPublicRead>[0]);
  return created;
}

test('contact requests are never public, and visitors can only read', async () => {
  const actions = await grantedActions();
  assert.ok(actions.includes('api::album.album.find'));
  assert.deepEqual(actions.filter((action) => action.includes('lead')), []);
  assert.deepEqual(actions.filter((action) => !action.endsWith('.find')), []);
});

test('permissions that exist are not created twice', async () => {
  assert.deepEqual(await grantedActions(await grantedActions()), []);
});
