/** Frost siphon: a floating ice lantern with a glowing core, side fins and hanging icicles. 16x12. */
const TOP = [
  '       oo',
  '      oddo',
  '     oddcco',
  '  ooodccccooo',
  ' ohodccvvcccoho',
  'ohHodcvVVveeoHo',
  '  oocccvvccCoo',
  '    occcccCCCo',
  '     oCCCCCCo',
];
export const SIPHON_ROWS: string[][] = [
  [...TOP, '      ohoohHo', '      oHo oho', '       o   o'],
  [...TOP.map((r, i) => (i === 5 ? 'ohHodcvvvveeoHo' : r)), '      oHoohho', '       oHooHo', '        o  o'],
];
