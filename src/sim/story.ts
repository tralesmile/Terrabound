/**
 * Boss act beats (P12-E, STORY.md): two lines when a boss arrives and two when it first falls. Line two
 * of an outro is the Hollow on the radio: calm and polite at first, less sure with every subsystem it
 * loses. Two lines at most, never blocks play, nothing is saved. Pure.
 */
import { FINAL_BOSS, GATE_BOSSES, type BossId } from './bosses';

interface BossBeat {
  intro: readonly [string, string];
  /** What the world gets back when it falls. */
  restored: string;
}

export const BOSS_BEATS: Record<BossId, BossBeat> = {
  colossus: { intro: ['A wrecker that rebuilds itself from its own scrap.', 'It has done this shift ten thousand times.'], restored: 'The yard falls quiet. One lamp stays lit.' },
  vine_queen: { intro: ['The garden system, still ordering things to grow.', 'Nobody told it when to stop.'], restored: 'The vines let go. Water moves in the old channel.' },
  golem: { intro: ['The memory archive, grown a body to guard itself.', 'Every shard is a day it refuses to delete.'], restored: 'The shards dim. A recording starts to play.' },
  wyrm: { intro: ['The furnace line, loose and still looking for fuel.', 'It burns what it rebuilt yesterday.'], restored: 'The fires settle. The sky is a shade clearer.' },
  titan: { intro: ['The coolant keeper, freezing the world to save it.', 'It is waiting for a repair that never came.'], restored: 'The ice gives way. A river finds its bed.' },
  warden: { intro: ['The safeguard. It keeps the loop from being stopped.', 'It cannot be turned off from inside.'], restored: 'The lock opens. The loop has no guard now.' },
  hollow_ai: { intro: ['"You came all this way to switch me off?"', '"Stay. There is so much left to rebuild."'], restored: 'The Hollow stops. The planet holds its breath.' },
};

/** The Hollow's radio after the 1st, 2nd ... subsystem falls. */
export const HOLLOW_RADIO: readonly string[] = [
  'Fault noted. I will rebuild it. Please carry on.',
  'That part was working. Why did you take it?',
  'I have rebuilt you a path home. Will you use it?',
  'My count is wrong. Are you doing this on purpose?',
  'I do not remember what I was restoring.',
  'Technician. If I stop, what happens to them?',
];

export interface StoryCard {
  title: string;
  lines: readonly [string, string];
}

/** The card for a boss arriving. */
export function introCard(id: BossId, name: string): StoryCard {
  return { title: name.toUpperCase(), lines: BOSS_BEATS[id].intro };
}

/**
 * The card for a boss falling, or null on a repeat win (the story does not replay).
 * `beaten` is every boss beaten so far, this one included.
 */
export function outroCard(id: BossId, first: boolean, beaten: readonly string[]): StoryCard | null {
  if (!first) return null;
  const restored = BOSS_BEATS[id].restored;
  if (id === FINAL_BOSS) return { title: 'THE LOOP ENDS', lines: [restored, '"...thank you, technician."'] };
  const down = GATE_BOSSES.filter((b) => beaten.includes(b)).length;
  const radio = HOLLOW_RADIO[Math.min(HOLLOW_RADIO.length, Math.max(1, down)) - 1];
  return { title: 'SUBSYSTEM RECOVERED', lines: [restored, `HOLLOW: "${radio}"`] };
}

/** The card for restarting the old core (reboot.ts). The world remembers, and so does the Hollow. */
export function rebootCard(): StoryCard {
  return { title: 'SYSTEM REBOOT', lines: ['The old core turns over. The sky comes back violet.', 'HOLLOW: "You started me again. Nothing will stay broken."'] };
}
