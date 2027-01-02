/** De 3D-polder: speelgoed, scrollen, toetsenbord, en alles zonder WebGL of beweging. */
import { expect, test, type Page } from '@playwright/test';
import { SITE } from '../site.config';

interface State { t: number; day: number; gust: number; towers: number; bikeY: number; held: boolean; hop: number; slimesHit: number; slain: number; chain: number; rescued: number; sailing: number; open: number; fields: number; drops: number; notes: number; slides: number; fixed: number; wrecked: number; waves: number; moat: number; turns: number; lit: number; slings: number; calls: number }
const state = (page: Page): Promise<State> => page.evaluate(() => (window as unknown as { __polder: { state(): State } }).__polder.state());
/** De tests tekenen de polder in software. Op een drukke computer is dat soms maar één beeld per paar tellen: wacht dus ruim. Gaat het snel, dan kost dit niets. */
const SLOW = { timeout: 60_000 };
test.describe.configure({ timeout: 180_000 });

const open = async (page: Page): Promise<void> => {
  await page.goto(`${SITE.base}nl/?gl=1`);
  await page.waitForFunction(() => '__polder' in window, null, SLOW);
};
const goTo = (page: Page, world: string): Promise<void> =>
  page.evaluate((w) => {
    const s = document.querySelector<HTMLElement>(`[data-world="${w}"]`);
    if (s) scrollTo(0, s.offsetTop + s.offsetHeight - innerHeight);
  }, world);

/** Klikt en leest meteen de stand: wind en friet zijn binnen een seconde uitgewerkt, later kijken is dus te laat. */
const press = (page: Page, toy: string): Promise<State> =>
  page.evaluate((q) => {
    document.querySelector<HTMLButtonElement>(q)?.click();
    return (window as unknown as { __polder: { state(): State } }).__polder.state();
  }, toy);

test('wind laat de zon opkomen', async ({ page }) => {
  await open(page);
  expect((await press(page, '.w-night .toy')).gust).toBeGreaterThan(0.2);
  for (let i = 0; i < 4; i++) await page.locator('.w-night .toy').click();
  await expect.poll(async () => (await state(page)).day, SLOW).toBeGreaterThan(0.1);
});

test('scrollen vliegt langs elke wereld', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await open(page);
  for (const [i, w] of ['rocketbike', 'snackbar-tycoon', 'polder-guard', 'breaklight', 'fathomglow', 'bellfall', 'tulip-tide', 'smashstead', 'shore-up', 'galeglass', 'delft-slide', 'slipmile', 'mist', 'studio'].entries()) {
    await goTo(page, w);
    await expect.poll(async () => Math.abs((await state(page)).t - i - 1), SLOW).toBeLessThan(0.1);
  }
  expect(errors).toEqual([]);
});

test('elk stuk speelgoed werkt, ook met het toetsenbord', async ({ page }) => {
  await open(page);
  await goTo(page, 'rocketbike');
  const fly = page.locator('.w-rocketbike .toy');
  await fly.focus();
  await page.keyboard.down('Space');
  await expect.poll(async () => (await state(page)).held, SLOW).toBe(true);
  await page.keyboard.up('Space');
  await expect.poll(async () => (await state(page)).held, SLOW).toBe(false);
  await goTo(page, 'snackbar-tycoon');
  await page.waitForTimeout(400);
  // Onthoud de stand op het moment van de klik zelf: het schudden duurt maar een halve seconde.
  await page.evaluate(() => {
    const w = window as unknown as { __polder: { state(): State }; __hop: number };
    document.querySelector('.w-snackbar-tycoon .toy')?.addEventListener('click', () => { w.__hop = w.__polder.state().hop; });
  });
  await page.locator('.w-snackbar-tycoon .toy').press('Enter');
  expect(await page.evaluate(() => (window as unknown as { __hop: number }).__hop)).toBeGreaterThan(0);
  await goTo(page, 'polder-guard');
  await expect.poll(async () => (await state(page)).towers, SLOW).toBe(1);
  await page.locator('.w-polder-guard .toy').click();
  await expect.poll(async () => (await state(page)).towers, SLOW).toBe(2);
  await goTo(page, 'breaklight');
  await expect.poll(async () => Math.abs((await state(page)).t - 4), SLOW).toBeLessThan(0.1);
  const before = (await state(page)).slain;
  expect((await press(page, '.w-breaklight .toy')).slain).toBeGreaterThanOrEqual(before + 5);
  await goTo(page, 'fathomglow');
  await expect.poll(async () => Math.abs((await state(page)).t - 5), SLOW).toBeLessThan(0.1);
  // Elke tik lokt er een paar; is de slinger vol, dan brengt de duikklok ze thuis.
  expect((await press(page, '.w-fathomglow .toy')).chain).toBeGreaterThanOrEqual(8);
  for (let i = 0; i < 4 && !(await state(page)).rescued; i++) await press(page, '.w-fathomglow .toy');
  expect((await state(page)).rescued).toBeGreaterThan(0);
  await goTo(page, 'bellfall');
  await expect.poll(async () => Math.abs((await state(page)).t - 6), SLOW).toBeLessThan(0.1);
  // Elke tik laat een knikker vallen; onderweg slaat hij klokken aan.
  const drops = (await state(page)).drops;
  expect((await press(page, '.w-bellfall .toy')).drops).toBe(drops + 1);
  const notes = (await state(page)).notes;
  await expect.poll(async () => (await state(page)).notes, SLOW).toBeGreaterThan(notes);
  // Geluid staat uit tot je het aanzet.
  const sound = page.locator('.sound');
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
  await sound.click();
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
});

/** Zonder vlucht erheen: de reis staat vast bij plek `n` en het spel loopt zelf de tijd door. Dat is ook op een trage computer snel klaar. */
const stay = (page: Page, n: number) => (secs: number): Promise<void> =>
  page.evaluate(([i, s]) => (window as unknown as { __polder: { go(n: number, secs: number): void } }).__polder.go(i, s), [n, secs] as const);

test('de geluidsknop is bovenaan te tikken en echt te horen', async ({ page }) => {
  await page.addInitScript(() => {
    const connect = AudioNode.prototype.connect as (this: AudioNode, d: AudioNode) => AudioNode;
    AudioNode.prototype.connect = function (this: AudioNode, d: AudioNode) {
      if (d instanceof AudioDestinationNode) {
        const a = new AnalyserNode(this.context, { fftSize: 32768 });
        connect.call(this, a);
        Object.assign(window, { __ear: a });
      }
      return connect.call(this, d);
    } as typeof AudioNode.prototype.connect;
  });
  await open(page);
  await page.evaluate(() => scrollTo(0, 0));
  // Een echte tik: die mislukt als er iets over de knop ligt.
  await page.locator('.sound').click();
  // De wind blijft rond 0,08 en was eerder 0,005, niet te horen. De twee tonen zijn te kort voor een trage computer, dus daar meten we niet op.
  const peak = (): Promise<number> => page.evaluate(() => {
    const a = (window as unknown as { __ear: AnalyserNode }).__ear;
    const d = new Float32Array(a.fftSize);
    a.getFloatTimeDomainData(d);
    return d.reduce((m, x) => Math.max(m, Math.abs(x)), 0);
  });
  await page.waitForTimeout(2500);
  await expect.poll(peak, { ...SLOW, intervals: [100] }).toBeGreaterThan(0.04);
});

test('bootjes varen en het veld bloeit', async ({ page }) => {
  await open(page);
  const run = stay(page, 7);
  await run(0);
  const before = await state(page);
  // Elke tik stuurt een bootje weg; waar het langs vaart, gaan de tulpen open.
  expect((await press(page, '.w-tulip-tide .toy')).sailing).toBeGreaterThan(before.sailing);
  await run(1.5);
  expect((await state(page)).open).toBeGreaterThan(before.open + 5);
});

test('sloopkogel, golf en vuurtoren doen wat je vraagt', async ({ page }) => {
  await open(page);
  // De kogel haalt de grijze toren neer.
  const yard = stay(page, 8);
  await yard(0);
  const wrecked = (await state(page)).wrecked;
  await press(page, '.w-smashstead .toy');
  await yard(1);
  expect((await state(page)).wrecked).toBeGreaterThan(wrecked);
  // Een golf slaat op de dam, en de gracht erachter loopt vol.
  const beach = stay(page, 9);
  await beach(0);
  const calm = await state(page);
  expect((await press(page, '.w-shore-up .toy')).waves).toBe(calm.waves + 1);
  await beach(1.5);
  expect((await state(page)).moat).toBeGreaterThan(calm.moat);
  // Het licht draait naar een schip dat de weg kwijt is.
  const light = stay(page, 10);
  await light(0);
  const dark = await state(page);
  expect((await press(page, '.w-galeglass .toy')).turns).toBe(dark.turns + 1);
  await light(1);
  expect((await state(page)).lit).toBeGreaterThan(0);
});

test('stukken gaan door hun deur en het pand knapt op', async ({ page }) => {
  await open(page);
  const house = stay(page, 11);
  await house(0);
  const before = await state(page);
  await press(page, '.w-delft-slide .toy');
  await house(2);
  const after = await state(page);
  expect(after.slides).toBeGreaterThan(before.slides);
  expect(after.fixed).toBeGreaterThan(before.fixed);
});

test('jouw auto zwenkt uit en haalt in', async ({ page }) => {
  await open(page);
  const city = stay(page, 12);
  await city(0);
  const before = await state(page);
  await press(page, '.w-slipmile .toy');
  await city(2.5);
  expect((await state(page)).slings).toBeGreaterThan(before.slings);
});

test('de dijk blijft staan als de molens schieten', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => m.text().includes('INVALID_OPERATION') && errors.push(m.text()));
  await open(page);
  await goTo(page, 'polder-guard');
  await expect.poll(async () => (await state(page)).slimesHit, SLOW).toBeGreaterThan(0);
  for (let i = 0; i < 6; i++) await page.locator('.w-polder-guard .toy').click();
  await expect.poll(async () => (await state(page)).towers, SLOW).toBe(5);
  await page.waitForTimeout(1500);
  expect(errors).toEqual([]);
});

test('paneel en speelknop passen in beeld', async ({ page }) => {
  await open(page);
  for (const w of ['rocketbike', 'snackbar-tycoon', 'polder-guard', 'breaklight', 'fathomglow', 'bellfall', 'tulip-tide', 'smashstead', 'shore-up', 'galeglass', 'delft-slide', 'slipmile']) {
    await goTo(page, w);
    for (const s of [`.w-${w} .panel`, `.w-${w} .toy`]) {
      const b = await page.locator(s).boundingBox();
      const v = page.viewportSize();
      if (!b || !v) throw new Error(s);
      expect(b.y, s).toBeGreaterThanOrEqual(0);
      expect(b.y + b.height, s).toBeLessThanOrEqual(v.height);
      expect(b.x + b.width, s).toBeLessThanOrEqual(v.width);
    }
  }
});

test('minder beweging: geen vlucht, en video wacht op een tik', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const clips: string[] = [];
  page.on('request', (r) => r.url().endsWith('.mp4') && clips.push(r.url()));
  await open(page);
  await goTo(page, 'polder-guard');
  await expect.poll(async () => (await state(page)).t, SLOW).toBe(3);
  expect(clips).toEqual([]);
});

test.describe('zonder JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('alles leesbaar, met een beeld per wereld', async ({ page }) => {
    await page.goto(SITE.base);
    await expect(page.locator('.still img')).toHaveCount(15);
    for (const g of ['rocketbike', 'snackbar-tycoon', 'polder-guard', 'breaklight', 'fathomglow', 'bellfall', 'tulip-tide', 'smashstead', 'shore-up', 'galeglass', 'delft-slide', 'slipmile']) await expect(page.locator(`.w-${g} a.btn`)).toBeVisible();
    await expect(page.locator('.toy').first()).toBeHidden();
  });
});
