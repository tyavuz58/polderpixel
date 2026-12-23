import { existsSync } from 'node:fs';
import { defineConfig } from '@playwright/test';

const port = Number(process.env['PORT'] ?? 4322);
const chrome = '/opt/pw-browsers/chromium';
const phone = { isMobile: true, hasTouch: true, deviceScaleFactor: 1 };

/** Test de echte build: draai eerst `npm run build`. */
export default defineConfig({
  testDir: 'tests',
  timeout: 60_000,
  fullyParallel: true,
  workers: process.env['CI'] ? 2 : 3,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${port}`,
    launchOptions: {
      ...(existsSync(chrome) ? { executablePath: chrome } : {}),
      args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
    },
  },
  projects: [
    { name: 'iphone-staand', use: { viewport: { width: 393, height: 760 }, ...phone } },
    { name: 'iphone-liggend', use: { viewport: { width: 852, height: 393 }, ...phone } },
    { name: 'ipad', use: { viewport: { width: 820, height: 1180 }, ...phone } },
    { name: 'computer', use: { viewport: { width: 1366, height: 768 } } },
  ],
  webServer: { command: `npx astro preview --port ${port}`, url: `http://localhost:${port}/polderpixel/`, reuseExistingServer: !process.env['CI'] },
});
