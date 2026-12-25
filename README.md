# polderpixel

De website van PolderPixelStudio: https://polderpixelstudio.com/

Deze repo is **openbaar**. Zet er geen broncode van de spellen, sleutels of interne documenten in.

## Een spel op "live" zetten

Open `src/data/games.ts`, zoek het spel en vul twee regels in:

```ts
status: 'live',
storeUrl: 'https://apps.apple.com/app/id0000000000',
```

Zet dat op `main`. Na een paar minuten staat overal de App Store-knop in plaats van "Binnenkort in de App Store".

## Een spel dat nog gemaakt wordt

Met `status: 'dev'` staat er "In ontwikkeling": geen winkel, geen datum, geen hulp en geen link naar het privacybeleid.
Gaat het spel naar de winkel, maak er dan `status: 'soon'` van en vul `storeUrl`, `privacyId` en `fair` in. TypeScript
klaagt tot alles er staat. Zorg eerst dat het spel in het privacybeleid staat.

## Twee adressen die altijd moeten werken

De App Store verwijst hierheen:

- `/` (ondersteuning)
- `/privacy/` (privacybeleid)

`privacy/index.html` is een kopie van `docs/privacy.html` uit de spellen (gemaakt met `npm run privacy`). Pas hem hier niet aan; vervang het hele bestand als het beleid
verandert. De build neemt hem letterlijk mee en `npm run test:build` bewijst dat. Mislukt die test, dan gaat er niets live.

`index.html` in de hoofdmap is de oude ondersteuningspagina. Die is alleen een vangnet zolang GitHub Pages nog op
"Deploy from a branch" staat (zie hieronder).

## Zelf bekijken

```sh
npm ci
npm run dev          # http://localhost:4321/
npm run build        # maakt dist/
npm run test:build   # adressen, links, talen, privacybeleid
npm test             # klikt alles na op telefoon, tablet en computer
```

## Publiceren

Elke push naar `main` start `.github/workflows/site.yml`: controleren, bouwen, publiceren en daarna de echte adressen
nakijken. Zet in GitHub onder *Settings → Pages → Source* de keuze op **GitHub Actions**.

## Domein

De site staat op https://polderpixelstudio.com/ (*Settings → Pages → Custom domain*). GitHub stuurt het oude adres vanzelf
door. Verandert het domein ooit, pas dan `site.config.ts` aan en werk de adressen bij in App Store Connect.

## app-ads.txt

`public/app-ads.txt` bevat de AdMob-regel en staat op https://polderpixelstudio.com/app-ads.txt. Reclamenetwerken vinden het
via de marketing-URL van de apps in App Store Connect.

## Wat staat waar

| Map | Wat |
| --- | --- |
| `src/data/games.ts` | teksten, clips, schermfoto's en winkellink per spel |
| `src/data/studio.ts` | e-mailadres en KvK-nummer (leeg = niet op de site) |
| `src/scripts/polder/` | de 3D-polder op de voorpagina |
| `public/media/` | video's en schermfoto's, opgenomen uit de echte spellen |
| `public/worlds/` | stilstaande beelden van de polder, voor wie geen 3D krijgt |
| `public/press/` | logo's en iconen voor de pers |
| `scripts/brand.mjs` | maakt logo's, favicon en deelbeelden opnieuw |

De scripts die de video's opnemen staan in de besloten repo van Rocketbike (`scripts/site-clips/`).
De teksten komen uit `store/appstore.md` van elk spel. Verzin geen cijfers, sterren of recensies.
