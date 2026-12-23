/**
 * De pixelletters van het woordmerk: 5 hoog, aangevuld tot een heel alfabet met cijfers.
 * De letters van POLDERPIXELSTUDIO zijn gelijk aan die in het logo van de spellen.
 */
const G: Record<string, string> = {
  A: '#### #..# #### #..# #..#',
  B: '###. #..# ###. #..# ###.',
  C: '#### #... #... #... ####',
  D: '###. #..# #..# #..# ###.',
  E: '#### #... ###. #... ####',
  F: '#### #... ###. #... #...',
  G: '#### #... #.## #..# ####',
  H: '#..# #..# #### #..# #..#',
  I: '### .#. .#. .#. ###',
  J: '...# ...# ...# #..# ####',
  K: '#..# #.#. ##.. #.#. #..#',
  L: '#... #... #... #... ####',
  M: '#...# ##.## #.#.# #...# #...#',
  N: '#..# ##.# #.## #..# #..#',
  O: '#### #..# #..# #..# ####',
  P: '#### #..# #### #... #...',
  Q: '#### #..# #..# #.## ####',
  R: '###. #..# ###. #..# #..#',
  S: '#### #... #### ...# ####',
  T: '### .#. .#. .#. .#.',
  U: '#..# #..# #..# #..# ####',
  V: '#..# #..# #..# #.#. .#..',
  W: '#...# #...# #.#.# ##.## #...#',
  X: '#..# #..# .##. #..# #..#',
  Y: '#.# #.# ### .#. .#.',
  Z: '#### ...# .##. #... ####',
  '0': '#### #..# #..# #..# ####',
  '1': '##. .#. .#. .#. ###',
  '2': '#### ...# #### #... ####',
  '3': '#### ...# .### ...# ####',
  '4': '#..# #..# #### ...# ...#',
  '5': '#### #... #### ...# ####',
  '6': '#### #... #### #..# ####',
  '7': '#### ...# ..#. .#.. .#..',
  '8': '#### #..# #### #..# ####',
  '9': '#### #..# #### ...# ####',
  '.': '. . . . #',
  ',': '.. .. .. .# #.',
  '!': '# # # . #',
  '?': '#### ...# .### .... .#..',
  ':': '. # . # .',
  "'": '# # . . .',
  '’': '# # . . .',
  '-': '... ... ### ... ...',
  '&': '.##. #... .#.# #.#. .#.#',
  '/': '...# ..#. ..#. .#.. #...',
};

export interface PixelWord {
  text: string;
  width: number;
  cells: [number, number][];
}

/** Woord → vakjes op een raster van 5 hoog. */
export function pixelWord(text: string): PixelWord {
  const cells: [number, number][] = [];
  let x = 0;
  for (const ch of text.toUpperCase()) {
    const glyph = G[ch]?.split(' ');
    if (!glyph) throw new Error(`Geen pixelletter voor "${ch}"`);
    glyph.forEach((row, y) => {
      [...row].forEach((c, i) => {
        if (c === '#') cells.push([x + i, y]);
      });
    });
    x += (glyph[0]?.length ?? 0) + 1;
  }
  return { text, width: x - 1, cells };
}

/** Eén pad voor alle vakjes, met de fijne voeg van het woordmerk. */
export function pixelPath(cells: [number, number][], gap = 0.06): string {
  const s = +(1 - gap * 2).toFixed(2);
  return cells
    .map(([x, y]) => `M${+(x + gap).toFixed(2)} ${+(y + gap).toFixed(2)}h${s}v${s}h-${s}z`)
    .join('');
}

/** Het beeldmerk: molen van vier gele pixels met Pol in het midden. */
export const MARK = [
  [-1, -49],
  [19, -1],
  [-29, 19],
  [-49, -29],
] as const;
