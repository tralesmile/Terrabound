/** Spore puffer: a veined bulb on splayed leaf roots with glowing pores. 16x13; the eye pores face right. */
const BULB = [
  '      oooo',
  '     oVvvVo',
  '    oodoodoo',
  '   odddccccco',
  '  oddcccccccco',
  ' oddccVccccvcco',
  ' odcccccccccceo',
  ' occvcccCcccceo',
  ' occccCCCccccCo',
  '  oCccCCCCccCo',
];
export const PUFFER_ROWS: string[][] = [
  [...BULB, '   ooCCCCCCoo', ' ohhhooooohhhho', 'ohHHho   ohHHHho'],
  [...BULB.map((r, i) => (i === 1 ? '     ovVVvo' : r)), '   ooCCCCCCoo', ' ohhhooooohhhho', 'ohHHho   ohHHHho'],
];
