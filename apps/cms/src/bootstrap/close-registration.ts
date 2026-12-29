import type { Core } from '@strapi/strapi';

/**
 * Strapi lets anyone create a website account through its public API unless this setting is off.
 * The website has no accounts, so it is switched off on every start, also on a new database.
 * People who manage content are invited in the admin instead, which this does not affect.
 */
export async function closeRegistration(strapi: Core.Strapi) {
  const store = strapi.store({ type: 'plugin', name: 'users-permissions', key: 'advanced' });
  const settings = (await store.get({})) as Record<string, unknown> | null;
  if (settings?.allow_register === false) return;

  await store.set({ value: { ...settings, allow_register: false } });
}
