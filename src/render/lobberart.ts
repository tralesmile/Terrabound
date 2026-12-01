/** Slag lobber: a squat cinder pot on stubby legs with a raised crater mouth. 16x12; the eye faces right. */
const BODY = [
  '      oVVVo',
  '     ovvvvvo',
  '      odddo',
  '    ooocccooo',
  '   odddccccccco',
  '  oddcccccccceo',
  '  odcccvcccccco',
  '  occccCvCccccCo',
  '  oCccccCvcccCCo',
  '   oCCCCCCCCCCo',
];
export const LOBBER_ROWS: string[][] = [
  [...BODY, '   ohHooooohHo', '  ohHo    ohHo'],
  [...BODY.map((r, i) => (i === 0 ? '      ovVvo' : r)), '   ohHooooohHo', '   ohHo  ohHo'],
];
