/**
 * Alle gegevens per spel. Een spel live zetten = deze twee regels bij dat spel:
 *
 *   status: 'live',
 *   storeUrl: 'https://apps.apple.com/app/id0000000000',
 *
 * Overal waar nu "Binnenkort in de App Store" staat, komt dan de officiële Apple-badge.
 *
 * Een spel dat nog gemaakt wordt, heeft `status: 'dev'`: dan staat er "In ontwikkeling", zonder
 * winkel, datum of beloftes. Gaat het naar de winkel, maak er dan 'soon' van en vul `storeUrl`,
 * `privacyId` en `fair` in (dat laatste uit `store/appstore.md`).
 * De teksten komen uit `store/appstore.md` van elk spel. Verzin er niets bij.
 */
import type { Lang } from '../lib/i18n';

type T = Record<Lang, string>;
type TL = Record<Lang, string[]>;

export interface Clip {
  id: string;
  title: T;
  text: T;
}
export interface Shot {
  id: string;
  alt: T;
}
/** Wat vaststaat zodra een spel naar de winkel gaat. */
interface Ready {
  /** Anker in het privacybeleid. */
  privacyId: string;
  fair: { free: TL; buy: T; ads: T };
}
/** `dev` toont "In ontwikkeling", `soon` "Binnenkort in de App Store", `live` de badge. Live kan alleen met een link. */
type Store = { status: 'dev' } | (Ready & { status: 'soon'; storeUrl: string | null }) | (Ready & { status: 'live'; storeUrl: string });
export type Game = Store & {
  id: 'rocketbike' | 'snackbar-tycoon' | 'polder-guard' | 'breaklight' | 'fathomglow' | 'bellfall' | 'tulip-tide' | 'smashstead' | 'shore-up' | 'galeglass' | 'delft-slide' | 'slipmile';
  name: string;
  /** Speelbare demo (map in `public/demo/`), of `null`. */
  demo: string | null;
  /** Er is nog geen icoon van het spel zelf: dan staat er ook geen in de persmap. */
  noIcon?: true;
  genre: T;
  schemaGenre: string;
  subtitle: T;
  /** Eén zin: wat je doet. */
  action: T;
  description: T;
  /** Kleur van de browserbalk. */
  theme: string;
  heroAlt: T;
  clips: [Clip, Clip, Clip];
  shots: Shot[];
  /** Je speelt het rechtop: de schermfoto's zijn dan ook staand, 804 breed. */
  upright?: { height: number };
  /** De reis door het spel: steden of kaarten, in volgorde. */
  route?: { title: T; stops: TL };
  faq: { q: T; a: T }[];
};

export const GAMES: Game[] = [
  {
    id: 'rocketbike',
    name: 'Rocketbike',
    status: 'soon',
    storeUrl: null,
    demo: 'demo/rocketbike/',
    privacyId: 'rocketbike',
    genre: { en: 'Endless runner', nl: 'Endless runner' },
    schemaGenre: 'Action',
    subtitle: { en: 'Fly a cargo bike in Amsterdam', nl: 'Raketfiets door Amsterdam' },
    action: {
      en: 'Hold to fly over the canals, let go to drop back to the street.',
      nl: 'Houd vast om over de grachten te vliegen, laat los om te zakken.',
    },
    description: {
      en: 'One cargo bike, one rocket and the canals of Amsterdam. Hold to fly, let go to drop. How far can you go?',
      nl: 'Een bakfiets, een raket en de Amsterdamse grachten. Houd vast om te vliegen, laat los om te zakken. Hoe ver kom jij?',
    },
    theme: '#2E2A5C',
    heroAlt: {
      en: 'Gameplay: the rocket bike flies over the canal, past a drawbridge and zappers, and changes into a hot-air balloon.',
      nl: 'Spelbeeld: de raketfiets vliegt over de gracht, langs een ophaalbrug en zappers, en stapt over in een luchtballon.',
    },
    clips: [
      {
        id: 'zappers',
        title: { en: 'Weave between the zappers', nl: 'Slalom tussen de zappers' },
        text: {
          en: 'They crackle high, low and sideways. Skim right past one and you earn bonus coins.',
          nl: 'Ze vonken hoog, laag en dwars. Scheer er rakelings langs en je krijgt extra munten.',
        },
      },
      {
        id: 'bridge',
        title: { en: 'The drawbridge waits for no one', nl: 'De ophaalbrug wacht op niemand' },
        text: {
          en: 'The lights flash, the barrier rises. Time it right and you shoot over the top.',
          nl: 'De lichten knipperen, de slagboom gaat omhoog. Met goede timing schiet je eroverheen.',
        },
      },
      {
        id: 'balloon',
        title: { en: 'Hop into a hot-air balloon', nl: 'Stap over in een luchtballon' },
        text: {
          en: 'It drifts slowly and it is big, but it takes one hit for you.',
          nl: 'Hij zweeft traag en is groot, maar vangt wel één klap voor je op.',
        },
      },
    ],
    shots: [
      { id: 'fly', alt: { en: 'Flying past canal houses at sunset', nl: 'Vliegen langs grachtenpanden bij zonsondergang' } },
      { id: 'evening', alt: { en: 'The warehouse district in the evening', nl: 'De pakhuizen in de avond' } },
      { id: 'home', alt: { en: 'The start screen with the rocket bike on the street', nl: 'Het startscherm met de raketfiets op straat' } },
      { id: 'bikes', alt: { en: 'The shop with bike colors to buy with coins', nl: 'De winkel met fietskleuren voor munten' } },
    ],
    fair: {
      free: {
        en: ['Works without internet', 'No ads while you ride', 'No surprise boxes for real money', 'Larger text and less motion if you prefer'],
        nl: ['Werkt zonder internet', 'Geen reclame tijdens het rijden', 'Geen verrassingskisten voor echt geld', 'Grotere tekst en minder beweging als je dat prettig vindt'],
      },
      buy: {
        en: 'Rocketbike is free. You can buy stroopwafels, riders and extras, but you never have to.',
        nl: 'Rocketbike is gratis. Je kunt stroopwafels, fietsers en extra’s kopen, maar dat hoeft niet.',
      },
      ads: {
        en: 'Buy anything and the ads between rides are gone.',
        nl: 'Wie iets koopt, ziet geen reclame meer tussen de ritten.',
      },
    },
    faq: [
      {
        q: { en: 'How do I steer?', nl: 'Hoe stuur ik?' },
        a: {
          en: 'With one finger. Hold the screen to climb, let go to drop. There are no other buttons while you ride.',
          nl: 'Met één vinger. Houd het scherm vast om te stijgen, laat los om te zakken. Meer knoppen zijn er niet tijdens het rijden.',
        },
      },
      {
        q: { en: 'What does the exclamation mark mean?', nl: 'Wat betekent het uitroepteken?' },
        a: {
          en: 'A seagull is on its way, at that height. Move up or down before it arrives.',
          nl: 'Er komt een meeuw aan, op die hoogte. Ga omhoog of omlaag voordat hij er is.',
        },
      },
      {
        q: { en: 'How do I restore a purchase?', nl: 'Hoe herstel ik een aankoop?' },
        a: {
          en: 'Tap “Restore purchases”. You will find it in the shop and in Settings. Use the same Apple Account you bought it with.',
          nl: 'Tik op “Aankopen herstellen”. Dat staat in de winkel en in de instellingen. Gebruik hetzelfde Apple-account als waarmee je kocht.',
        },
      },
    ],
  },
  {
    id: 'snackbar-tycoon',
    name: 'Snackbar Tycoon',
    status: 'soon',
    storeUrl: null,
    demo: null,
    privacyId: 'snackbar',
    genre: { en: 'Cooking and tycoon', nl: 'Koken en ondernemen' },
    schemaGenre: 'Simulation',
    subtitle: { en: 'Fry, serve and grow your shop', nl: 'Bak friet, bouw je imperium' },
    action: {
      en: 'Fry, sauce and serve, then grow one fryer in Amsterdam all the way to Tokyo.',
      nl: 'Bak, saus en serveer, en groei van één frituurpan in Amsterdam tot in Tokio.',
    },
    description: {
      en: 'Start with one fryer in Amsterdam. Fry, sauce and serve, decorate your shop and move from city to city, all the way to Tokyo.',
      nl: 'Begin met één frituurpan in Amsterdam. Bak, saus en serveer, richt je zaak in en verhuis van stad naar stad, helemaal tot Tokio.',
    },
    theme: '#FFC83D',
    heroAlt: {
      en: 'Gameplay: a busy shift with fries in the pan and customers waiting at the counter.',
      nl: 'Spelbeeld: een drukke dienst met friet in de pan en wachtende klanten aan de toonbank.',
    },
    clips: [
      {
        id: 'shift',
        title: { en: 'Golden, sauced, served', nl: 'Goudbruin, saus erop, klaar' },
        text: {
          en: 'Fries, frikandellen, cheese soufflés and bitterballen. 80 shifts, each with three stars to earn.',
          nl: 'Friet, frikandellen, kaassoufflés en bitterballen. 80 diensten, elk met drie sterren te halen.',
        },
      },
      {
        id: 'business',
        title: { en: 'The shop runs without you', nl: 'De zaak draait door' },
        text: {
          en: 'Open eight stations, from fries to pizza. Hire cooks and they keep working while you are away.',
          nl: 'Open acht kramen, van friet tot pizza. Neem koks aan en zij werken door, ook als jij weg bent.',
        },
      },
      {
        id: 'decorate',
        title: { en: 'Put the jukebox where you want it', nl: 'Zet de jukebox waar jij wilt' },
        text: {
          en: 'Drag in tables, plants and lamps, and choose your floor and walls. A cozy place earns more.',
          nl: 'Sleep tafels, planten en lampen naar binnen en kies je vloer en muur. Een gezellige zaak verdient meer.',
        },
      },
    ],
    route: {
      title: { en: 'Eight cities to go', nl: 'Acht steden te gaan' },
      stops: {
        en: ['Amsterdam', 'Rotterdam', 'Utrecht', 'Antwerp', 'Paris', 'London', 'New York', 'Tokyo'],
        nl: ['Amsterdam', 'Rotterdam', 'Utrecht', 'Antwerpen', 'Parijs', 'Londen', 'New York', 'Tokio'],
      },
    },
    shots: [
      { id: 'busy', alt: { en: 'A shift with customers at the counter', nl: 'Een dienst met klanten aan de toonbank' } },
      { id: 'cities', alt: { en: 'The list of cities next to the snack bar', nl: 'De lijst met steden naast de snackbar' } },
      { id: 'kitchen', alt: { en: 'Upgrades for the kitchen', nl: 'Verbeteringen voor de keuken' } },
      { id: 'decorating', alt: { en: 'Decorating the shop with furniture', nl: 'De zaak inrichten met meubels' } },
    ],
    fair: {
      free: {
        en: ['Everything can be reached without paying', 'Works without internet', 'No ads during a shift', 'No surprise boxes for real money'],
        nl: ['Alles is te halen zonder te betalen', 'Werkt zonder internet', 'Geen reclame tijdens een dienst', 'Geen verrassingskisten voor echt geld'],
      },
      buy: {
        en: 'Snackbar Tycoon is free. You can buy Gold and extras, but you never have to.',
        nl: 'Snackbar Tycoon is gratis. Je kunt goudstukken en extra’s kopen, maar dat hoeft niet.',
      },
      ads: {
        en: 'Buy anything and the ads between shifts are gone.',
        nl: 'Wie iets koopt, ziet geen reclame meer tussen de diensten.',
      },
    },
    faq: [
      {
        q: { en: 'Where do I start cooking?', nl: 'Waar begin ik met bakken?' },
        a: {
          en: 'Tap “Shifts” in the menu and start a shift. A short tutorial opens the first stations; you can skip it.',
          nl: 'Tik op “Diensten” in het menu en start een dienst. Een korte uitleg opent de eerste kramen; die kun je overslaan.',
        },
      },
      {
        q: { en: 'Which cities are there?', nl: 'Welke steden zijn er?' },
        a: {
          en: 'Amsterdam, Rotterdam, Utrecht, Antwerp, Paris, London, New York and Tokyo. Every city has its own specialty.',
          nl: 'Amsterdam, Rotterdam, Utrecht, Antwerpen, Parijs, Londen, New York en Tokio. Elke stad heeft een eigen specialiteit.',
        },
      },
      {
        q: { en: 'How do I restore a purchase?', nl: 'Hoe herstel ik een aankoop?' },
        a: {
          en: 'Open Settings and tap “Restore purchases”. Use the same Apple Account you bought it with.',
          nl: 'Open de instellingen en tik op “Aankopen herstellen”. Gebruik hetzelfde Apple-account als waarmee je kocht.',
        },
      },
    ],
  },
  {
    id: 'polder-guard',
    name: 'Polder Guard',
    status: 'soon',
    storeUrl: null,
    demo: null,
    privacyId: 'polderguard',
    genre: { en: 'Tower defense', nl: 'Tower defense' },
    schemaGenre: 'Strategy',
    subtitle: { en: 'Windmill tower defense', nl: 'Torens en molens op de dijk' },
    action: {
      en: 'Build windmills, send in your hero and keep the sea monsters off the land.',
      nl: 'Bouw molens, stuur je held over de dijk en houd de zeemonsters van het land.',
    },
    description: {
      en: 'The monsters come in with the tide. Build windmills, send your hero along the levee and keep the land dry.',
      nl: 'De monsters komen met het tij. Bouw molens, stuur je held over de dijk en houd het land droog.',
    },
    theme: '#12384A',
    heroAlt: {
      en: 'Gameplay: towers and windmills fire at a wave of sea monsters on the levee.',
      nl: 'Spelbeeld: torens en molens schieten op een golf zeemonsters op de dijk.',
    },
    clips: [
      {
        id: 'build',
        title: { en: 'Build where you want', nl: 'Bouw waar jij wilt' },
        text: {
          en: 'Four towers: archers, mill cannon, ice mill and barracks. At the top level you pick one of two specializations.',
          nl: 'Vier torens: boogschutters, molenkanon, ijsmolen en kazerne. Op het hoogste niveau kies je uit twee specialisaties.',
        },
      },
      {
        id: 'spells',
        title: { en: 'Call in the weather', nl: 'Roep het weer te hulp' },
        text: {
          en: 'Three spells: Storm Surge, Lightning and Reinforce. Save them for when it gets tight.',
          nl: 'Drie spreuken: Stormvloed, Bliksem en Versterking. Bewaar ze voor als het krap wordt.',
        },
      },
      {
        id: 'defend',
        title: { en: 'Your hero fights along', nl: 'Je held vecht mee' },
        text: {
          en: 'Sjoerd brings his shovel, Femke her bow. Five maps, from Salt Marsh Path to Crab Creek.',
          nl: 'Sjoerd met zijn schop, Femke met haar boog. Vijf kaarten, van het Kwelderpad tot de Krabbenkreek.',
        },
      },
    ],
    route: {
      title: { en: 'Five maps to hold', nl: 'Vijf kaarten om te verdedigen' },
      stops: {
        en: ['Salt Marsh Path', 'Mill Bend', 'Mudhole Fork', 'Mound Village', 'Crab Creek'],
        nl: ['Kwelderpad', 'Molenbocht', 'Slikgat', 'Wierdedorp', 'Krabbenkreek'],
      },
    },
    shots: [
      { id: 'wave', alt: { en: 'A wave of monsters meets the towers', nl: 'Een golf monsters loopt op de torens af' } },
      { id: 'tower', alt: { en: 'Choosing a tower on the land', nl: 'Een toren kiezen op het land' } },
      { id: 'heroes', alt: { en: 'The heroes Sjoerd and Femke', nl: 'De helden Sjoerd en Femke' } },
      { id: 'map', alt: { en: 'The map with levels and stars', nl: 'De kaart met levels en sterren' } },
    ],
    fair: {
      free: {
        en: ['Every map can be won without paying', 'Works without internet', 'No ads during a map', 'No surprise boxes for real money'],
        nl: ['Elke kaart is te halen zonder te betalen', 'Werkt zonder internet', 'Geen reclame tijdens een kaart', 'Geen verrassingskisten voor echt geld'],
      },
      buy: {
        en: 'Polder Guard is free. You can buy gems and extras, but you never have to.',
        nl: 'Polder Guard is gratis. Je kunt edelstenen en extra’s kopen, maar dat hoeft niet.',
      },
      ads: {
        en: 'Buy anything and the ads between maps are gone.',
        nl: 'Wie iets koopt, ziet geen reclame meer tussen de kaarten.',
      },
    },
    faq: [
      {
        q: { en: 'How do I build a tower?', nl: 'Hoe bouw ik een toren?' },
        a: {
          en: 'Tap an open spot on the land, choose a tower and tap it again to confirm. Tap a tower to upgrade it.',
          nl: 'Tik op een vrije plek op het land, kies een toren en tik er nog eens op om te bevestigen. Tik op een toren om hem te verbeteren.',
        },
      },
      {
        q: { en: 'How do I earn extra gold?', nl: 'Hoe krijg ik extra goud?' },
        a: {
          en: 'Call the next wave early. The sooner you do it, the bigger the bonus.',
          nl: 'Roep de volgende golf eerder op. Hoe sneller je dat doet, hoe hoger de bonus.',
        },
      },
      {
        q: { en: 'How do I restore a purchase?', nl: 'Hoe herstel ik een aankoop?' },
        a: {
          en: 'Open Settings and tap “Restore purchases”. Use the same Apple Account you bought it with.',
          nl: 'Open de instellingen en tik op “Aankopen herstellen”. Gebruik hetzelfde Apple-account als waarmee je kocht.',
        },
      },
    ],
  },
  {
    id: 'breaklight',
    name: 'Breaklight',
    status: 'soon',
    storeUrl: null,
    demo: null,
    privacyId: 'breaklight',
    genre: { en: 'Horde survival', nl: 'Horde survival' },
    schemaGenre: 'Action',
    subtitle: { en: 'Survive the monster horde', nl: 'Overleef de monsterhorde' },
    action: {
      en: 'Drag with one thumb, dodge the horde and hold out for two minutes. Your weapons fire on their own.',
      nl: 'Sleep met één duim, ontwijk de horde en houd twee minuten stand. Je wapens vuren vanzelf.',
    },
    description: {
      en: 'The horde is waiting behind the gate. Pick your weapons, evolve them and bring down the boss. A run takes about two and a half minutes.',
      nl: 'Achter de poort wacht de horde. Kies je wapens, laat ze evolueren en versla de eindbaas. Een potje duurt ongeveer twee en een halve minuut.',
    },
    theme: '#1A1030',
    heroAlt: {
      en: 'Gameplay: Vela the witch stands in a ring of glowing blades while monsters close in from all sides.',
      nl: 'Spelbeeld: heks Vela staat in een cirkel van lichtgevende zwaarden, terwijl van alle kanten monsters komen.',
    },
    clips: [
      {
        id: 'choose',
        title: { en: 'Three cards, one choice', nl: 'Drie kaarten, één keuze' },
        text: {
          en: 'Every new level deals three cards. Six weapons and ten passive powers, so no two runs are the same.',
          nl: 'Bij elk nieuw niveau krijg je drie kaarten. Met zes wapens en tien krachten is geen potje hetzelfde.',
        },
      },
      {
        id: 'evolve',
        title: { en: 'Make your weapons evolve', nl: 'Laat je wapens evolueren' },
        text: {
          en: 'Combine the right weapon with the right power and it turns into something much bigger. There are six evolutions to find.',
          nl: 'Combineer het juiste wapen met de juiste kracht en het verandert in iets veel groters. Er zijn zes evoluties te vinden.',
        },
      },
      {
        id: 'boss',
        title: { en: 'Then the boss shows up', nl: 'En dan komt de eindbaas' },
        text: {
          en: 'When the clock hits zero, a ring of stones closes around you. Two chapters, each with its own boss.',
          nl: 'Staat de klok op nul, dan sluit een kring van stenen zich om je heen. Twee hoofdstukken, elk met een eigen eindbaas.',
        },
      },
    ],
    upright: { height: 1608 },
    shots: [
      { id: 'gate', alt: { en: 'The camp in front of the glowing gate', nl: 'Het kamp voor de gloeiende poort' } },
      { id: 'horde', alt: { en: 'Vela in the middle of a horde of monsters', nl: 'Vela midden in een horde monsters' } },
      { id: 'cards', alt: { en: 'Choosing one of three upgrade cards', nl: 'Kiezen uit drie kaarten met verbeteringen' } },
      { id: 'heroes', alt: { en: 'The heroes Rook the Ironclad and Vela Stormwitch', nl: 'De helden Rook de IJzeren en Vela Stormheks' } },
      { id: 'codex', alt: { en: 'The Codex with the weapons you have found', nl: 'De Codex met de wapens die je hebt gevonden' } },
    ],
    fair: {
      free: {
        en: ['Everything you need to win can be earned by playing', 'Works without internet', 'No ads during a run, unless you choose one', 'No surprise boxes for real money'],
        nl: ['Alles wat je nodig hebt om te winnen, verdien je door te spelen', 'Werkt zonder internet', 'Geen reclame tijdens een run, tenzij je er zelf voor kiest', 'Geen verrassingskisten voor echt geld'],
      },
      buy: {
        en: 'Breaklight is free. A run costs energy, and energy refills by itself. You can buy Soulshards and extras, but you never have to.',
        nl: 'Breaklight is gratis. Een run kost energie, en die vult zichzelf aan. Je kunt zielscherven en extra’s kopen, maar dat hoeft niet.',
      },
      ads: {
        en: 'Buy anything and the ads between runs are gone.',
        nl: 'Wie iets koopt, ziet geen reclame meer tussen de runs.',
      },
    },
    faq: [
      {
        q: { en: 'How do I attack?', nl: 'Hoe val ik aan?' },
        a: {
          en: 'You do not have to. Your weapons fire on their own; you move by dragging your thumb. The round button uses your hero’s special skill.',
          nl: 'Dat gaat vanzelf. Je wapens vuren zelf; jij loopt door met je duim te slepen. Met de ronde knop gebruik je de speciale vaardigheid van je held.',
        },
      },
      {
        q: { en: 'How do I evolve a weapon?', nl: 'Hoe laat ik een wapen evolueren?' },
        a: {
          en: 'Take the weapon to level 5 and pick the power that belongs to it. The card shows which one that is. A chest then appears: pick it up.',
          nl: 'Breng het wapen naar niveau 5 en kies de kracht die erbij hoort. Op de kaart staat welke dat is. Daarna verschijnt er een kist: raap die op.',
        },
      },
      {
        q: { en: 'How do I restore a purchase?', nl: 'Hoe herstel ik een aankoop?' },
        a: {
          en: 'Tap “Restore purchases”. You will find it at the bottom of the shop and in Settings. Use the same Apple Account you bought it with.',
          nl: 'Tik op “Aankopen herstellen”. Dat staat onderaan de winkel en in de instellingen. Gebruik hetzelfde Apple-account als waarmee je kocht.',
        },
      },
    ],
  },
  {
    id: 'fathomglow',
    name: 'Fathomglow',
    status: 'soon',
    storeUrl: null,
    demo: null,
    privacyId: 'fathomglow',
    genre: { en: 'Diving adventure', nl: 'Duikavontuur' },
    schemaGenre: 'Adventure',
    subtitle: { en: 'Dive with a string of light', nl: 'Duik met een slinger van licht' },
    action: {
      en: 'Drag with one finger, charm glowing creatures into swimming along and bring them all home safely.',
      nl: 'Sleep met één vinger, verleid lichtgevende wezens om mee te zwemmen en breng ze veilig thuis.',
    },
    description: {
      en: 'Take a tiny submarine down into the dark. The longer your string of light, the prettier it gets. And the more dangerous.',
      nl: 'Duik met een piepkleine onderzeeër de donkere diepte in. Hoe langer je slinger van licht, hoe mooier. En hoe gevaarlijker.',
    },
    theme: '#07323a',
    heroAlt: {
      en: 'Gameplay: a small yellow submarine swims through the dark sea with a long string of glowing creatures behind it.',
      nl: 'Spelbeeld: een kleine gele onderzeeër zwemt door de donkere zee, met een lange slinger van lichtgevende wezens erachter.',
    },
    clips: [
      {
        id: 'lure',
        title: { en: 'Stay close and they follow', nl: 'Blijf dichtbij, dan volgen ze' },
        text: {
          en: 'There are forty creatures, each with a mind of its own. One flees when you come too fast. Another only comes when you hold still.',
          nl: 'Er zijn veertig wezens, elk met een eigen karakter. De een vlucht als je te snel komt. De ander komt pas als je stilhangt.',
        },
      },
      {
        id: 'home',
        title: { en: 'Head home, or go deeper?', nl: 'Naar huis, of nog dieper?' },
        text: {
          en: 'A diving bell brings everyone home safely. But rarer creatures live further down, and a long string stands out.',
          nl: 'Een duikklok brengt iedereen veilig thuis. Maar dieper wonen zeldzamere wezens, en een lange slinger valt op.',
        },
      },
      {
        id: 'aquarium',
        title: { en: 'Your own aquarium', nl: 'Je eigen aquarium' },
        text: {
          en: 'Everyone you rescue swims around at your place. Decorate your dome with plants, ruins and lights.',
          nl: 'Alles wat je redt, zwemt bij jou thuis rond. Richt je koepel in met planten, ruïnes en lampen.',
        },
      },
    ],
    upright: { height: 1748 },
    shots: [
      { id: 'string', alt: { en: 'The submarine with twelve creatures on its string', nl: 'De onderzeeër met twaalf wezens in de slinger' } },
      { id: 'charm', alt: { en: 'Charming creatures with the lamp in the Kelp Forest', nl: 'Wezens lokken met de lamp in het Zeewierwoud' } },
      { id: 'dome', alt: { en: 'Your own aquarium under the diving bell', nl: 'Je eigen aquarium onder de duikklok' } },
      { id: 'giant', alt: { en: 'The sleeping giant in the Sunken City', nl: 'De slapende reus in de Verzonken Stad' } },
      { id: 'logbook', alt: { en: 'The logbook with all forty creatures', nl: 'Het logboek met alle veertig wezens' } },
    ],
    fair: {
      free: {
        en: ['Works without internet', 'No ads while you dive', 'Paying never makes a dive easier', 'No surprise boxes for real money'],
        nl: ['Werkt zonder internet', 'Geen reclame tijdens het duiken', 'Betalen maakt een duik nooit makkelijker', 'Geen kisten met een verrassing voor echt geld'],
      },
      buy: {
        en: 'Fathomglow is free. You can buy moonstones and a starter pack, but everything in the game can be earned without paying.',
        nl: 'Fathomglow is gratis. Je kunt maanstenen en een starterspakket kopen, maar alles in het spel is ook zonder geld te halen.',
      },
      ads: {
        en: 'Buy anything and the ads between dives are gone.',
        nl: 'Wie iets koopt, ziet geen reclame meer tussen de duiken.',
      },
    },
    faq: [
      {
        q: { en: 'What happens when I get hit?', nl: 'Wat gebeurt er als ik word geraakt?' },
        a: {
          en: 'You lose a few creatures from your string. Win them back quickly! Nobody ever dies, and no dive is ever for nothing.',
          nl: 'Je raakt een paar wezens uit je slinger kwijt. Haal ze snel terug! Er gaat nooit iemand dood, en een duik is nooit voor niets.',
        },
      },
      {
        q: { en: 'What is the Daily Dive?', nl: 'Wat is de Dagduik?' },
        a: {
          en: 'Every day everyone dives in exactly the same sea. If you like, you can see where you stand through Game Center.',
          nl: 'Elke dag duikt iedereen in precies dezelfde zee. Als je wilt, zie je via Game Center waar je staat.',
        },
      },
      {
        q: { en: 'How do I restore a purchase?', nl: 'Hoe herstel ik een aankoop?' },
        a: {
          en: 'Tap “Restore purchases”. You will find it in the shop, under Moonstones, and in Settings. Use the same Apple Account you bought it with.',
          nl: 'Tik op “Aankopen herstellen”. Dat staat in de winkel bij Maanstenen en in de instellingen. Gebruik hetzelfde Apple-account als waarmee je kocht.',
        },
      },
    ],
  },
  {
    id: 'bellfall',
    name: 'Bellfall',
    status: 'soon',
    storeUrl: null,
    demo: null,
    privacyId: 'bellfall',
    genre: { en: 'Roguelite puzzle', nl: 'Roguelite-puzzel' },
    schemaGenre: 'Puzzle',
    subtitle: { en: 'Build a tower that sings', nl: 'Bouw een toren die zingt' },
    action: {
      en: 'Swipe to aim, let go and listen. Marbles fall through a bell tower, and every hit is a note.',
      nl: 'Veeg om te richten, laat los en luister. Knikkers vallen door een klokkentoren, en elke treffer is een noot.',
    },
    description: {
      en: 'A bell tower, five marbles and a target score. After every floor you add one part, so each run your tower becomes a different machine, with a different tune.',
      nl: 'Een klokkentoren, vijf knikkers en een streefscore. Na elke verdieping kies je een onderdeel erbij. Zo wordt je toren elke keer een andere machine, met een ander liedje.',
    },
    theme: '#12352e',
    heroAlt: {
      en: 'Gameplay: a marble drops from a brass funnel and bounces down the tower past bells and other parts, scoring with every hit.',
      nl: 'Spelbeeld: een knikker valt uit een koperen trechter en stuitert door de toren langs klokken en andere onderdelen, met punten bij elke treffer.',
    },
    clips: [
      {
        id: 'aim',
        title: { en: 'Aim, let go, listen', nl: 'Richt, laat los en luister' },
        text: {
          en: 'Swipe to aim; a dotted line shows the first bounces. Reach the floor’s target score with five marbles.',
          nl: 'Veeg om te richten; een stippellijn laat de eerste stuiters zien. Haal met vijf knikkers de streefscore van de verdieping.',
        },
      },
      {
        id: 'choose',
        title: { en: 'One new part every floor', nl: 'Elke verdieping een onderdeel erbij' },
        text: {
          en: 'Pick 1 of 3 parts and place it yourself. There are 60 of them, each with one short rule, its own shape and its own sound.',
          nl: 'Kies 1 van 3 onderdelen en zet het zelf op een plek. Er zijn er 60, elk met één korte regel, een eigen vorm en een eigen geluid.',
        },
      },
      {
        id: 'ringers',
        title: { en: 'Six bell ringers', nl: 'Zes klokkenluiders' },
        text: {
          en: 'Each has their own tower and their own rule. You can unlock every one of them by playing.',
          nl: 'Elk met een eigen toren en een eigen regel. Je kunt ze allemaal vrijspelen door te spelen.',
        },
      },
    ],
    upright: { height: 1748 },
    shots: [
      { id: 'funnel', alt: { en: 'Aiming on floor 5: the dotted line shows the first bounce', nl: 'Richten op verdieping 5: de stippellijn laat de eerste stuit zien' } },
      { id: 'falling', alt: { en: 'A marble falls through the tower and scores with every hit', nl: 'Een knikker valt door de toren en scoort bij elke treffer' } },
      { id: 'pick', alt: { en: 'Choosing one of three parts after a floor', nl: 'Na een verdieping kiezen uit drie onderdelen' } },
      { id: 'book', alt: { en: 'The Book of parts, with 48 of 60 discovered', nl: 'Het Boek van onderdelen, met 48 van 60 ontdekt' } },
      { id: 'six', alt: { en: 'The six bell ringers', nl: 'De zes klokkenluiders' } },
    ],
    fair: {
      free: {
        en: ['Works without internet and without an account', 'No ads during a run, unless you choose one', 'You can never pay to get further or stronger', 'No surprise boxes for real money'],
        nl: ['Werkt zonder internet en zonder account', 'Geen reclame tijdens een potje, tenzij je er zelf voor kiest', 'Je kunt nooit betalen om verder te komen of sterker te worden', 'Geen kisten met een verrassing voor echt geld'],
      },
      buy: {
        en: 'Bellfall is free. Only looks (marbles, the golden tower) and bell ringers are for sale, and every bell ringer can also be unlocked by playing.',
        nl: 'Bellfall is gratis. Te koop zijn alleen uiterlijk (knikkers, de gouden toren) en klokkenluiders, en alle klokkenluiders kun je ook vrijspelen door te spelen.',
      },
      ads: {
        en: 'An ad between runs only comes after a tower you won, and never in your first three runs. Buy anything and those ads are gone.',
        nl: 'Een advertentie tussen potjes komt alleen na een gewonnen toren, en nooit in je eerste drie potjes. Wie iets koopt, ziet ze niet meer.',
      },
    },
    faq: [
      {
        q: { en: 'How do I aim?', nl: 'Hoe richt ik?' },
        a: {
          en: 'Swipe across the tower; a dotted line shows the first bounces. Let go to drop the marble.',
          nl: 'Veeg over de toren; een stippellijn laat de eerste stuiters zien. Laat los om de knikker te laten vallen.',
        },
      },
      {
        q: { en: 'What is a Broken Bell?', nl: 'Wat is een Kapotte Klok?' },
        a: {
          en: 'On floors 3, 6 and 8 a Broken Bell flips one rule. You see the rule before you get there.',
          nl: 'Op verdieping 3, 6 en 8 draait een Kapotte Klok één regel om. Je ziet vooraf welke regel het wordt.',
        },
      },
      {
        q: { en: 'How do I restore a purchase?', nl: 'Hoe herstel ik een aankoop?' },
        a: {
          en: 'Tap “Restore purchases”. You will find it at the bottom of the shop and under Settings in the menu. Use the same Apple Account you bought it with.',
          nl: 'Tik op “Aankopen herstellen”. Dat staat onderaan de winkel en in het menu bij Instellingen. Gebruik hetzelfde Apple-account als waarmee je kocht.',
        },
      },
    ],
  },
  {
    id: 'tulip-tide',
    name: 'Tulip Tide',
    status: 'soon',
    storeUrl: null,
    demo: null,
    privacyId: 'tuliptide',
    genre: { en: 'Puzzle', nl: 'Puzzel' },
    schemaGenre: 'Puzzle',
    subtitle: { en: 'Boats, sluices and blooms', nl: 'Laat de bollenvelden bloeien' },
    action: {
      en: 'Send boats full of bulbs around the field, open a sluice at the right moment and watch a picture come into bloom.',
      nl: 'Stuur bootjes vol bollen rond het veld, zet op het juiste moment een sluis open en zie een tekening opbloeien.',
    },
    description: {
      en: 'A boat full of tulip bulbs sails around the field. Along the way, the buds of its own color open up, until a whole picture is in bloom. 300 fields, and a different one every day.',
      nl: 'Een bootje vol tulpenbollen vaart om het veld. Langs de kant ontluiken de knoppen van zijn kleur, tot er een tekening in bloei staat. 300 velden, en elke dag een ander veld.',
    },
    theme: '#bfe0a0',
    heroAlt: {
      en: 'Gameplay: boats full of bulbs sail around a field of tulips, and the buds of their color open one by one.',
      nl: 'Spelbeeld: bootjes vol bollen varen om een tulpenveld, en de knoppen van hun kleur gaan een voor een open.',
    },
    clips: [
      {
        id: 'boats',
        title: { en: 'Tap a boat and off it goes', nl: 'Tik op een bootje en het vaart' },
        text: {
          en: 'Along the way, the buds of its own color open up. But mind: a boat only sees the front bud, and your dock has just five spaces.',
          nl: 'Langs de kant ontluiken de knoppen van zijn kleur. Maar let op: een bootje ziet alleen de voorste knop, en je steiger heeft maar vijf plekken.',
        },
      },
      {
        id: 'sluice',
        title: { en: 'The water is yours', nl: 'Het water is van jou' },
        text: {
          en: 'Is a strip fully in bloom? Then the ditch beside it fills up. Open the sluice and your boats sail straight through the field.',
          nl: 'Bloeit een strook helemaal? Dan loopt de sloot ernaast vol. Zet de sluis open en je bootjes varen dwars door het veld.',
        },
      },
      {
        id: 'picture',
        title: { en: 'Every field becomes a picture', nl: 'Elk veld wordt een tekening' },
        text: {
          en: 'Every field you finish blooms on your own tulip map. Add a windmill, cows or a lighthouse, wherever you like.',
          nl: 'Elk gehaald veld bloeit op je eigen bollenkaart. Zet er een molen, koeien of een vuurtoren neer, waar je maar wilt.',
        },
      },
    ],
    upright: { height: 1748 },
    shots: [
      { id: 'field', alt: { en: 'Field 21 halfway: a boat sails around and the tulips of its color open', nl: 'Veld 21 halverwege: een bootje vaart rond en de tulpen van zijn kleur gaan open' } },
      { id: 'butterfly', alt: { en: 'Field 13 in full bloom: the picture is a butterfly', nl: 'Veld 13 helemaal in bloei: de tekening is een vlinder' } },
      { id: 'windmill', alt: { en: 'Field 86, with the windmill that switches the sluice by itself', nl: 'Veld 86, met de molen die zelf de sluis omzet' } },
      { id: 'map', alt: { en: 'The tulip map with finished fields, a windmill, a cow, a farm and a balloon', nl: 'De bollenkaart met gehaalde velden, een molen, een koe, een boerderij en een ballon' } },
      { id: 'night', alt: { en: 'Field 36 at night, with the swan as a boat', nl: 'Veld 36 in het nachtdecor, met de zwaan als boot' } },
    ],
    fair: {
      free: {
        en: ['Every field can be won without helpers', 'Works offline, with no timer and no lives that run out', 'Never an ad during a field or after you lose', 'No surprise boxes'],
        nl: ['Elk veld is zonder hulpjes te winnen', 'Werkt zonder internet, zonder klok en zonder levens die opraken', 'Nooit reclame tijdens een veld of nadat je verliest', 'Geen kisten met een verrassing'],
      },
      buy: {
        en: 'Tulip Tide is free. You can buy Guldens, a starter pack and a bloom pass, but everything in the game can be earned without paying. The bloom pass is a one-time purchase, not a subscription.',
        nl: 'Tulip Tide is gratis. Je kunt Guldens, een starterspakket en een bloeipas kopen, maar alles in het spel is ook zonder geld te halen. De bloeipas is een eenmalige aankoop, geen abonnement.',
      },
      ads: {
        en: 'Buy anything and the ads between fields are gone.',
        nl: 'Wie iets koopt, ziet geen reclame meer tussen de velden.',
      },
    },
    faq: [
      {
        q: { en: 'What does the sluice do?', nl: 'Wat doet de sluis?' },
        a: {
          en: 'When a strip is fully in bloom, the ditch beside it fills up. Open the sluice and your boats sail straight through the field. Around or through: you choose for every boat.',
          nl: 'Bloeit een strook helemaal, dan loopt de sloot ernaast vol. Zet de sluis open en je bootjes varen dwars door het veld. Rondom of erdoor: per bootje kies je zelf.',
        },
      },
      {
        q: { en: 'Do I have to play every day?', nl: 'Moet ik elke dag spelen?' },
        a: {
          en: 'No. There is a different field every day, with its own reward, but skipping a day costs you nothing.',
          nl: 'Nee. Elke dag is er een ander veld, met een eigen beloning, maar een dag overslaan kost je niets.',
        },
      },
      {
        q: { en: 'How do I restore a purchase?', nl: 'Hoe herstel ik een aankoop?' },
        a: {
          en: 'Tap “Restore purchases”. You will find it in the shop and in Settings. The starter pack and No ads come back; Guldens and a bloom pass only exist on your device. Use the same Apple Account you bought it with.',
          nl: 'Tik op “Aankopen herstellen”. Dat staat in de winkel en in de instellingen. Het starterspakket en Zonder reclame komen terug; Guldens en een bloeipas staan alleen op je toestel. Gebruik hetzelfde Apple-account als waarmee je kocht.',
        },
      },
    ],
  },
  {
    id: 'smashstead',
    name: 'Smashstead',
    status: 'soon',
    storeUrl: null,
    demo: null,
    privacyId: 'smashstead',
    genre: { en: 'Demolition and building', nl: 'Slopen en bouwen' },
    schemaGenre: 'Puzzle',
    subtitle: { en: 'Wreck gray, build it bright', nl: 'Sloop grijs, bouw iets moois' },
    action: {
      en: 'Swing a heavy wrecking ball, hit the weak spot and watch the whole building come down.',
      nl: 'Zwaai een zware sloopkogel, raak de zwakke plek en zie het hele gebouw omlaag komen.',
    },
    description: {
      en: 'A heavy ball, a long cable and a gray building that has to go. Bring it down, then build your own cheerful neighborhood on the same lot.',
      nl: 'Een zware kogel, een lange kabel en een grijs gebouw dat weg mag. Haal het neer en bouw op dezelfde plek je eigen vrolijke wijk.',
    },
    theme: '#c8c5bd',
    heroAlt: {
      en: 'Gameplay: a wrecking ball swings from a yellow crane and a gray tower topples over, next to a house with a red roof.',
      nl: 'Spelbeeld: een sloopkogel zwaait aan een gele kraan en een grijze toren valt om, naast een huis met een rood dak.',
    },
    clips: [
      {
        id: 'chimney',
        title: { en: 'Hit the spot that holds it up', nl: 'Raak de plek die alles draagt' },
        text: {
          en: 'Swipe, let the ball swing and take out one column. Wood, brick, concrete, glass and steel each break in their own way. But mind the baker next door.',
          nl: 'Veeg, laat de kogel zwaaien en tik één kolom weg. Hout, baksteen, beton, glas en staal breken elk op hun eigen manier. Maar pas op voor de bakker ernaast.',
        },
      },
      {
        id: 'town',
        title: { en: 'Build it bright', nl: 'Bouw iets vrolijks' },
        text: {
          en: 'The rubble gives you Bricks. Put a house, a bakery, a park or a windmill on every empty lot, and pick the colors of the walls, the roof and the door.',
          nl: 'Het puin levert Stenen op. Zet op elke lege kavel een huis, een bakkerij, een park of een molen, en kies zelf de kleuren van muur, dak en deur.',
        },
      },
      {
        id: 'then',
        title: { en: 'Slide between then and now', nl: 'Schuif tussen toen en nu' },
        text: {
          en: 'On the left the gray ruins you started with, on the right what you made of them.',
          nl: 'Links de grijze puinhopen waarmee je begon, rechts wat je ervan hebt gemaakt.',
        },
      },
    ],
    upright: { height: 1748 },
    shots: [
      { id: 'tower', alt: { en: 'The wrecking ball has hit a tower, which leans over in a cloud of dust', nl: 'De sloopkogel heeft een toren geraakt, die scheef zakt in een stofwolk' } },
      { id: 'district', alt: { en: 'A neighborhood from above, full of houses, shops and parks in bright colors', nl: 'Een wijk van boven, vol huizen, winkels en parkjes in vrolijke kleuren' } },
      { id: 'fall', alt: { en: 'Two chimneys, and the ball hits the first one at its foot', nl: 'Twee schoorstenen, en de kogel raakt de eerste bij de voet' } },
      { id: 'before', alt: { en: 'The same neighborhood then and now, with a slider in the middle', nl: 'Dezelfde wijk toen en nu, met een schuif in het midden' } },
      { id: 'fair', alt: { en: 'An old Ferris wheel at the fairground has collapsed into a pile of planks', nl: 'Een oud reuzenrad op de kermis is ingestort tot een berg planken' } },
    ],
    fair: {
      free: {
        en: [
          'Works offline, no lives that run out',
          'No surprise boxes: you always see what you buy',
          'Ads never start by themselves during a job or after you lose',
          'Larger text and less motion, if you like',
        ],
        nl: [
          'Werkt zonder internet, geen levens die opraken',
          'Geen verrassingsdozen: je ziet altijd wat je koopt',
          'Reclame start nooit vanzelf tijdens een klus of nadat je verliest',
          'Grotere tekst en minder beweging als je wilt',
        ],
      },
      buy: {
        en: 'Smashstead is free. You can buy Golden Bolts, a starter pack and four building sets. Every building and every look can also be earned without paying. Money never buys diesel, tools or a heavier ball.',
        nl: 'Smashstead is gratis. Je kunt Gouden Bouten, een starterspakket en vier bouwsets kopen. Alle gebouwen en al het uiterlijk zijn ook zonder geld te krijgen. Met geld koop je nooit diesel, gereedschap of een zwaardere kogel.',
      },
      ads: {
        en: 'Buy anything and the ads between jobs are gone.',
        nl: 'Wie iets koopt, ziet geen reclame meer tussen de klussen.',
      },
    },
    faq: [
      {
        q: { en: 'What happens if I hit the neighbors?', nl: 'Wat gebeurt er als ik de buren raak?' },
        a: {
          en: 'Then it costs you a star. So look first at which way the building will fall.',
          nl: 'Dan kost het je een ster. Kijk dus eerst welke kant het gebouw op valt.',
        },
      },
      {
        q: { en: 'How do I restore a purchase?', nl: 'Hoe herstel ik een aankoop?' },
        a: {
          en: 'Tap “Restore purchases”. You will find it at the bottom of the shop. Use the same Apple Account you bought it with.',
          nl: 'Tik op “Aankopen herstellen”. Dat staat onderaan de winkel. Gebruik hetzelfde Apple-account als waarmee je kocht.',
        },
      },
    ],
  },
  {
    id: 'shore-up',
    name: 'Shore Up',
    status: 'soon',
    storeUrl: null,
    demo: null,
    privacyId: 'shoreup',
    genre: { en: 'Sand and water', nl: 'Zand en water' },
    schemaGenre: 'Puzzle',
    subtitle: { en: 'Save your sandcastle', nl: 'Red je zandkasteel van het tij' },
    action: {
      en: 'Swipe channels and dams in the sand and steer the water, while the tide comes in toward your castle.',
      nl: 'Veeg geulen en dammen in het zand en stuur het water, terwijl de vloed op je kasteel afkomt.',
    },
    description: {
      en: 'A sandcastle, a beach and a rising tide. Dig with your finger, pile up a dam and send the water where you want it. It really flows, so it takes every gap you leave.',
      nl: 'Een zandkasteel, een strand en de vloed die opkomt. Graaf met je vinger, maak een dam en stuur het water waar jij het wilt. Het stroomt echt, dus het vindt elk gaatje.',
    },
    theme: '#ebd3a0',
    heroAlt: {
      en: 'Gameplay: a wave rolls up the beach, breaks on a dam of sand and fills the channel around the castle.',
      nl: 'Spelbeeld: een golf rolt het strand op, breekt op een dam van zand en vult de geul rond het kasteel.',
    },
    clips: [
      {
        id: 'dig',
        title: { en: 'Your finger is the spade', nl: 'Je vinger is de schep' },
        text: {
          en: 'Swipe a channel to the sea and the next wave runs in by itself. The sand you dig up stays on the beach: use it for your dam.',
          nl: 'Veeg een geul naar zee en de volgende golf loopt er vanzelf in. Het zand dat je uitgraaft blijft op het strand: maak er je dam van.',
        },
      },
      {
        id: 'duck',
        title: { en: 'Not every job is a dam', nl: 'Niet alles is een dam' },
        text: {
          en: 'Let a rubber duck float to the sea, bring water to a starfish on dry sand, or put a moat around your castle.',
          nl: 'Laat een badeend naar zee drijven, breng water naar een zeester op het droge, of leg een gracht om je kasteel.',
        },
      },
      {
        id: 'castle',
        title: { en: 'A castle that keeps growing', nl: 'Een kasteel dat blijft groeien' },
        text: {
          en: 'Every tide you hold back brings you shells. Use them for towers, walls and a gate for your own castle.',
          nl: 'Elk getij dat je tegenhoudt levert schelpen op. Daarmee zet je torens, muren en een poort op je eigen kasteel.',
        },
      },
    ],
    upright: { height: 1748 },
    shots: [
      { id: 'dam', alt: { en: 'The sea is in, but the dam holds and the castle is still dry', nl: 'De zee is op, maar de dam houdt en het kasteel staat nog droog' } },
      { id: 'float', alt: { en: 'A rubber duck floats through a freshly dug channel toward the sea', nl: 'Een badeend drijft door een vers gegraven geul naar zee' } },
      { id: 'pool', alt: { en: 'A starfish in a channel full of seawater, beside the castle', nl: 'Een zeester in een geul vol zeewater, naast het kasteel' } },
      { id: 'ice', alt: { en: 'A beach of black sand in the evening, with ice floes in the water', nl: 'Een strand van zwart zand in de avond, met ijsschotsen in het water' } },
      { id: 'beach', alt: { en: 'Your own beach with the castle, a crab and the beach hut', nl: 'Je eigen strand met het kasteel, een krab en het strandhuisje' } },
    ],
    fair: {
      free: {
        en: [
          'Works offline, no lives that run out',
          'No surprise boxes: you always see what you buy',
          'Ads never start by themselves during a tide or after you lose',
          'Larger text, if you like',
        ],
        nl: [
          'Werkt zonder internet, geen levens die opraken',
          'Geen verrassingsdozen: je ziet altijd wat je koopt',
          'Reclame start nooit vanzelf tijdens een getij of nadat je verliest',
          'Grotere tekst als je wilt',
        ],
      },
      buy: {
        en: 'Shore Up is free. You can buy five castle sets, a starter pack, the Summer Pass and Pearls. Everything for sale is for looks: money never gives you stronger sand, a lower wave or a helper.',
        nl: 'Shore Up is gratis. Je kunt vijf kasteelsets, een starterspakket, de Zomerpas en Parels kopen. Alles wat te koop is, is voor de sier: geld geeft je nooit sterker zand, een lagere golf of een hulpje.',
      },
      ads: {
        en: 'Buy anything and the ads between tides are gone. If you only bought Pearls, they are gone on that device.',
        nl: 'Wie iets koopt, ziet geen reclame meer tussen de getijden. Kocht je alleen Parels, dan geldt dat op dat toestel.',
      },
    },
    faq: [
      {
        q: { en: 'Why does my dam slide away?', nl: 'Waarom zakt mijn dam weg?' },
        a: {
          en: 'Dry sand slides, wet sand holds. So build with the dark sand near the sea, and mend your dam between two waves.',
          nl: 'Droog zand glijdt, nat zand houdt. Bouw dus met het donkere zand bij de zee, en herstel je dam tussen twee golven door.',
        },
      },
      {
        q: { en: 'How do I restore a purchase?', nl: 'Hoe herstel ik een aankoop?' },
        a: {
          en: 'Tap “Restore purchases”. You will find it at the bottom of the shop and in Settings. Pearls only exist on your device, so they do not come back. Use the same Apple Account you bought it with.',
          nl: 'Tik op “Aankopen herstellen”. Dat staat onderaan de winkel en in de instellingen. Parels staan alleen op je toestel en komen dus niet terug. Gebruik hetzelfde Apple-account als waarmee je kocht.',
        },
      },
    ],
  },
  {
    id: 'galeglass',
    name: 'Galeglass',
    status: 'soon',
    storeUrl: null,
    demo: null,
    privacyId: 'galeglass',
    genre: { en: 'Lighthouse in a storm', nl: 'Vuurtoren in de storm' },
    schemaGenre: 'Strategy',
    subtitle: { en: 'Lighthouse in the storm', nl: 'Vuurtoren in de storm' },
    action: {
      en: 'Point the light of your lighthouse at the ships and guide them past the rocks, in a storm that grows every hour.',
      nl: 'Richt het licht van je vuurtoren op de schepen en loods ze langs de rotsen, in een storm die elk uur zwaarder wordt.',
    },
    description: {
      en: 'Night, a storm and ships that have lost their way. Whoever catches your light knows the way to the harbor again. How long can you keep the light on?',
      nl: 'Nacht, storm en schepen die de weg kwijt zijn. Wie jouw licht vangt, weet weer waar de haven is. Hoe lang houd jij het licht aan?',
    },
    theme: '#0b1b2b',
    heroAlt: {
      en: 'Gameplay: the beam of a lighthouse sweeps over a dark sea with ships and rocks, and turns from white to red and green.',
      nl: 'Spelbeeld: het licht van een vuurtoren strijkt over een donkere zee met schepen en rotsen, en kleurt van wit naar rood en groen.',
    },
    clips: [
      {
        id: 'light',
        title: { en: 'You steer the light', nl: 'Jij stuurt het licht' },
        text: {
          en: 'The lamp turns by itself until you put your finger on the sea. Then the light goes where you point, straight to the ship that needs you most.',
          nl: 'De lamp draait vanzelf, tot jij je vinger op de zee legt. Dan gaat het licht waar jij wijst, naar het schip dat je het hardst nodig heeft.',
        },
      },
      {
        id: 'glass',
        title: { en: 'Red is wait, green is go', nl: 'Rood is wachten, groen is gaan' },
        text: {
          en: 'Slide colored glass in front of the lamp. In red light a ship waits, in green light it sails at full speed. White shows the way.',
          nl: 'Schuif gekleurd glas voor de lamp. In rood licht wacht een schip, in groen licht vaart het op volle kracht. Wit wijst de weg.',
        },
      },
      {
        id: 'storm',
        title: { en: 'Every hour it blows harder', nl: 'Elk uur waait het harder' },
        text: {
          en: 'Ships that make it in bring Cargo. Use it to make your light wider, brighter and faster, before the next gust. And if a ship is lost, the crew is always saved.',
          nl: 'Schepen die binnenkomen brengen Vracht. Daarmee maak je je licht breder, feller en sneller, voor de volgende vlaag. Vergaat er toch een schip, dan wordt de bemanning altijd gered.',
        },
      },
    ],
    upright: { height: 1748 },
    shots: [
      { id: 'steer', alt: { en: 'The white beam of the lighthouse shows two ships the way between the rocks', nl: 'De witte lichtbundel van de vuurtoren wijst twee schepen de weg tussen de rotsen' } },
      { id: 'wait', alt: { en: 'Red light on the sea: the ships in the beam wait', nl: 'Rood licht over zee: de schepen in de bundel wachten' } },
      { id: 'go', alt: { en: 'Green light on the sea: the ships sail at full speed', nl: 'Groen licht over zee: de schepen varen op volle kracht' } },
      { id: 'flash', alt: { en: 'Lightning lights up the whole sea, with ships close to the harbor', nl: 'Een bliksemflits verlicht de hele zee, met schepen vlak voor de haven' } },
      { id: 'lens', alt: { en: 'The lamp room, where you put prisms in your own lens', nl: 'De lampkamer, waar je prisma’s in je eigen lens zet' } },
    ],
    fair: {
      free: {
        en: [
          'Works offline, no energy that runs out',
          'No surprise boxes',
          'Never an ad during a night',
          'If your phone closes the game, your night still counts',
        ],
        nl: [
          'Werkt zonder internet, geen energie die opraakt',
          'Geen verrassingsdozen',
          'Nooit reclame tijdens een nacht',
          'Sluit je telefoon het spel, dan telt je nacht toch mee',
        ],
      },
      buy: {
        en: 'Galeglass is free. You can buy a starter pack, double Brass, a version without ads and new looks. Everything you need to get further is earned by playing.',
        nl: 'Galeglass is gratis. Je kunt een starterspakket, dubbel Messing, een versie zonder reclame en ander uiterlijk kopen. Alles wat je nodig hebt om verder te komen, verdien je door te spelen.',
      },
      ads: {
        en: 'Any purchase removes the ads between nights.',
        nl: 'Elke aankoop haalt de reclame tussen de nachten weg.',
      },
    },
    faq: [
      {
        q: { en: 'Do I have to steer the light all the time?', nl: 'Moet ik het licht steeds zelf sturen?' },
        a: {
          en: 'No. When you let go, the lamp turns by itself and keeps showing the way in white. Red and green only work while you are steering.',
          nl: 'Nee. Laat je los, dan draait de lamp vanzelf en wijst hij in het wit de weg. Rood en groen werken alleen terwijl jij stuurt.',
        },
      },
      {
        q: { en: 'How do I restore a purchase?', nl: 'Hoe herstel ik een aankoop?' },
        a: {
          en: 'Tap “Restore purchases”. You will find it at the bottom of the shop. Use the same Apple Account you bought it with.',
          nl: 'Tik op “Aankopen herstellen”. Dat staat onderaan de winkel. Gebruik hetzelfde Apple-account als waarmee je kocht.',
        },
      },
    ],
  },
  {
    id: 'delft-slide',
    name: 'Delft Slide',
    status: 'dev',
    demo: null,
    genre: { en: 'Sliding puzzle', nl: 'Schuifpuzzel' },
    schemaGenre: 'Puzzle',
    subtitle: { en: 'Slide the tiles, fix up the house', nl: 'Schuif de tegels, knap het huis op' },
    action: {
      en: 'Slide every piece out through the door in its own color, and use your stars to fix up an old canal house.',
      nl: 'Schuif elk stuk door de deur in zijn eigen kleur, en knap met je sterren een oud grachtenpand op.',
    },
    description: {
      en: 'A wooden floor full of painted tiles, and a door for every color. Clear the board, win a star and use it to do up a worn-out canal house, room by room.',
      nl: 'Een houten vloer vol beschilderde tegels, en voor elke kleur een deur. Maak het bord leeg, win een ster en knap daarmee een versleten grachtenpand op, kamer voor kamer.',
    },
    theme: '#f7f1e6',
    heroAlt: {
      en: 'Gameplay: pieces made of painted tiles slide across a board on a wooden floor and leave through doors in their own color.',
      nl: 'Spelbeeld: stukken van beschilderde tegels schuiven over een bord op een houten vloer en gaan door deuren in hun eigen kleur naar buiten.',
    },
    clips: [
      {
        id: 'door',
        title: { en: 'Every color has its own door', nl: 'Elke kleur heeft een eigen deur' },
        text: {
          en: 'Tulips go out through the red door, ships through the teal one. If something is in the way, slide it aside first. Clear pieces one right after the other and you get a combo.',
          nl: 'Tulpen gaan door de rode deur, schepen door de blauwgroene. Ligt er iets in de weg, schuif dat dan eerst opzij. Snel achter elkaar geeft een combo.',
        },
      },
      {
        id: 'key',
        title: { en: 'First the key, then the lock', nl: 'Eerst de sleutel, dan het slot' },
        text: {
          en: 'Some pieces are locked until the key has left the board. Others are frozen, or only move the way their arrow points.',
          nl: 'Sommige stukken zitten op slot tot de sleutel naar buiten is. Andere zitten vast in het ijs, of kunnen alleen de kant van hun pijl op.',
        },
      },
      {
        id: 'house',
        title: { en: 'From ruin to canal house', nl: 'Van bouwval tot grachtenpand' },
        text: {
          en: 'Hanna has inherited her aunt’s old house. With the stars you win, you open the shutters, light the fire and put the sofa back by the window.',
          nl: 'Hanna erfde het oude huis van haar tante. Met de sterren die je wint, gaan de luiken open, brandt de haard weer en komt de bank bij het raam.',
        },
      },
    ],
    upright: { height: 1748 },
    shots: [
      { id: 'board', alt: { en: 'A full board: pieces with tulips, windmills and birds, and a colored door on every side', nl: 'Een vol bord: stukken met tulpen, molens en vogels, en aan elke kant een gekleurde deur' } },
      { id: 'room', alt: { en: 'The living room on the canal, with a fire, a sofa and Hanna, Sem and the dog', nl: 'De woonkamer aan de gracht, met een haard, een bank en Hanna, Sem en de hond' } },
      { id: 'ice', alt: { en: 'Two pieces are stuck in the ice; a number shows how many pieces have to go first', nl: 'Twee stukken zitten vast in het ijs; een getal zegt hoeveel stukken er eerst weg moeten' } },
      { id: 'front', alt: { en: 'The front of the canal house with new windows, flower boxes and a blue door', nl: 'De gevel van het grachtenpand met nieuwe ramen, bloembakken en een blauwe deur' } },
      { id: 'lock', alt: { en: 'A hard level with a key, locked pieces and doors that are still closed', nl: 'Een lastig level met een sleutel, stukken op slot en deuren die nog dicht zijn' } },
    ],
    faq: [
      {
        q: { en: 'Is there a time limit?', nl: 'Speel je tegen de klok?' },
        a: {
          en: 'Yes, every level has an hourglass. It only starts at your first move, so take a good look first. A piece you slide aside can always go back.',
          nl: 'Ja, elk level heeft een zandloper. Die gaat pas lopen bij je eerste zet, dus kijk eerst rustig rond. Een stuk dat je opzij schuift, kan ook altijd weer terug.',
        },
      },
      {
        q: { en: 'When can I play it?', nl: 'Wanneer kan ik het spelen?' },
        a: {
          en: 'We do not know yet. We are still making Delft Slide. When it is ready, you will read it here.',
          nl: 'Dat weten we nog niet. We zijn Delft Slide nog aan het maken. Is het af, dan lees je het hier.',
        },
      },
    ],
  },
  {
    id: 'slipmile',
    name: 'Slipmile',
    status: 'dev',
    demo: null,
    genre: { en: 'Endless drive', nl: 'Eindeloze autorit' },
    schemaGenre: 'Racing',
    subtitle: { en: 'Slipstream across world cities', nl: 'Slipstream door wereldsteden' },
    action: {
      en: 'Sit in the slipstream of the car in front, swing out at the last moment and shoot past.',
      nl: 'Hang in de slipstream van je voorganger, zwenk op het laatste moment uit en schiet erlangs.',
    },
    description: {
      en: 'One road, heavy traffic and your car. Drive through six world cities, from Hong Kong in the rain to Sydney, and build your own car in the garage. How far can you go?',
      nl: 'Eén weg, druk verkeer en jouw auto. Rijd door zes wereldsteden, van Hongkong in de regen tot Sydney, en bouw in de garage je eigen auto. Hoe ver kom je?',
    },
    theme: '#06080d',
    heroAlt: {
      en: 'Gameplay: a silver sports car swings out from behind other cars on a wet street in Hong Kong, between neon signs.',
      nl: 'Spelbeeld: een zilveren sportwagen zwenkt achter andere auto’s vandaan op een natte straat in Hongkong, tussen neonborden.',
    },
    clips: [
      {
        id: 'sling',
        title: { en: 'Slipstream, then sling', nl: 'Slipstream, dan slinger' },
        text: {
          en: 'Right behind another car you pick up speed. Swing out at the last moment and you get points, a burst of speed and more Flow. Chain your slings and your score counts up to eight times.',
          nl: 'Vlak achter een ander loopt je vaart op. Zwenk op het laatste moment uit en je krijgt punten, een stoot vaart en meer Flow. Rijg je slingers aan elkaar, dan tellen je punten tot acht keer.',
        },
      },
      {
        id: 'cities',
        title: { en: 'Six cities, each its own', nl: 'Zes steden, elk anders' },
        text: {
          en: 'Every city has its own light, its own weather and its own traffic. It gets busier as you go, but there is always a way through.',
          nl: 'Elke stad heeft eigen licht, eigen weer en eigen verkeer. Het wordt steeds drukker, maar er is altijd een weg door.',
        },
      },
      {
        id: 'garage',
        title: { en: 'Your own garage', nl: 'Je eigen garage' },
        text: {
          en: 'Six original cars, from hot hatch to electric hypercar. Tune engine, grip, brakes and aero, and choose the paint, the rims, the wing and more.',
          nl: 'Zes eigen auto’s, van hete hatchback tot elektrische hypercar. Stel motor, grip, remmen en aerodynamica af, en kies lak, velgen, vleugel en meer.',
        },
      },
    ],
    upright: { height: 1748 },
    shots: [
      { id: 'night', alt: { en: 'A wet street in Hong Kong at night, with neon signs mirrored in the road', nl: 'Een natte straat in Hongkong bij nacht, met neonborden die in de weg spiegelen' } },
      { id: 'paris', alt: { en: 'Driving through Paris, between tall houses with balconies', nl: 'Rijden door Parijs, tussen hoge huizen met balkons' } },
      { id: 'newyork', alt: { en: 'Busy traffic between the tall buildings of New York in the evening sun', nl: 'Druk verkeer tussen de hoge gebouwen van New York in de avondzon' } },
      { id: 'garage', alt: { en: 'The garage, with a sports car and the parts you can choose', nl: 'De garage, met een sportwagen en de onderdelen die je kunt kiezen' } },
      { id: 'home', alt: { en: 'The start screen with a hot hatch in Marrakech and the six cities below', nl: 'Het beginscherm met een hatchback in Marrakech en de zes steden eronder' } },
    ],
    route: {
      title: { en: 'Around the world', nl: 'De wereld rond' },
      stops: { en: ['Hong Kong', 'Paris', 'New York', 'Rio', 'Marrakech', 'Sydney'], nl: ['Hongkong', 'Parijs', 'New York', 'Rio', 'Marrakech', 'Sydney'] },
    },
    faq: [
      {
        q: { en: 'How do I steer?', nl: 'Hoe stuur ik?' },
        a: {
          en: 'With one thumb. You always drive forward, so you only choose your lane. The real game is behind the car in front of you.',
          nl: 'Met één duim. Je rijdt altijd vooruit, dus je kiest alleen je strook. Het echte spel zit achter de auto voor je.',
        },
      },
      {
        q: { en: 'When can I play it?', nl: 'Wanneer kan ik het spelen?' },
        a: {
          en: 'We do not know yet. We are still making Slipmile. When it is ready, you will read it here.',
          nl: 'Dat weten we nog niet. We zijn Slipmile nog aan het maken. Is het af, dan lees je het hier.',
        },
      },
    ],
  },
];

/** Spellen in de maak zonder eigen pagina: alleen een naam en één zin, in de mist. Leeg mag ook. */
export const UPCOMING: { name: string; text: T }[] = [];
