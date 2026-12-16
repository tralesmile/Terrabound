/**
 * Enemy pattern teaching (P12-A): the first wild enemy of each kind a save ever meets is a "teacher".
 * When it first comes into view the HUD names its pattern in one line, and its first touch is harmless
 * (a soft shove, no damage), so the player learns the move before it can hurt. Pure, no DOM, no randomness.
 */
import { ENEMIES, type Enemy, type EnemyKind } from './enemies';

/** One short line per kind: what it does and how to beat it (max two lines on a phone). */
export const TEACH: Record<EnemyKind, string> = {
  crawler: 'Scrap crawler: patrols, charges when level with you. Jump it or strike first.',
  mimic: 'Mimic chest: a chest whose lid breathes. It gapes, then leaps. Strike first.',
  heap: 'Scrap heap: falls into two loose bolts. Finish it with a blast instead.',
  bolt: 'Loose bolt: tumbles out harmless, then scurries. One hit ends it.',
  snatcher: 'Scrap snatcher: crouches, then grabs. Jump it, or chase it to win scrap back.',
  lodestone: 'Lodestone crab: its ring eats your bolts. Use the blade, a bomb, or wait it out.',
  howler: 'Rime howler: jump the frost wedge, or step behind it while it blows.',
  skitter: 'Cinder skitter: hit it as it rears, or jump the embers it leaves.',
  tender: 'Prism tender: its beam armours a friend. Break the tender first.',
  siphon: 'Frost siphon: drains battery. Block or flee its thread, or kill it to refund.',
  lobber: 'Slag lobber: a ring marks where its glob lands. Step off it, or rush in close.',
  snare: 'Snare bloom: leave the amber ring or it drags you in. Hit it to break free.',
  sandworm: 'Sandworm: it lunges where the sand bulges. Stand on rock and it lands helpless.',
  eel: 'Sluice eel: it coils, then darts straight. Drain the hall and it is helpless.',
  drifter: 'Rivet drifter: it aims, then shoves straight. No core, no flight.',
  husk: 'Bloom husk: the growth heals it. Draw it onto bare rock first.',
  capling: 'Capling: springs high off spore caps. Watch the caps above you, not the floor.',
  puffer: 'Spore puffer: swells, then breathes a cloud. Back off, or shoot it from outside.',
  nest: 'Scrap nest: swells, then spits gnats. Break the nest and the swarm drops.',
  gnat: 'Rust gnat: weak alone, bad in a swarm. Find the nest and break it.',
  flyer: 'Drone wisp: floats straight at you. Shoot it or swing as it closes in.',
  vine: 'Vine stalker: fast jungle runner. Hit it, step back, hit again.',
  mite: 'Shard mite: crouches, then leaps. Step away when it crouches.',
  ember: 'Ember wisp: quick and fiery. Keep moving and shoot it down.',
  hog: 'Moss hog: harmless wildlife. Hunt it for prime meat.',
  goat: 'Frost goat: harmless wildlife. Hunt it for prime meat.',
  lizard: 'Ash skink: harmless wildlife. Fast and tiny.',
  hare: 'Scrap hare: harmless wildlife. Catch it for meat.',
  borer: 'Rock borer: tunnels toward you. Watch the dust. Walls you build stop it.',
  tick: 'Fuse tick: runs in and blows up. Strike it first or back off when it flashes.',
  sentry: 'Lens sentry: aims, locks, fires. Move when the line turns bright, or hide.',
  bulwark: 'Bulwark: its shield blocks hits. Jump over and strike its back.',
  lurker: 'Roof lurker: shakes, then drops. Step aside and strike while it is dazed.',
  leaper: 'Piston leaper: crouches, marks its landing. Step off, then hit it while dazed.',
  ram: 'Shard ram: paws, then charges straight. Jump it, or let a wall stop it.',
  hulk: 'Frost hulk: rears up, then slams the ground. Jump or back off when it rears.',
};

/** Tiles from the player at which a teacher counts as met (inside the usual camera view). */
export const TEACH_RANGE = 9;

/** Horizontal shove (tiles/s) from a teacher's harmless first touch; a real hit uses 8. */
export const TEACH_SHOVE = 5;

const KINDS = Object.keys(ENEMIES) as EnemyKind[];

/** Kinds already met, deduplicated, unknown ids dropped. Never throws. */
export function sanitizeMet(v: unknown): EnemyKind[] {
  if (!Array.isArray(v)) return [];
  const out: EnemyKind[] = [];
  for (const k of v.slice(0, 64)) if (typeof k === 'string' && (KINDS as string[]).includes(k) && !out.includes(k as EnemyKind)) out.push(k as EnemyKind);
  return out;
}

/** True when a freshly spawned wild enemy of `kind` should teach (the save has never met one). */
export function shouldTeach(met: readonly EnemyKind[], kind: EnemyKind): boolean {
  return !met.includes(kind) && !ENEMIES[kind].passive;
}

/** The nearest teacher of a kind not met yet within TEACH_RANGE of the player's feet, or null. */
export function firstMeet(met: readonly EnemyKind[], enemies: readonly Enemy[], px: number, py: number): Enemy | null {
  let best: Enemy | null = null;
  let bestD = TEACH_RANGE;
  for (const e of enemies) {
    if (!e.teach || e.raid || e.hp <= 0 || met.includes(e.kind)) continue;
    const d = Math.hypot(e.x - px, e.y - py);
    if (d <= bestD) {
      bestD = d;
      best = e;
    }
  }
  return best;
}
