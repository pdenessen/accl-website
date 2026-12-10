// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  // POC URL. Change to https://www.andre-citroen-club.lu at go-live.
  site: 'https://accl.librenxt.eu',
  trailingSlash: 'always',
  i18n: {
    defaultLocale: 'fr',
    locales: ['fr', 'lb', 'en', 'de', 'nl'],
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: false },
  },
  integrations: [
    sitemap({
      i18n: {
        defaultLocale: 'fr',
        locales: { fr: 'fr-LU', lb: 'lb-LU', en: 'en', de: 'de-LU', nl: 'nl' },
      },
    }),
  ],
});
