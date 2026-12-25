import { SITE } from '../../site.config';

export const LANGS = ['en', 'nl'] as const;
export type Lang = (typeof LANGS)[number];

/** Pad binnen de site, met het basispad ervoor: `link('nl', 'support/')` → `/polderpixel/nl/support/`. */
export function link(lang: Lang, path = ''): string {
  return `${SITE.base}${lang === 'nl' ? 'nl/' : ''}${path}`;
}
/** Bestand uit `public/`. */
export const asset = (path: string): string => `${SITE.base}${path}`;
export const absolute = (path: string): string => new URL(path, SITE.origin).href;
export const other = (lang: Lang): Lang => (lang === 'en' ? 'nl' : 'en');

const en = {
  skip: 'Skip to content',
  games: 'Games',
  support: 'Support',
  press: 'Press',
  privacy: 'Privacy policy',
  otherLang: 'Nederlands',
  menu: 'Main',
  soon: 'Coming soon to the App Store',
  dev: 'In development',
  badge: 'Download on the App Store',
  more: 'See the game',
  play: 'Play video',
  pause: 'Pause video',
  playDemo: 'Play 60 seconds',
  closeDemo: 'Close the game',
  demoLoading: 'The rocket is warming up',
  madeIn: 'A small game studio from the Netherlands.',
  notFoundTitle: 'Pol fell in the ditch',
  notFoundText: 'This page does not exist, or not anymore. Pol will be fine, he floats.',
  notFoundHome: 'Back to dry land',
};
const nl: typeof en = {
  skip: 'Naar de inhoud',
  games: 'Spellen',
  support: 'Hulp',
  press: 'Pers',
  privacy: 'Privacybeleid',
  otherLang: 'English',
  menu: 'Hoofdmenu',
  soon: 'Binnenkort in de App Store',
  dev: 'In ontwikkeling',
  badge: 'Download in de App Store',
  more: 'Bekijk het spel',
  play: 'Video afspelen',
  pause: 'Video pauzeren',
  playDemo: 'Speel 60 seconden',
  closeDemo: 'Sluit het spel',
  demoLoading: 'De raket warmt op',
  madeIn: 'Een kleine spellenstudio uit Nederland.',
  notFoundTitle: 'Pol ligt in de sloot',
  notFoundText: 'Deze pagina bestaat niet, of niet meer. Met Pol komt het goed, hij drijft.',
  notFoundHome: 'Terug naar het droge',
};
export const UI: Record<Lang, typeof en> = { en, nl };
