import { copyFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import type { AstroIntegration } from 'astro';
import { SITE } from './site.config';

/** Het privacybeleid is een kopie uit de spellen en gaat byte voor byte mee. */
const privacy = (): AstroIntegration => ({
  name: 'privacy-ongewijzigd',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      const to = new URL('privacy/', dir);
      await mkdir(to, { recursive: true });
      await copyFile(
        fileURLToPath(new URL('./privacy/index.html', import.meta.url)),
        fileURLToPath(new URL('index.html', to)),
      );
    },
  },
});

export default defineConfig({
  site: SITE.origin,
  base: SITE.base,
  trailingSlash: 'always',
  build: { inlineStylesheets: 'always', assets: 'assets' },
  devToolbar: { enabled: false },
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'en', locales: { en: 'en', nl: 'nl' } },
      customPages: [new URL(`${SITE.base}privacy/`, SITE.origin).href],
      filter: (page) => !page.includes('/404'),
    }),
    privacy(),
  ],
  vite: { build: { chunkSizeWarningLimit: 700 } },
});
