import assert from 'node:assert/strict';
import { test } from 'node:test';

import { closeRegistration } from '../src/bootstrap/close-registration.ts';

/** Runs the real function against a stand-in settings store and returns what it saves. */
async function savedSettings(current: Record<string, unknown>) {
  const saved: unknown[] = [];
  const strapi = {
    store: () => ({
      get: async () => current,
      set: async ({ value }: { value: unknown }) => saved.push(value),
    }),
  };
  await closeRegistration(strapi as unknown as Parameters<typeof closeRegistration>[0]);
  return saved;
}

test('strangers cannot sign up, and the other settings stay as they are', async () => {
  assert.deepEqual(await savedSettings({ allow_register: true, unique_email: true }), [
    { allow_register: false, unique_email: true },
  ]);
});

test('nothing is written when sign-up is already off', async () => {
  assert.deepEqual(await savedSettings({ allow_register: false }), []);
});
