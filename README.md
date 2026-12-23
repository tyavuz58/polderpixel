# polderpixel

De website van PolderPixelStudio: https://tyavuz58.github.io/polderpixel/

Deze repo is **openbaar**. Zet er geen broncode van de spellen, sleutels of interne documenten in.

## Een spel op "live" zetten

Open `src/data/games.ts`, zoek het spel en vul twee regels in:

```ts
status: 'live',
storeUrl: 'https://apps.apple.com/app/id0000000000',
```

Zet dat op `main`. Na een paar minuten staat overal de App Store-knop in plaats van "Binnenkort in de App Store".

## Twee adressen die altijd moeten werken

De App Store verwijst hierheen:

- `/polderpixel/` (ondersteuning)
- `/polderpixel/privacy/` (privacybeleid)

`privacy/index.html` is een kopie van `docs/privacy.html` uit de spellen (gemaakt met `npm run privacy`). Pas hem hier niet aan; vervang het hele bestand als het beleid
verandert. De build neemt hem letterlijk mee en `npm run test:build` bewijst dat. Mislukt die test, dan gaat er niets live.

`index.html` in de hoofdmap is de oude ondersteuningspagina. Die is alleen een vangnet zolang GitHub Pages nog op
"Deploy from a branch" staat (zie hieronder).

## Zelf bekijken

```sh
npm ci
npm run dev          # http://localhost:4321/polderpixel/
npm run build        # maakt dist/
npm run test:build   # adressen, links, talen, privacybeleid
npm test             # klikt alles na op telefoon, tablet en computer
```

## Publiceren

Elke push naar `main` start `.github/workflows/site.yml`: controleren, bouwen, publiceren en daarna de echte adressen
nakijken. Zet in GitHub onder *Settings → Pages → Source* de keuze op **GitHub Actions**.

## Eigen domein

1. Pas `site.config.ts` aan: `origin: 'https://jouwdomein.nl'` en `base: '/'`.
2. Vul het domein in onder *Settings → Pages → Custom domain*.
3. Werk de twee adressen bij in App Store Connect.

GitHub stuurt het oude adres door naar het nieuwe.

## app-ads.txt

`public/app-ads.txt` bevat de AdMob-regel. Reclamenetwerken lezen dit bestand alleen in de **hoofdmap** van een domein, dus
niet op `tyavuz58.github.io/polderpixel/`. Er zijn twee manieren om het daar te krijgen:

- een eigen domein aan deze site koppelen: dan staat het bestand vanzelf goed;
- een openbare repo met de naam `tyavuz58.github.io` maken, met alleen een kopie van dit bestand en Pages aan.

Zet daarna het adres van de site als marketing-URL bij de apps in App Store Connect.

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
