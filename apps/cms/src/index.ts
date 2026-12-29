import { defineApp } from '@strapi/strapi';

import { closeRegistration } from './bootstrap/close-registration';
import { grantPublicRead } from './bootstrap/grant-public-read';
import { notifyOwnerOnLead } from './bootstrap/notify-owner';
import { notifyWebOnChange } from './bootstrap/notify-web';
import { seedSampleData } from './bootstrap/seed-sample-data';
import { seedSiteSetting } from './bootstrap/seed-site-setting';

export default defineApp({
  async bootstrap({ strapi }) {
    await closeRegistration(strapi);
    await grantPublicRead(strapi);
    await seedSiteSetting(strapi);
    await seedSampleData(strapi);
    notifyWebOnChange(strapi);
    notifyOwnerOnLead(strapi);
  },
});
