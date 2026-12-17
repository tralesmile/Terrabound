/**
 * Procedural music: pure note generation per bar from a mood (biome, depth layer, night, boss fight).
 * No audio files. Deterministic: the same mood and bar always give the same notes.
 */
export interface Mood {
  biome: number;
  layer: number;
  night: boolean;
  boss: boolean;
  /** Which boss is active (picks a signature motif); optional. */
  bossId?: string;
  /** Near a spore garden (Fungal Caverns): a dreamy whole-tone mood with dripping echoes and a bouncing bass. */
  fungal?: boolean;
  /** Inside a buried Dune Sea: a dry, open mood with a held drone, wind gusts and a slow falling phrase. */
  dunes?: boolean;
  /** Near a living Hollow bloom heart (Corrupted Zone): a slow heartbeat under a clashing pad. */
  bloom?: boolean;
  /** In an Orbital Wreck whose core still hums: weightless, no downbeat, slow rising arpeggio. */
  orbital?: boolean;
  /** In a drowned hall (Flooded Ruins): slow and submerged, with sonar pings that echo away. */
  drowned?: boolean;
  /** In a rebooted world (Reboot Phase): every melody note answers itself, over a high violet drone. */
  echo?: boolean;
}

export type Voice = 'pad' | 'bass' | 'lead' | 'drum';

export interface Note {
  /** Start in beats from the bar start. */
  beat: number;
  /** Length in beats. */
  len: number;
  freq: number;
  voice: Voice;
  vol: number;
}

/** Scale steps (semitones) and root (MIDI) per biome. */
const SCALES: Record<number, { root: number; steps: number[] }> = {
  0: { root: 57, steps: [0, 3, 5, 7, 10] }, // Rust Wastes: A minor pentatonic, dusty
  1: { root: 50, steps: [0, 2, 3, 5, 7, 9, 10] }, // Overgrown Ruins: D dorian, warm
  2: { root: 64, steps: [0, 2, 4, 6, 7, 9, 11] }, // Crystal Flats: E lydian, bright
  3: { root: 48, steps: [0, 1, 3, 5, 7, 8, 10] }, // Ash Dunes: C phrygian, tense
  4: { root: 52, steps: [0, 2, 3, 7, 8] }, // Frozen Spires: sparse minor, icy
};

/** Fungal Caverns: F whole-tone, soft and strange (no leading tone, so it floats). */
export const FUNGAL_SCALE = { root: 53, steps: [0, 2, 4, 6, 8, 10] };

/** Dune Sea: D phrygian dominant (the raised third over a flat second gives the dry, open desert colour). */
export const DUNE_SCALE = { root: 50, steps: [0, 1, 4, 5, 7, 8, 10] };

/** Flooded Ruins: E-flat lydian, very slow; the raised fourth keeps the still water uneasy but calm. */
export const DROWNED_SCALE = { root: 51, steps: [0, 2, 4, 6, 7, 9, 11] };

/** Corrupted Zone: C-sharp locrian-leaning cluster; the flat second and tritone never settle. */
export const BLOOM_SCALE = { root: 49, steps: [0, 1, 3, 6, 7, 8, 11] };

/** Orbital Wreck: G-flat major with a raised fourth, stacked wide so nothing sounds like the ground. */
export const ORBITAL_SCALE = { root: 54, steps: [0, 2, 4, 6, 7, 11] };

export const BEATS_PER_BAR = 4;

export function midiToFreq(m: number): number {
  return 440 * 2 ** ((m - 69) / 12);
}

function h(a: number, b: number): number {
  let x = (a * 374761393 + b * 668265263) | 0;
  x = Math.imul(x ^ (x >>> 13), 1274126177);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

/** Tempo in beats per minute: slower and lower deeper down, faster in boss fights. */
export function tempo(m: Mood): number {
  if (m.boss) return m.bossId === 'warden' ? 144 : 132;
  if (m.fungal) return 66;
  if (m.dunes) return 72;
  if (m.drowned) return 58;
  if (m.bloom) return 62;
  if (m.orbital) return 54;
  return Math.max(56, 84 - m.layer * 8 - (m.night ? 6 : 0));
}

/** Notes of one bar. Chord changes every bar on a 4-bar loop; the lead varies with the bar number. */
export function composeBar(m: Mood, bar: number): Note[] {
  const notes = composeMood(m, bar);
  return m.echo && !m.boss ? withEcho(m, bar, notes) : notes;
}

/** Reboot colour over any mood: each lead note repeats quieter later in the bar, plus a thin drone. */
function withEcho(m: Mood, bar: number, notes: Note[]): Note[] {
  const out = [...notes];
  for (const n of notes) {
    const beat = n.beat + ECHO_BEATS;
    if (n.voice === 'lead' && beat < BEATS_PER_BAR) out.push({ ...n, beat, vol: n.vol * 0.45 });
  }
  const pad = notes.find((n) => n.voice === 'pad');
  if (pad && bar % 2 === 0) out.push({ beat: 0, len: BEATS_PER_BAR, freq: pad.freq * 4.02, voice: 'pad', vol: m.night ? 0.006 : 0.009 });
  return out;
}

export const ECHO_BEATS = 0.75;

function composeMood(m: Mood, bar: number): Note[] {
  if (m.fungal && !m.boss) return composeFungal(m, bar);
  if (m.dunes && !m.boss) return composeDunes(m, bar);
  if (m.drowned && !m.boss) return composeDrowned(m, bar);
  if (m.bloom && !m.boss) return composeBloom(m, bar);
  if (m.orbital && !m.boss) return composeOrbital(m, bar);
  const sc = SCALES[m.biome] ?? SCALES[0];
  const root = sc.root - m.layer * 5 - (m.boss ? 12 : 0);
  const deg = (i: number): number => {
    const n = sc.steps.length;
    const o = Math.floor(i / n);
    return root + sc.steps[((i % n) + n) % n] + o * 12;
  };
  const prog = [0, 3, 4, 2];
  const chordRoot = prog[bar % 4];
  const out: Note[] = [];
  // Pad: a soft triad held for the bar (quieter at night, absent in boss fights).
  if (!m.boss) for (const k of [0, 2, 4]) out.push({ beat: 0, len: BEATS_PER_BAR, freq: midiToFreq(deg(chordRoot + k)), voice: 'pad', vol: m.night ? 0.03 : 0.045 });
  // Bass: root on beats 1 and 3 (every beat in a boss fight).
  for (let b = 0; b < BEATS_PER_BAR; b += m.boss ? 1 : 2) out.push({ beat: b, len: m.boss ? 0.8 : 1.6, freq: midiToFreq(deg(chordRoot) - 12), voice: 'bass', vol: 0.09 });
  // Lead: sparse melody, more notes in boss fights, fewer at night and deep down.
  const density = m.boss ? 0.8 : Math.max(0.15, 0.5 - m.layer * 0.1 - (m.night ? 0.15 : 0));
  for (let s = 0; s < BEATS_PER_BAR * 2; s++) {
    if (h(bar, s + 17 * m.biome) > density) continue;
    const step = chordRoot + Math.floor(h(bar * 7 + s, 3) * 6) + 5;
    out.push({ beat: s / 2, len: 0.45, freq: midiToFreq(deg(step)), voice: 'lead', vol: 0.05 });
  }
  // Logic Warden motif: a 16th-note digital arpeggio that climbs and snaps back, with a tritone sting on the last beat.
  if (m.boss && m.bossId === 'warden') {
    const arp = [0, 2, 4, 7, 4, 2, 7, 9];
    for (let s = 0; s < BEATS_PER_BAR * 4; s++) {
      const step = chordRoot + arp[s % arp.length] - (bar % 2 ? 2 : 0);
      out.push({ beat: s / 4, len: 0.2, freq: midiToFreq(deg(step) + 12), voice: 'lead', vol: 0.035 });
    }
    if (bar % 4 === 3) out.push({ beat: 3.5, len: 0.5, freq: midiToFreq(root + 6 + 12), voice: 'lead', vol: 0.06 });
  }
  // Drums only in boss fights: kick on every beat, hat on the off-beats.
  if (m.boss) for (let b = 0; b < BEATS_PER_BAR; b++) {
    out.push({ beat: b, len: 0.2, freq: 60, voice: 'drum', vol: 0.18 });
    out.push({ beat: b + 0.5, len: 0.05, freq: 8000, voice: 'drum', vol: 0.03 });
  }
  return out;
}

/**
 * Spore garden bar: a held whole-tone pad, a bass that bounces an octave up and back (the caps spring),
 * and sparse high "drips", each answered by a quieter echo half a beat later. Same layer shift as the rest.
 */
function composeFungal(m: Mood, bar: number): Note[] {
  const root = FUNGAL_SCALE.root - Math.min(2, m.layer) * 2;
  const deg = (i: number): number => {
    const n = FUNGAL_SCALE.steps.length;
    return root + FUNGAL_SCALE.steps[((i % n) + n) % n] + Math.floor(i / n) * 12;
  };
  const chordRoot = [0, 2, 1, 3][bar % 4];
  const out: Note[] = [];
  for (const k of [0, 2, 4]) out.push({ beat: 0, len: BEATS_PER_BAR, freq: midiToFreq(deg(chordRoot + k)), voice: 'pad', vol: m.night ? 0.03 : 0.04 });
  // Bounce: low, high an octave up, low again, a short hop on the last off-beat.
  const b0 = deg(chordRoot) - 12;
  for (const [beat, up] of [[0, 0], [1.5, 12], [2, 0], [3.5, 12]] as const) out.push({ beat, len: up ? 0.3 : 1.2, freq: midiToFreq(b0 + up), voice: 'bass', vol: up ? 0.05 : 0.08 });
  // Drips: at most three per bar, high register, each with an echo.
  let drips = 0;
  for (let s = 0; s < BEATS_PER_BAR * 2 - 1 && drips < 3; s++) {
    if (h(bar * 3 + 101, s) > 0.3) continue;
    drips++;
    const f = midiToFreq(deg(chordRoot + 6 + Math.floor(h(bar, s + 41) * 5)));
    out.push({ beat: s / 2, len: 0.25, freq: f, voice: 'lead', vol: 0.045 });
    out.push({ beat: s / 2 + 0.5, len: 0.25, freq: f, voice: 'lead', vol: 0.02 });
  }
  return out;
}

/**
 * Dune Sea bar: a root-and-fifth drone held all bar (no chord changes: open sand has no walls),
 * one or two wind gusts (long soft noise swells), and a slow phrase that falls by step and
 * leans on the flat second, the sand sliding downhill. Same layer shift as the rest.
 */
function composeDunes(m: Mood, bar: number): Note[] {
  const root = DUNE_SCALE.root - Math.min(2, m.layer) * 2;
  const deg = (i: number): number => {
    const n = DUNE_SCALE.steps.length;
    return root + DUNE_SCALE.steps[((i % n) + n) % n] + Math.floor(i / n) * 12;
  };
  const out: Note[] = [];
  // Drone: root and fifth, an octave apart from the pad, held the whole bar.
  out.push({ beat: 0, len: BEATS_PER_BAR, freq: midiToFreq(deg(0) - 12), voice: 'bass', vol: 0.07 });
  for (const k of [0, 4]) out.push({ beat: 0, len: BEATS_PER_BAR, freq: midiToFreq(deg(k)), voice: 'pad', vol: m.night ? 0.025 : 0.035 });
  // Wind: one gust every bar, a second on odd bars; noise voice (freq above 1000) with a long tail.
  out.push({ beat: h(bar, 211) * 1.5, len: 2.2, freq: 6000, voice: 'drum', vol: 0.025 });
  if (bar % 2) out.push({ beat: 2 + h(bar, 223), len: 1.8, freq: 6000, voice: 'drum', vol: 0.018 });
  // Falling phrase on every other bar: start high, step down 3-4 notes, the last held.
  if (bar % 2 === 0) {
    const top = 9 + Math.floor(h(bar, 307) * 3);
    const len = 3 + (h(bar, 311) < 0.5 ? 1 : 0);
    for (let i = 0; i < len; i++) {
      const last = i === len - 1;
      out.push({ beat: i * 0.75, len: last ? 1.5 : 0.6, freq: midiToFreq(deg(top - i)), voice: 'lead', vol: last ? 0.04 : 0.05 });
    }
  }
  return out;
}

/**
 * Drowned hall bar: a low swell that rocks between two chords every other bar, one sonar ping with two
 * fading echoes a beat apart, and on odd bars a few drips falling from the roof. No drums: under water
 * nothing is sharp. Same layer shift as the rest.
 */
function composeDrowned(m: Mood, bar: number): Note[] {
  const root = DROWNED_SCALE.root - Math.min(2, m.layer) * 2;
  const deg = (i: number): number => {
    const n = DROWNED_SCALE.steps.length;
    return root + DROWNED_SCALE.steps[((i % n) + n) % n] + Math.floor(i / n) * 12;
  };
  const chordRoot = Math.floor(bar / 2) % 2;
  const out: Note[] = [];
  for (const k of [0, 2, 4]) out.push({ beat: 0, len: BEATS_PER_BAR, freq: midiToFreq(deg(chordRoot + k)), voice: 'pad', vol: m.night ? 0.028 : 0.038 });
  out.push({ beat: 0, len: 3.6, freq: midiToFreq(deg(chordRoot) - 12), voice: 'bass', vol: 0.065 });
  // Sonar: one high ping on the first or second beat, then the same note twice more, each quieter.
  const at = h(bar, 401) < 0.5 ? 0 : 1;
  const ping = midiToFreq(deg(chordRoot + 7 + (h(bar, 409) < 0.5 ? 4 : 3)));
  [0.05, 0.024, 0.011].forEach((vol, i) => out.push({ beat: at + i, len: 0.7, freq: ping, voice: 'lead', vol }));
  // Drips: short falling pairs on odd bars.
  if (bar % 2) {
    const top = 9 + Math.floor(h(bar, 419) * 3);
    for (let i = 0; i < 2; i++) out.push({ beat: 3 + i * 0.5, len: 0.15, freq: midiToFreq(deg(top - i * 2)), voice: 'lead', vol: 0.025 });
  }
  return out;
}

/**
 * Bloom bar: a pad on the root and its flat second (they rub), a heartbeat (two low thumps at beats 0 and
 * 0.6, then silence), and on every fourth bar a thin high note that bends nowhere. No drums.
 */
function composeBloom(m: Mood, bar: number): Note[] {
  const root = BLOOM_SCALE.root - Math.min(2, m.layer) * 2;
  const deg = (i: number): number => {
    const n = BLOOM_SCALE.steps.length;
    return root + BLOOM_SCALE.steps[((i % n) + n) % n] + Math.floor(i / n) * 12;
  };
  const c = bar % 2 ? 3 : 0;
  const out: Note[] = [];
  for (const k of [0, 1, 3]) out.push({ beat: 0, len: BEATS_PER_BAR, freq: midiToFreq(deg(c + k)), voice: 'pad', vol: m.night ? 0.026 : 0.034 });
  out.push({ beat: 0, len: 0.4, freq: midiToFreq(deg(c) - 24), voice: 'bass', vol: 0.11 });
  out.push({ beat: 0.6, len: 0.4, freq: midiToFreq(deg(c) - 24), voice: 'bass', vol: 0.075 });
  if (bar % 4 === 3) out.push({ beat: 2 + Math.floor(h(bar, 431) * 2), len: 1.6, freq: midiToFreq(deg(c + 8)), voice: 'lead', vol: 0.02 });
  return out;
}

/**
 * Orbital bar: an open pad (root, fifth, ninth) and no bass at all, a four-note arpeggio that only climbs
 * and starts just off the beat, and every fourth bar a two-tone beacon still calling. No drums.
 */
function composeOrbital(m: Mood, bar: number): Note[] {
  const root = ORBITAL_SCALE.root - Math.min(2, m.layer) * 2;
  const deg = (i: number): number => {
    const n = ORBITAL_SCALE.steps.length;
    return root + ORBITAL_SCALE.steps[((i % n) + n) % n] + Math.floor(i / n) * 12;
  };
  const chordRoot = Math.floor(bar / 2) % 2 ? 1 : 0;
  const out: Note[] = [];
  for (const k of [0, 4, 7]) out.push({ beat: 0, len: BEATS_PER_BAR, freq: midiToFreq(deg(chordRoot + k)), voice: 'pad', vol: m.night ? 0.028 : 0.036 });
  const at = 0.25 + h(bar, 503) * 0.5;
  [0, 4, 7, 9].forEach((k, i) => out.push({ beat: at + i * 0.7, len: 0.9, freq: midiToFreq(deg(chordRoot + k + 6)), voice: 'lead', vol: 0.038 - i * 0.006 }));
  if (bar % 4 === 3) for (let i = 0; i < 2; i++) out.push({ beat: 3.2 + i * 0.3, len: 0.12, freq: midiToFreq(deg(i ? 14 : 16)), voice: 'lead', vol: 0.022 });
  return out;
}
