/** Bewijst vóór het live gaan dat de build klopt: vaste adressen, alle links, beide talen. */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { SITE } from '../site.config.ts';

const DIST = 'dist';
const fail = [];
const need = (ok, msg) => ok || fail.push(msg);
const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const files = walk(DIST);
const html = files.filter((f) => f.endsWith('.html'));

need(existsSync(`${DIST}/index.html`), 'index.html (ondersteuningsadres) ontbreekt');
need(
  existsSync(`${DIST}/privacy/index.html`) && readFileSync(`${DIST}/privacy/index.html`).equals(readFileSync('privacy/index.html')),
  'privacy/index.html ontbreekt of is veranderd',
);
need(/href="[^"]*\/support\/"/.test(readFileSync(`${DIST}/index.html`, 'utf8')), 'homepage heeft geen link naar /support/');

const ids = new Map(html.map((f) => [f, new Set([...readFileSync(f, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));
let links = 0;
// De demo is één los bestand uit het spel, zonder eigen links.
for (const f of html.filter((x) => !x.startsWith(`${DIST}/demo/`))) {
  const s = readFileSync(f, 'utf8');
  const urls = [...s.matchAll(/\s(?:href|src|data-src|data-tall|data-demo)="([^"]*)"/g)].map((m) => m[1]);
  for (const m of s.matchAll(/srcset="([^"]*)"/g)) urls.push(...m[1].split(',').map((u) => u.trim().split(' ')[0]));
  for (const raw of urls) {
    if (/^(mailto:|data:)/.test(raw)) continue;
    let u = raw.startsWith(SITE.origin) ? raw.slice(SITE.origin.length) : raw;
    if (/^https?:/.test(u)) { need(/^https:\/\/apps\.apple\.com\//.test(u), `${f}: onverwachte externe link ${u}`); continue; }
    if (u.startsWith('#')) { need(ids.get(f)?.has(u.slice(1)), `${f}: anker ${u} bestaat niet`); continue; }
    if (!u.startsWith(SITE.base)) { need(false, `${f}: ${u} valt buiten ${SITE.base}`); continue; }
    links++;
    const [path, hash] = u.slice(SITE.base.length).split('#');
    const clean = path.split('?')[0];
    const file = join(DIST, clean === '' || clean.endsWith('/') ? `${clean}index.html` : clean);
    need(existsSync(file), `${f}: ${u} bestaat niet`);
    if (hash && ids.has(file)) need(ids.get(file).has(hash), `${f}: anker ${u} bestaat niet`);
  }
}
// Elke Engelse pagina heeft een Nederlandse, en andersom.
const pages = html.map((f) => f.slice(DIST.length + 1)).filter((f) => !/^(404|privacy|demo)/.test(f));
for (const p of pages) need(pages.includes(p.startsWith('nl/') ? p.slice(3) : `nl/${p}`), `${p}: andere taal ontbreekt`);

if (fail.length) {
  console.error([...new Set(fail)].join('\n'));
  process.exit(1);
}
console.log(`Build klopt: ${pages.length} pagina's in twee talen, ${links} links, privacybeleid ongewijzigd.`);
