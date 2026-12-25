/** Elke pagina, elke knop en elke link, in beide talen. */
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { SITE } from '../site.config';

const base = SITE.base;
const GAMES = ['rocketbike', 'snackbar-tycoon', 'polder-guard', 'breaklight', 'fathomglow', 'bellfall', 'tulip-tide', 'smashstead', 'shore-up', 'galeglass', 'delft-slide'];
const PAGES = ['', 'support/', 'press/', ...GAMES.map((g) => `games/${g}/`)];
const ALL = [...PAGES, ...PAGES.map((p) => `nl/${p}`)];

/** Verzamelt fouten uit de console en mislukte verzoeken, ook naar buiten. */
function watch(page: Page): string[] {
  const bad: string[] = [];
  page.on('console', (m) => m.type() === 'error' && bad.push(m.text()));
  page.on('pageerror', (e) => bad.push(e.message));
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (/^https?:$/.test(u.protocol) && u.hostname !== 'localhost') bad.push(`verzoek naar buiten: ${u.host}`);
  });
  page.on('response', (r) => r.status() >= 400 && bad.push(`${r.status()} ${r.url()}`));
  return bad;
}
const noSideScroll = async (page: Page): Promise<void> => {
  const [scroll, client] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
  expect(scroll).toBeLessThanOrEqual(client ?? 0);
};

for (const path of ALL)
  test(`pagina /${path}`, async ({ page }) => {
    const bad = watch(page);
    await page.goto(base + path);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('html')).toHaveAttribute('lang', path.startsWith('nl/') ? 'nl' : 'en');
    await noSideScroll(page);
    // Alles wat je kunt aantikken heeft een naam en is groot genoeg voor een vinger.
    const small = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('a,button,summary')]
        .filter((e) => e.offsetParent && !e.closest('p') && !e.classList.contains('skip'))
        .filter((e) => {
          const r = e.getBoundingClientRect();
          return r.height < 43 || r.width < 24 || !(e.getAttribute('aria-label') ?? e.textContent)?.trim();
        })
        .map((e) => e.outerHTML.slice(0, 90)),
    );
    expect(small).toEqual([]);
    // Elke vraag en elke videoknop.
    for (const q of await page.locator('summary').all()) {
      await q.click();
      await expect(q.locator('xpath=..')).toHaveAttribute('open', '');
    }
    for (const b of await page.locator('.clip-toggle').all()) {
      await b.scrollIntoViewIfNeeded();
      const was = await b.getAttribute('aria-label');
      await b.click();
      await expect(b).not.toHaveAttribute('aria-label', was ?? '');
    }
    await noSideScroll(page);
    expect(bad).toEqual([]);
  });

test('elke link werkt, met de taalknop heen en terug', async ({ page, request }) => {
  const seen = new Set<string>();
  for (const path of ALL) {
    await page.goto(base + path);
    for (const h of await page.locator('a[href]').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href))) if (h.startsWith('http')) seen.add(h.split('#')[0] ?? h);
  }
  for (const h of seen) expect((await request.get(h)).status(), h).toBe(200);
  await page.goto(`${base}games/rocketbike/`);
  await page.locator('.top a[hreflang="nl"]').click();
  await expect(page).toHaveURL(new RegExp(`${base}nl/games/rocketbike/$`));
  await page.locator('.top a[hreflang="en"]').click();
  await expect(page).toHaveURL(new RegExp(`${base}games/rocketbike/$`));
});

test('een spel in ontwikkeling belooft niets', async ({ page }) => {
  for (const g of ['smashstead', 'shore-up', 'galeglass', 'delft-slide'])
    for (const [l, status] of [['', 'In development'], ['nl/', 'In ontwikkeling']] as const) {
      await page.goto(`${base}${l}games/${g}/`);
      await expect(page.locator('.actions .soon')).toHaveText(status);
      await expect(page.locator('#main')).not.toContainText(/App Store|€|\$|20\d\d/);
      await expect(page.locator('#main a[href*="apple.com"], #main a[href*="privacy"]')).toHaveCount(0);
    }
  await page.goto(`${base}support/`);
  await expect(page.locator('#smashstead, #shore-up, #galeglass, #delft-slide')).toHaveCount(0);
});

test('de twee adressen uit de App Store', async ({ page, request }) => {
  await page.goto(base);
  await page.locator(`.top a[href="${base}support/"]`).click();
  await expect(page.locator('a[href^="mailto:"]').first()).toBeVisible();
  const r = await request.get(`${base}privacy/`);
  expect((await r.body()).equals(readFileSync('privacy/index.html'))).toBe(true);
});

test('video speelt in beeld en laadt niet eerder', async ({ page }) => {
  const clips: string[] = [];
  page.on('request', (r) => r.url().endsWith('.mp4') && clips.push(r.url()));
  await page.goto(`${base}games/rocketbike/`);
  await page.locator('[data-clip]').first().scrollIntoViewIfNeeded();
  await expect.poll(() => page.locator('[data-clip] video').first().evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(0.2);
  expect(clips.some((c) => c.includes('balloon'))).toBe(false);
});

test('demo laadt pas na een tik en gaat dicht', async ({ page }) => {
  const bad = watch(page);
  const demo: string[] = [];
  page.on('request', (r) => r.url().includes('/demo/') && demo.push(r.url()));
  await page.goto(`${base}nl/games/rocketbike/`);
  expect(demo).toEqual([]);
  await page.locator('[data-demo]').click();
  const game = page.frameLocator('.demo iframe');
  await expect(game.locator('body')).toHaveAttribute('data-ready', '1', { timeout: 40_000 });
  await game.locator('.demo-card button').click();
  await expect(game.locator('#clock')).toHaveText(/^\d+$/);
  await page.locator('.demo-close').click();
  await expect(page.locator('.demo')).toHaveCount(0);
  await expect(page.locator('[data-demo]')).toBeFocused();
  expect(bad).toEqual([]);
});

test('404: Pol in de sloot, ook in het Nederlands', async ({ page }) => {
  expect((await page.goto(`${base}nl/bestaat-niet/`))?.status()).toBe(404);
  await expect(page.getByText('Pol', { exact: false }).locator('visible=true').first()).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'nl');
  await noSideScroll(page);
});
