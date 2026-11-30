/**
 * Surface wildlife (they were shrunken recolours of the crawler). All face right with an 'e' eye,
 * 16 px wide; colours come from each kind's remap in ENEMY_LOOKS. Pure data.
 */
const frames = (body: string[], ...legs: string[][]): string[][] => legs.map((l) => [...body, ...l]);

/** Scrap hare: tall ears, round haunch, white scut. 16x11. */
const HARE_BODY = [
  '          o  o',
  '         odoodo',
  '         ocooco',
  '         ocoCco',
  '         occcco',
  '    ooooocccceo',
  '  oocccccccccdo',
  ' ohccccccccddo',
  ' ohcCCccccddo',
];
export const HARE_ROWS: string[][] = frames(HARE_BODY, ['  oCCCoo oCCo', '  ooooo   ooo'], ['  oCCo   oCCo', ' oooo     oooo']);

/** Moss hog: a heavy low barrel with a mossy back, tusk and snout. 16x12. */
const HOG_BODY = [
  '     oooooo',
  '   oodhddhdoo',
  '  oddddddddddoo',
  ' odhdccddcdccoo',
  ' occcccccccccco',
  'oocccccccccceco',
  'ooccccccccccccoo',
  ' occCcccccchcCCo',
  ' oCCCCCCCCCCohoo',
  '  oCCCCCCCCoo',
];
export const HOG_ROWS: string[][] = frames(HOG_BODY, ['  oCo oCo oCo', '  ooo ooo ooo'], ['   oCooCo oCo', '   oooooo ooo']);

/** Frost goat: shaggy, with swept-back horns, a beard and thin legs. 16x13. */
const GOAT_BODY = [
  '       hhhh',
  '      hh  hh',
  '          ohhoo',
  '         occchco',
  '         occceco',
  '         occccdo',
  '  oo     occcooh',
  ' odooooooocco hh',
  ' oddddddddcco h',
  '  occccccccco',
  '  oCcCcCcCcCo',
];
export const GOAT_ROWS: string[][] = frames(GOAT_BODY, ['   oCo    oCo', '   oo     oo'], ['    oCo  oCo', '    oo   oo']);

/** Ash skink: long and flat, ember stripes down a curling tail. 16x7. */
const SKINK_BODY = [
  '            ooo',
  'oo     oooooceco',
  'odo  oodcdcdccco',
  ' odoodccccccchoo',
  '  ocdCCCCCCCCo',
];
export const SKINK_ROWS: string[][] = frames(SKINK_BODY, ['   oCo    oCo', '  oo      oo'], ['    oCo  oCo', '     oo   oo']);
