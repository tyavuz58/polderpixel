/**
 * Maakt logo's, favicon en deelbeelden (Open Graph): `node --experimental-strip-types scripts/brand.mjs`.
 * Nodig na een wijziging in het logo, een spelnaam, ondertitel of de eerste schermfoto.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import { chromium } from '@playwright/test';
import { MARK, pixelPath, pixelWord } from '../src/lib/pixels.ts';
import { GAMES } from '../src/data/games.ts';

const P = 'public/press/';
const at = (t, dx, dy) => pixelPath(pixelWord(t).cells.map(([x, y]) => [x + dx, y + dy]), 0.04);
const mark = (pol, eyes) =>
  MARK.map(([x, y]) => `<rect x="${x}" y="${y}" width="30" height="30" rx="4" fill="#FFC21A"/>`).join('') +
  `<rect x="-15" y="-15" width="30" height="30" rx="4" fill="${pol}"/><path fill="${eyes}" d="M-8-6h5v9h-5zM3-6h5v9H3z"/>`;
const word = (a, b) => `<path fill="${a}" d="${at('POLDER', 0, 0)}${at('STUDIO', 13, 7)}"/><path fill="${b}" d="${at('PIXEL', 31, 0)}"/>`;
const svg = (box, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${body}</svg>`;
const logo = (a, b, pol, eyes) =>
  svg('0 0 324 72', `<g transform="translate(36 36) scale(.62)">${mark(pol, eyes)}</g><g transform="translate(92 10) scale(4.2)">${word(a, b)}</g>`);

const files = {
  'polderpixelstudio-logo-dark': logo('#F4F1EA', '#FFC21A', '#F4F1EA', '#15172B'),
  'polderpixelstudio-logo-light': logo('#15172B', '#B7791F', '#15172B', '#F4F1EA'),
  'polderpixelstudio-mark': svg('-56 -56 112 112', mark('#F4F1EA', '#15172B')),
};
for (const [name, body] of Object.entries(files)) {
  writeFileSync(`${P}${name}.svg`, body);
  await sharp(Buffer.from(body), { density: 600 }).resize({ width: name.endsWith('mark') ? 1024 : 1944 }).png({ palette: true }).toFile(`${P}${name}.png`);
}
const icon = svg('-80 -80 160 160', `<path fill="#0D0F1A" d="M-80-80H80V80H-80z"/>${mark('#F4F1EA', '#15172B')}`);
writeFileSync('public/favicon.svg', icon.replace('<path fill="#0D0F1A" d="M-80-80H80V80H-80z"/>', '<rect x="-80" y="-80" width="160" height="160" rx="34" fill="#0D0F1A"/>'));
await sharp(Buffer.from(icon), { density: 600 }).resize(180).png().toFile('public/apple-touch-icon.png');
await sharp(Buffer.from(icon), { density: 900 }).resize(1024).png({ palette: true }).toFile(`${P}polderpixelstudio-icon.png`);

const b64 = (f, type) => `data:${type};base64,${readFileSync(f).toString('base64')}`;
const FACE = {
  rocketbike: ['bungee/files/bungee', '#FF6B2C', '#14161F', 'linear-gradient(#2E2A5C,#5B4B8A 45%,#D9849A)', '#FFF4E0'],
  'snackbar-tycoon': ['lilita-one/files/lilita-one', '#2E1C14', '#FFF3D1', '#FFC83D', '#2E1C14'],
  fathomglow: ['unbounded/files/unbounded', '#3DFFC5', '#03121C', 'radial-gradient(circle at 80% 0%,#1C8A88,#07323A 50%,#03121C)', '#E8FFF8'],
  'tulip-tide': ['baloo-2/files/baloo-2@800', '#0F6B5C', '#7A4B32', 'repeating-linear-gradient(105deg,#C5E6A6 0 90px,#B8DD98 90px 180px)', '#1F3A3A'],
  bellfall: ['rammetto-one/files/rammetto-one', '#FBF0DA', '#D9A441', 'radial-gradient(circle at 80% 0%,#2F6B5C,#12352E 55%,#0C2420)', '#F3D9A0'],
  smashstead: ['big-shoulders-display/files/big-shoulders-display@900', '#1D2A44', '#1D2A44', 'linear-gradient(115deg,#C8C5BD 45%,#8FD3FF)', '#1D2A44'],
  'shore-up': ['grandstander/files/grandstander@800', '#0E5A73', '#FDFBF4', 'linear-gradient(#F3E0B4,#EBD3A0 60%,#D9B983)', '#4A3B6B'],
  galeglass: ['zilla-slab/files/zilla-slab@700', '#FFC857', '#B8893B', 'conic-gradient(from 96deg at -2% 60px,#5A4A2C,#1D2A30 26deg,#0B1B2B 32deg)', '#EAF4F4'],
  'delft-slide': ['fraunces/files/fraunces@700', '#1B2233', '#1F3F8F', 'linear-gradient(#F7F1E6 62%,#B98A5C 62%,#AE8052)', '#1B2233'],
  slipmile: ['barlow-condensed/files/barlow-condensed@700i', '#F4F1EA', '#06080D', 'linear-gradient(100deg,#06080D 55%,#1B2436 55% 56%,#FFC247 56% 57%,#0E1420 57%)', '#FFC247'],
  breaklight: ['titan-one/files/titan-one', '#B6FF2E', '#0D0717', 'radial-gradient(circle at 80% 10%,#5B2BD6,#2E1C5C 45%,#1A1030)', '#E8E6F5'],
  'polder-guard': ['bree-serif/files/bree-serif', '#FFF6DD', '#12384A', 'linear-gradient(#12384A,#1E8C93)', '#FFF6DD'],
};
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
const sans = b64('node_modules/@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2', 'font/woff2');
// Eén of meer spelnamen achter het commando: dan alleen hun deelbeelden.
const only = process.argv.slice(2);
for (const g of GAMES.filter((x) => !only.length || only.includes(x.id)))
  for (const lang of ['en', 'nl']) {
    const [font, ink, edge, bg, sub] = FACE[g.id];
    // Achter een @ staat het gewicht van de letter (standaard 400), met een i voor cursief.
    const [face, cut = '400'] = font.split('@');
    const weight = cut.replace('i', '');
    const slope = cut.endsWith('i') ? 'italic' : 'normal';
    await page.setContent(`<style>@font-face{font-family:T;font-weight:${weight};font-style:${slope};src:url(${b64(`node_modules/@fontsource/${face}-latin-${weight}-${slope}.woff2`, 'font/woff2')})}
      @font-face{font-family:S;src:url(${sans});font-weight:400 700}
      *{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:${bg};overflow:hidden;position:relative}
      .i{position:absolute;left:56px;top:44px;width:132px;border-radius:29px}
      h1{position:absolute;left:216px;top:46px;font:${slope} ${weight} 78px/1 T;color:${ink};white-space:nowrap}
      p{position:absolute;left:218px;top:134px;font:600 32px/1.2 S;color:${sub}}
      .s{position:absolute;left:56px;top:212px;width:1088px;border:6px solid ${g.id === 'snackbar-tycoon' ? ink : edge};border-radius:${g.id === 'rocketbike' ? 0 : 16}px}</style>
      ${g.noIcon ? '<style>h1,p{left:58px}</style>' : `<img class="i" src="${b64(`${P}${g.id}-icon.png`, 'image/png')}">`}<h1>${g.name}</h1><p>${g.subtitle[lang]}</p>
      <img class="s" src="${b64(`public/media/${g.id}/${g.upright ? 'hero' : g.shots[0].id}-${lang}.webp`, 'image/webp')}">`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: `/tmp/og.png` });
    await sharp('/tmp/og.png').png({ palette: true, quality: 90 }).toFile(`public/og/${g.id}-${lang}.png`);
  }
for (const [lang, a, b] of only.length ? [] : [['en', 'SMALL GAMES.', 'BIG WIND.'], ['nl', 'KLEINE SPELLEN.', 'GROTE WIND.']]) {
  const still = existsSync('public/worlds/night-wide.webp') ? `url(${b64('public/worlds/night-wide.webp', 'image/webp')})` : 'none';
  const line = (t, y) => {
    let x = 0;
    return t.split(' ').map((w) => { const p = pixelWord(w); const s = `<g transform="translate(${x} ${y})"><path d="${pixelPath(p.cells)}"/></g>`; x += p.width + 3; return s; }).join('');
  };
  await page.setContent(`<style>*{margin:0}body{width:1200px;height:630px;background:#0D0F1A ${still} 50% 100%/cover;position:relative;overflow:hidden}svg{position:absolute}</style>
    <svg style="left:56px;top:48px;width:300px" viewBox="0 0 324 72">${files['polderpixelstudio-logo-dark'].replace(/<\/?svg[^>]*>/g, '')}</svg>
    <svg style="left:60px;top:170px;width:${lang === 'nl' ? 860 : 760}px" viewBox="0 0 ${lang === 'nl' ? 66 : 54} 14" fill="#F4F1EA">${line(a, 0)}${line(b, 7)}</svg>`);
  await page.screenshot({ path: '/tmp/og.png' });
  await sharp('/tmp/og.png').png({ palette: true, quality: 90 }).toFile(`public/og/studio-${lang}.png`);
}
await browser.close();
