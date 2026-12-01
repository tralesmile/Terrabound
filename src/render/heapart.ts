/**
 * Scrap heap and its loose bolts (split.ts). The heap's zig-zag seam of light is the tell that it comes
 * apart. Both face right with an 'e' eye; colours come from ENEMY_LOOKS. Pure data.
 */
const HEAP_BODY = [
  '     oo   oHo',
  '    ohHoooohHo',
  '   oohhddvddHoo',
  '  oddddcvccddddo',
  ' odccccccvcccccdo',
  ' ohHcCccvccceeceo',
  'odhhccccvcccEeoco',
  'occCCcccCvCcccCCo',
  'oCCoHHoCvCCoHhoCo',
  'oCCoooCCCvCCooCCo',
  ' oCCCCCCCCCCCCCo',
].map((r) => r.slice(0, 16));

export const HEAP_ROWS: string[][] = [
  [...HEAP_BODY, '  oCCo    oCCo', '  oooo    oooo'],
  [...HEAP_BODY, '   oCCo  oCCo', '   oooo  oooo'],
];

const BOLT_BODY = ['      oooo', '     oddhho', '    odcccchoo', '    occceceHho', '    oCcccccooo', '     oCCCCo'];

export const BOLT_ROWS: string[][] = [
  [...BOLT_BODY, '    oo o  oo', '   oo      oo'],
  [...BOLT_BODY, '     oooo o', '     o  o o'],
];
