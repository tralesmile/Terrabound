import { needsResume } from './audiostate';
import { duckMul, duckTau } from './duck';
import { DIG_VOICE, digPitch } from './digvoice';
import { breakStyle } from '../render/breakfx';
import { PREFIXES } from '../sim/rarity';
import { warnVoice } from './warnvoice';
import type { GameEvent } from '../sim/game';
import { BEATS_PER_BAR, composeBar, tempo, type Mood } from './composer';
import { bossHitVoice } from './hitvoice';
import { chainStep, chimeFreq, pitchDrift } from './killchime';

const MASTER_GAIN = 0.44;

/** Synthesised sound effects: no audio files to ship, license or load. Starts only after a user gesture (browser autoplay policy). */
export class Sfx {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  /** Effects bus (tones and noise) under master; music has its own bus. */
  private sfxBus: GainNode | null = null;
  muted = false;
  /** Bus gains 0..1 from the settings screen (see sim/settings.ts audioGains). */
  private vol = { master: 0.8, music: 0.7, sfx: 0.8 };

  /** Apply settings-screen volumes; safe before unlock (stored and applied when the context starts). */
  setVolumes(v: { master: number; music: number; sfx: number }): void {
    this.vol = { ...v };
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.master?.gain.setTargetAtTime(MASTER_GAIN * v.master, now, 0.05);
    this.sfxBus?.gain.setTargetAtTime(v.sfx, now, 0.05);
  }
  private noiseBuf: AudioBuffer | null = null;
  private last = new Map<string, number>();

  unlock(): void {
    if (this.ctx) {
      if (needsResume(this.ctx.state)) void this.ctx.resume().catch(() => undefined);
      return;
    }
    try {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = MASTER_GAIN * this.vol.master;
      this.master.connect(this.ctx.destination);
      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = this.vol.sfx;
      this.sfxBus.connect(this.master);
      const len = this.ctx.sampleRate * 0.2;
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    } catch {
      this.ctx = null;
    }
  }

  /** Short blip so the player hears a new effects volume. */
  preview(): void {
    this.tone(660, 0.09, 'square', 0.08, 990);
  }

  private tone(freq: number, dur: number, type: OscillatorType, vol: number, slideTo?: number, delay = 0): void {
    if (!this.ctx || !this.master || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(this.sfxBus ?? this.master);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  }

  private noise(dur: number, vol: number, delay = 0): void {
    if (!this.ctx || !this.master || !this.noiseBuf || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const s = this.ctx.createBufferSource();
    const g = this.ctx.createGain();
    s.buffer = this.noiseBuf;
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(g).connect(this.sfxBus ?? this.master);
    s.start(t0);
    s.stop(t0 + dur + 0.02);
  }

  /** Background music on its own gain so it can be switched off separately. */
  musicOn = true;
  private musicGain: GainNode | null = null;
  private nextBarAt = 0;
  private bar = 0;
  private moodKey = '';
  /** AudioContext time of the last boss warning (drives the anticipation dip); -1e9 = none. */
  private duckAt = -1e9;

  /** Call every frame: schedules the next bar a little ahead of time (no timers, no audio files). */
  updateMusic(m: Mood): void {
    if (!this.ctx || !this.master) return;
    if (!this.musicGain) {
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0;
      this.musicGain.connect(this.master);
    }
    const on = this.musicOn && !this.muted;
    const now = this.ctx.currentTime;
    // A boss warning dips the music for a breath (duck.ts) so the telegraph reads.
    const since = now - this.duckAt;
    this.musicGain.gain.setTargetAtTime(on ? 0.8 * this.vol.music * duckMul(since) : 0, now, duckTau(since));
    if (!on) {
      this.nextBarAt = 0;
      return;
    }
    const key = `${m.biome}|${m.layer}|${m.night}|${m.boss}|${m.bossId ?? ''}|${m.fungal ? 1 : 0}|${m.dunes ? 1 : 0}|${m.drowned ? 1 : 0}|${m.bloom ? 1 : 0}|${m.orbital ? 1 : 0}|${m.echo ? 1 : 0}`;
    if (key !== this.moodKey) {
      // Mood change: start fresh on the next bar boundary.
      this.moodKey = key;
      this.bar = 0;
    }
    if (this.nextBarAt < now) this.nextBarAt = now + 0.1;
    if (this.nextBarAt - now > 0.6) return;
    const spb = 60 / tempo(m);
    const g = this.musicGain;
    for (const n of composeBar(m, this.bar)) {
      const t0 = this.nextBarAt + n.beat * spb;
      const dur = n.len * spb;
      if (n.voice === 'drum' && n.freq > 1000) {
        if (!this.noiseBuf) continue;
        const src = this.ctx.createBufferSource();
        const ng = this.ctx.createGain();
        src.buffer = this.noiseBuf;
        if (n.len > 1) {
          // Wind gust (dune mood): swell in, fade out, through a soft band so it whooshes instead of hissing.
          const bp = this.ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime(500, t0);
          bp.frequency.linearRampToValueAtTime(1100, t0 + dur * 0.45);
          bp.frequency.linearRampToValueAtTime(400, t0 + dur);
          bp.Q.value = 0.8;
          ng.gain.setValueAtTime(0.0001, t0);
          ng.gain.linearRampToValueAtTime(n.vol, t0 + dur * 0.45);
          ng.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
          src.loop = true;
          src.connect(bp).connect(ng).connect(g);
        } else {
          ng.gain.setValueAtTime(n.vol, t0);
          ng.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
          src.connect(ng).connect(g);
        }
        src.start(t0);
        src.stop(t0 + dur + 0.02);
        continue;
      }
      const o = this.ctx.createOscillator();
      const ng = this.ctx.createGain();
      o.type = n.voice === 'pad' ? 'triangle' : n.voice === 'bass' ? 'sine' : n.voice === 'drum' ? 'sine' : 'square';
      o.frequency.setValueAtTime(n.freq, t0);
      if (n.voice === 'drum') o.frequency.exponentialRampToValueAtTime(35, t0 + dur);
      const attack = n.voice === 'pad' ? Math.min(0.6, dur / 3) : 0.01;
      ng.gain.setValueAtTime(0.0001, t0);
      ng.gain.linearRampToValueAtTime(n.vol, t0 + attack);
      ng.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(ng).connect(g);
      o.start(t0);
      o.stop(t0 + dur + 0.05);
    }
    this.nextBarAt += BEATS_PER_BAR * spb;
    this.bar++;
  }

  /** Rate limit so a burst of events cannot stack hundreds of nodes. */
  private killStep = 0;
  private killAt = -1e9;

  private ok(key: string, minGap: number): boolean {
    const now = performance.now();
    if (now - (this.last.get(key) ?? 0) < minGap) return false;
    this.last.set(key, now);
    return true;
  }

  /** Water splash: a noise hiss and a falling plop, louder with `power` (0..1). */
  splash(power: number): void {
    if (!this.ok('splash', 120)) return;
    this.noise(0.12 + power * 0.18, 0.12 + power * 0.3);
    this.tone(420 + power * 120, 0.12, 'sine', 0.06 + power * 0.08, 140);
  }

  /** Running water nearby: a soft filtered trickle, louder with `level` (0..1); call a few times a second. */
  flow(level: number): void {
    if (level < 0.05 || !this.ok('flow', 380)) return;
    this.noise(0.45, 0.02 + level * 0.09);
  }

  handle(e: GameEvent): void {
    switch (e.t) {
      case 'dig':
        if (this.ok('dig', 90)) {
          // Each material has its own drill voice, with a little pitch drift per tick (digvoice.ts).
          const v = DIG_VOICE[breakStyle(e.tile)];
          this.noise(0.05, v.noise);
          this.tone(digPitch(v.freq, Math.random()), v.dur, v.wave, v.vol);
        }
        break;
      case 'fallwarn':
        // A dry crumble: the block above is coming loose.
        if (this.ok('fallwarn', 120)) this.noise(0.18, 0.1);
        break;
      case 'pour':
        // A long hiss of sand over a low rising rumble.
        this.noise(1.1, 0.14);
        this.tone(42, 1.1, 'triangle', 0.12, 70);
        break;
      case 'falland':
        if (this.ok('falland', 60)) {
          this.noise(0.08, 0.22);
          this.tone(90, 0.08, 'triangle', 0.08, 60);
        }
        break;
      case 'surface':
        if (this.ok('surface', 200)) {
          this.noise(0.16, 0.22);
          this.tone(110, 0.14, 'triangle', 0.1, 220);
        }
        break;
      case 'beamaim':
        // A rising whine while the lens charges.
        if (this.ok('beamaim', 250)) this.tone(420, 0.7, 'sine', 0.05, 1500);
        break;
      case 'beamfire':
        this.tone(1400, 0.14, 'sawtooth', 0.08, 180);
        this.noise(0.05, 0.14);
        break;
      case 'wormrumble':
        // A rising growl under a hiss of sand: something is coming up.
        if (this.ok('wormrumble', 300)) {
          this.noise(0.7, 0.1);
          this.tone(48, 0.75, 'sawtooth', 0.11, 96);
        }
        break;
      case 'eelcoil':
        // Bubbles rising in pitch: it is drawing back to strike.
        if (this.ok('eelcoil', 300)) [260, 340, 440, 580].forEach((f, i) => this.tone(f, 0.07, 'sine', 0.07, f * 1.6, i * 0.13));
        break;
      case 'drifterrev':
        // Two thrusters spooling: a rising whine above the hum.
        if (this.ok('drifterrev', 300)) [180, 270].forEach((f, i) => this.tone(f, 0.45, 'sawtooth', 0.04, f * 2.4, i * 0.05));
        break;
      case 'echorise':
        // A hollow chime that falls, then hangs.
        if (this.ok('echorise', 250)) [880, 590].forEach((f, i) => this.tone(f, 0.3, 'sine', 0.06, f * 0.7, i * 0.12));
        break;
      case 'swing':
        if (this.ok('swing', 90)) this.tone(520, 0.07, 'triangle', 0.035, 190);
        break;
      case 'echoswing':
        if (this.ok('echoswing', 90)) this.tone(900, 0.14, 'sine', 0.05, 300);
        break;
      case 'echograb':
        if (this.ok('echograb', 150)) [700, 1050, 1400].forEach((f, i) => this.tone(f, 0.09, 'triangle', 0.07, f, i * 0.05));
        break;
      case 'echorebuild':
        // Scrap snapping back together, rising.
        if (this.ok('echorebuild', 250)) [110, 165, 247].forEach((f, i) => this.tone(f, 0.18, 'sawtooth', 0.07, f * 1.8, i * 0.07));
        break;
      case 'bloomgrow':
        // A wet little knot tightening.
        if (this.ok('bloomgrow', 900)) this.tone(130, 0.12, 'sawtooth', 0.04, 70);
        break;
      case 'bloomclean':
        if (this.ok('bloomclean', 450)) this.tone(520, 0.09, 'sine', 0.04, 880);
        break;
      case 'gravon':
        // A falling hum that lands with a thud: weight is back.
        this.tone(440, 0.6, 'sine', 0.1, 55);
        this.noise(0.25, 0.14);
        break;
      case 'bloomwither':
        // One long falling sigh over dry rustle.
        this.noise(0.8, 0.12);
        this.tone(520, 0.9, 'triangle', 0.1, 60);
        break;
      case 'lurkwake':
        // A dry creak and two falling pebbles: look up.
        if (this.ok('lurkwake', 200)) [220, 170, 130].forEach((f, i) => this.tone(f, 0.08, 'sawtooth', 0.05, undefined, i * 0.14));
        break;
      case 'leapcoil':
        // A spring winding tight: three rising ticks, then step off the mark.
        if (this.ok('leapcoil', 300)) [180, 240, 330].forEach((f, i) => this.tone(f, 0.09, 'square', 0.045, f * 1.2, i * 0.18));
        break;
      case 'rampaw':
        // Two scrapes of a hoof on stone: it is about to run.
        if (this.ok('rampaw', 300)) [0, 0.28].forEach((d) => this.noise(0.06, 0.16, d));
        break;
      case 'ramcrash':
        // A heavy thud with a glassy ring off the horn.
        if (this.ok('ramcrash', 200)) {
          this.tone(110, 0.2, 'square', 0.1, 45);
          this.tone(1560, 0.25, 'triangle', 0.045, 1180, 0.03);
        }
        break;
      case 'mimicopen':
        // A wooden creak, then a wet snap of teeth.
        if (this.ok('mimicopen', 200)) {
          this.tone(150, 0.22, 'sawtooth', 0.07, 320);
          this.noise(0.07, 0.2);
          this.tone(90, 0.16, 'square', 0.09, 50, 0.3);
        }
        break;
      case 'trophy':
        [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.07, undefined, i * 0.1));
        break;
      case 'elitespot':
        // A low two-note horn: something special walked in.
        if (this.ok('elitespot', 800)) [196, 294].forEach((f, i) => this.tone(f, 0.26, 'sawtooth', 0.055, undefined, i * 0.16));
        break;
      case 'heapsplit':
        // A tin-can clatter: two high pings over a short crunch.
        if (this.ok('heapsplit', 200)) {
          this.noise(0.12, 0.18);
          [930, 1240].forEach((f, i) => this.tone(f, 0.08, 'square', 0.06, f * 0.7, 0.05 + i * 0.07));
        }
        break;
      case 'snatcheye':
        // A dry two-chirp chitter: it has spotted your pack.
        if (this.ok('snatcheye', 300)) [1250, 1600].forEach((f, i) => this.tone(f, 0.07, 'square', 0.05, f * 0.8, i * 0.12));
        break;
      case 'snatch':
        this.noise(0.1, 0.2);
        [880, 590, 390].forEach((f, i) => this.tone(f, 0.09, 'square', 0.07, f * 0.85, i * 0.07));
        break;
      case 'snatchgone':
        this.tone(300, 0.3, 'triangle', 0.08, 90);
        break;
      case 'snatchback':
        if (this.ok('snatchback', 200)) [523, 784, 1046].forEach((f, i) => this.tone(f, 0.1, 'square', 0.05, undefined, i * 0.07));
        break;
      case 'hail':
        // Radio static, then two soft call tones.
        this.noise(0.18, 0.08);
        [392, 330].forEach((f, i) => this.tone(f, 0.22, 'square', 0.035, f * 0.97, 0.2 + i * 0.24));
        break;
      case 'maghum':
        // A rising two-tone drone: the field is live.
        if (this.ok('maghum', 300)) [90, 135].forEach((f) => this.tone(f, 0.5, 'sawtooth', 0.04, f * 1.5));
        break;
      case 'magcatch':
        // A flat metal clank: the bolt went nowhere.
        if (this.ok('magcatch', 90)) this.tone(620, 0.07, 'square', 0.05, 210);
        break;
      case 'howlin':
        // A long indrawn breath, rising.
        if (this.ok('howlin', 300)) this.tone(130, 0.75, 'triangle', 0.07, 420);
        break;
      case 'howlout':
        if (this.ok('howlout', 300)) {
          this.noise(0.5, 0.16);
          this.tone(620, 0.45, 'sine', 0.05, 260);
        }
        break;
      case 'chilled':
        [1320, 1050, 880].forEach((f, i) => this.tone(f, 0.09, 'sine', 0.06, undefined, i * 0.08));
        break;
      case 'skitterrear':
        // Dry crackle rising: the shell heating up.
        if (this.ok('skitterrear', 300)) [320, 430, 600].forEach((f, i) => this.tone(f, 0.08, 'sawtooth', 0.045, f * 1.4, i * 0.15));
        break;
      case 'snaremark':
        // A creaking stretch: the vine winding up.
        if (this.ok('snaremark', 300)) [190, 240, 320].forEach((f, i) => this.tone(f, 0.18, 'sawtooth', 0.04, f * 1.25, i * 0.25));
        break;
      case 'snarelash':
        // Whip crack; a wet snap when it catches.
        if (this.ok('snarelash', 200)) {
          this.noise(0.07, e.caught ? 0.22 : 0.1);
          if (e.caught) this.tone(420, 0.2, 'square', 0.07, 110);
        }
        break;
      case 'wardlink':
        // Two glassy notes a fifth apart: something is being armoured.
        if (this.ok('wardlink', 300)) [988, 1480].forEach((f, i) => this.tone(f, 0.25, 'sine', 0.05, undefined, i * 0.12));
        break;
      case 'wardclank':
        // A dull crystal tink: that hit mostly bounced.
        if (this.ok('wardclank', 90)) this.tone(2100, 0.05, 'triangle', 0.07, 1600);
        break;
      case 'siphonlink':
        // Thin glassy whine as the thread reaches out.
        if (this.ok('siphonlink', 300)) [880, 990, 1175].forEach((f, i) => this.tone(f, 0.2, 'sine', 0.045, f * 1.15, i * 0.24));
        break;
      case 'siphondrink':
        // Falling two-note: charge leaving.
        if (this.ok('siphondrink', 300)) [740, 494].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.08, f * 0.7, i * 0.14));
        break;
      case 'siphonback':
        // Rising: charge coming home.
        if (this.ok('siphonback', 200)) [523, 784, 1046].forEach((f, i) => this.tone(f, 0.1, 'square', 0.05, undefined, i * 0.07));
        break;
      case 'lobstoke':
        // A furnace drawing breath.
        if (this.ok('lobstoke', 300)) [80, 105, 140].forEach((f, i) => this.tone(f, 0.22, 'sawtooth', 0.045, f * 1.4, i * 0.25));
        break;
      case 'lobthrow':
        // A hollow thump as the glob leaves.
        if (this.ok('lobthrow', 200)) this.tone(170, 0.16, 'triangle', 0.1, 70);
        break;
      case 'lobsplat':
        // A wet sizzle.
        if (this.ok('lobsplat', 120)) {
          this.noise(0.28, 0.14);
          this.tone(90, 0.18, 'square', 0.05, 45);
        }
        break;
      case 'puffswell':
        // A rising, breathy creak while the bulb fills.
        if (this.ok('puffswell', 300)) [150, 190, 240].forEach((f, i) => this.tone(f, 0.2, 'sine', 0.07, f * 1.35, i * 0.24));
        break;
      case 'puffcloud':
        // A soft cough of air.
        if (this.ok('puffcloud', 200)) {
          this.noise(0.35, 0.16);
          this.tone(110, 0.3, 'triangle', 0.08, 60);
        }
        break;
      case 'nestswell':
        // A wet gurgle that climbs while the sacs fill.
        if (this.ok('nestswell', 300)) [90, 120, 160, 215].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.07, f * 1.5, i * 0.2));
        break;
      case 'nesthatch':
        // A pop and a burst of thin wing buzz.
        if (this.ok('nesthatch', 250)) {
          this.noise(0.1, 0.18);
          [700, 940, 820].forEach((f, i) => this.tone(f, 0.12, 'sawtooth', 0.035, f * 1.2, i * 0.05));
        }
        break;
      case 'fuselit':
        // Three quick beeps, each higher: get away.
        if (this.ok('fuselit', 150)) [880, 1040, 1320].forEach((f, i) => this.tone(f, 0.07, 'square', 0.06, undefined, i * 0.2));
        break;
      case 'tickburst':
        this.noise(0.28, 0.4);
        this.tone(130, 0.28, 'sawtooth', 0.14, 40);
        break;
      case 'enemyhit':
        // Only the opening hit adds a voice of its own: a bright crack, then a rising ping.
        if (e.open && this.ok('opening', 120)) {
          this.noise(0.05, 0.22);
          this.tone(520, 0.08, 'square', 0.09, 1040);
          this.tone(1560, 0.18, 'sine', 0.08, 1760, 0.05);
        }
        break;
      case 'enemykill': {
        // A short pop, then a chime that steps up while kills come fast (killchime.ts).
        const now = performance.now();
        this.killStep = chainStep(this.killStep, now - this.killAt);
        this.killAt = now;
        this.noise(0.06, 0.14);
        this.tone(pitchDrift(240, Math.random()), 0.09, 'triangle', 0.09, 120);
        this.tone(chimeFreq(660, this.killStep), 0.16, 'sine', 0.06, undefined, 0.04);
        break;
      }
      case 'shieldblock':
        if (this.ok('shieldblock', 90)) {
          this.tone(pitchDrift(1700, Math.random()), 0.07, 'square', 0.07, 1500);
          this.tone(260, 0.09, 'triangle', 0.1, 200);
        }
        break;
      case 'enemyslam':
        // A heavy thud with a low slide.
        this.tone(70, 0.25, 'triangle', 0.18, 40);
        this.noise(0.12, 0.3);
        break;
      case 'toohard':
        // A dull clank: the bit skids off something too hard for it.
        this.tone(95, 0.12, 'square', 0.08, 70);
        this.noise(0.04, 0.12);
        break;
      case 'break':
        this.noise(0.14, 0.4);
        this.tone(pitchDrift(180, Math.random()), 0.12, 'triangle', 0.15, 70);
        break;
      case 'pickup':
        if (this.ok('pickup', 50)) this.tone(660, 0.09, 'square', 0.08, 990);
        break;
      case 'place':
        this.tone(220, 0.07, 'square', 0.1, 330);
        break;
      case 'jump':
        this.tone(300, 0.12, 'square', 0.06, 560);
        break;
      case 'gearfound':
        // Treasure sparkle: three quick rising notes.
        this.tone(660, 0.12, 'triangle', 0.08, 880);
        this.tone(880, 0.12, 'triangle', 0.07, 1175, 0.08);
        this.tone(1175, 0.2, 'sine', 0.06, 1568, 0.16);
        // Boss drop: a long bright tail so the loot beam sings.
        if (e.boss) this.tone(1568, 0.6, 'sine', 0.05, 2093, 0.3);
        break;
      case 'weaponfound': {
        // Treasure sparkle, then one extra note per rarity step (same ladder as a reforge).
        this.tone(660, 0.12, 'triangle', 0.08, 880);
        const n = 2 + ['common', 'rare', 'epic'].indexOf(PREFIXES[e.prefix].rarity);
        [880, 1109, 1319, 1760].slice(0, n).forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.07, undefined, 0.08 + i * 0.08));
        break;
      }
      case 'airjump':
        // Lighter and higher than a ground jump, with a soft airy chirp on top.
        this.tone(420, 0.1, 'square', 0.05, 760);
        this.tone(900, 0.12, 'sine', 0.04, 1400, 0.03);
        break;
      case 'scrubbers':
        // The scrubbers cough into life: two wet gurgles and a low pump note.
        this.tone(240, 0.09, 'sine', 0.09, 420);
        this.tone(200, 0.11, 'sine', 0.08, 380, 0.11);
        this.tone(80, 0.3, 'triangle', 0.1, 120, 0.2);
        break;
      case 'walljump':
        this.tone(300, 0.08, 'square', 0.05, 620);
        this.tone(700, 0.08, 'sine', 0.03, 980, 0.03);
        break;
      case 'pad':
        // Spring boing: a fast rising sweep with a wobbly tail.
        if (e.spore) {
          // A spore cap is soft: a low rubbery bloop and a breathy puff, not a metal spring.
          if (this.ok('pad', 120)) {
            this.tone(110, 0.2, 'sine', 0.14, 330);
            this.tone(330, 0.14, 'sine', 0.05, 220, 0.06);
            this.noise(0.12, 0.05, 0.04);
          }
        } else if (this.ok('pad', 120)) {
          this.tone(180, 0.22, 'triangle', 0.14, 900);
          this.tone(520, 0.16, 'sine', 0.06, 360, 0.08);
        }
        break;
      case 'step':
        // A soft scuff, quieter than a jump.
        if (this.ok('step', 90)) this.noise(0.04, 0.06);
        break;
      case 'land':
        if (e.speed > 6) this.noise(0.08, 0.15);
        break;
      case 'sizzle':
        // Fat-in-a-pan hiss: two noise bursts and a low crackle under them.
        if (this.ok('sizzle', 200)) {
          this.noise(0.35, 0.22);
          this.noise(0.18, 0.12, 0.12);
          this.tone(90, 0.25, 'sawtooth', 0.05, 50);
        }
        break;
      case 'hurt':
        if (this.ok('hurt', 120)) this.tone(160, 0.2, 'sawtooth', 0.18, 60);
        break;
      case 'bank':
        [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.12, 'square', 0.08, undefined, i * 0.07));
        break;
      case 'craft':
        [330, 440, 587].forEach((f, i) => this.tone(f, 0.1, 'square', 0.08, undefined, i * 0.05));
        break;
      case 'reforge': {
        // Anvil clang, then a rising chime: three notes for common, four for rare, five for epic.
        this.tone(220, 0.08, 'square', 0.1, 110);
        const n = e.prefix ? 3 + ['common', 'rare', 'epic'].indexOf(PREFIXES[e.prefix].rarity) : 3;
        [440, 554, 659, 880, 1109].slice(0, n).forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.09, undefined, 0.1 + i * 0.07));
        break;
      }
      case 'setbonus':
        // Two-note click of armour plates locking, then a bright major chord (one more note for a 3-piece tier).
        this.tone(330, 0.06, 'square', 0.08, 220);
        [523, 659, 784, 1047].slice(0, e.n + 1).forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.08, undefined, 0.08 + i * 0.06));
        break;
      case 'smelt':
        if (this.ok('smelt', 400)) this.tone(196, 0.12, 'triangle', 0.07, 392);
        break;
      case 'discover':
        [523, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.12, undefined, i * 0.09));
        break;
      case 'hook':
        // Claw bites rock, then the rope twangs down in pitch.
        this.noise(0.03, 0.12);
        this.tone(1240, 0.05, 'square', 0.04);
        this.tone(330, 0.22, 'triangle', 0.07, 196, 0.03);
        break;
      case 'unhook':
        if (this.ok('unhook', 150)) this.tone(520, 0.07, 'sine', 0.04, 260);
        break;
      case 'garage':
        this.tone(147, 0.18, 'sawtooth', 0.06, 110);
        break;
      case 'deploy':
        this.tone(110, 0.25, 'sawtooth', 0.08, 220);
        [330, 440].forEach((f, i) => this.tone(f, 0.08, 'square', 0.05, undefined, 0.2 + i * 0.07));
        break;
      case 'part':
        [392, 523, 659].forEach((f, i) => this.tone(f, 0.08, 'triangle', 0.08, undefined, i * 0.05));
        break;
      case 'chest':
        this.tone(220, 0.08, 'square', 0.1, 440);
        [659, 880, 1175].forEach((f, i) => this.tone(f, 0.1, 'square', 0.07, undefined, 0.08 + i * 0.05));
        break;
      case 'fell':
        this.noise(0.3, 0.35);
        this.tone(120, 0.3, 'triangle', 0.15, 50);
        break;
      case 'lore':
        [880, 1175, 988, 1319].forEach((f, i) => this.tone(f, 0.06, 'square', 0.05, undefined, i * 0.07));
        break;
      case 'rumble':
        // Deep growl that swells over the warning: low saw slides down, noise rolls under it.
        this.tone(55, 2.2, 'sawtooth', 0.07, 38);
        this.tone(82, 2.0, 'triangle', 0.08, 60, 0.3);
        [0, 0.6, 1.2, 1.8].forEach((d, i) => this.noise(0.4, 0.06 + i * 0.03, d));
        break;
      case 'erupt':
        this.noise(0.6, 0.4);
        this.tone(70, 0.6, 'sawtooth', 0.2, 30);
        this.tone(140, 0.25, 'square', 0.08, 60, 0.05);
        break;
      case 'bombhit':
        if (this.ok('bombhit', 90)) {
          this.noise(0.2, 0.2);
          this.tone(110, 0.18, 'triangle', 0.1, 45);
        }
        break;
      case 'meteor':
        this.noise(0.3, 0.3);
        this.tone(90, 0.3, 'triangle', 0.14, 40);
        break;
      case 'weather':
        if (e.kind !== 'clear') [440, 554, 659].forEach((f, i) => this.tone(f, 0.25, 'sine', 0.06, undefined, i * 0.15));
        break;
      case 'quest':
        // Quest handed in: a short rising thank-you.
        [659, 880, 988, 1319].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.06, undefined, i * 0.09));
        break;
      case 'npcarrive':
        // Robot greeting: two quick chirps then a doorbell.
        [880, 1175, 659, 523].forEach((f, i) => this.tone(f, 0.1, 'square', 0.05, undefined, i * 0.08));
        break;
      case 'trade':
        // Coin-like clink.
        this.tone(1319, 0.06, 'square', 0.05, undefined, 0);
        this.tone(1760, 0.12, 'triangle', 0.05, undefined, 0.05);
        break;
      case 'npctalk':
        if (this.ok('npctalk', 300)) this.tone(660, 0.07, 'square', 0.04, 880);
        break;
      case 'roomready':
        // Warm rising chime.
        [523, 659, 784].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.06, f, i * 0.09));
        break;
      case 'raidstart':
        // Two-tone siren.
        [0, 0.35, 0.7].forEach((d) => this.tone(520, 0.3, 'square', 0.07, 780, d));
        break;
      case 'raidwarn':
        // A low two-note horn: something is coming.
        [0, 0.45].forEach((d, i) => this.tone(i ? 196 : 247, 0.4, 'sawtooth', 0.05, undefined, d));
        break;
      case 'raidclear':
        [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.1, undefined, i * 0.09));
        break;
      case 'bossspawn':
        [110, 82, 55].forEach((f, i) => this.tone(f, 0.6, 'sawtooth', 0.16, undefined, i * 0.3));
        break;
      case 'bosswarn':
        if (this.ctx) this.duckAt = this.ctx.currentTime;
        {
          const w = warnVoice(e.kind);
          this.tone(w.from, w.dur, w.type, w.vol, w.to);
        }
        break;
      case 'bosshit':
        if (this.ok('bosshit', 70)) {
          const v = bossHitVoice(e.id, e.dmg);
          this.tone(v.freq, v.dur, v.type, v.vol, v.slide);
          if (v.ring) this.tone(v.ring, v.dur * 1.6, 'sine', v.vol * 0.5, undefined, 0.01);
          if (v.noise) this.noise(v.noise, v.noiseVol);
        }
        break;
      case 'zapwarn':
        // Rising electric whine while the floor charges.
        this.tone(180, 0.8, 'sawtooth', 0.05, 720);
        break;
      case 'zappad':
        // The crest dies on an insulator pad: a bright glassy tink.
        if (this.ok('zappad', 60)) {
          this.tone(2093, 0.09, 'triangle', 0.06, 1760);
          this.tone(3136, 0.05, 'sine', 0.025, undefined, 0.01);
        }
        break;
      case 'gridfire':
        this.tone(1800, 0.25, 'sawtooth', 0.05, 900);
        this.tone(450, 0.3, 'square', 0.04, 440);
        break;
      case 'gridhit':
        this.noise(0.12, 0.3);
        this.tone(1500, 0.12, 'square', 0.07, 600);
        break;
      case 'zaphit':
        this.noise(0.15, 0.35);
        this.tone(1200, 0.12, 'square', 0.07, 300);
        break;
      case 'bossslam':
        this.noise(0.4, 0.5);
        this.tone(60, 0.4, 'triangle', 0.2, 30);
        break;
      case 'bossdown':
        [262, 330, 392, 523, 659, 784].forEach((f, i) => this.tone(f, 0.2, 'triangle', 0.12, undefined, i * 0.1));
        break;
      case 'nightfall':
        [330, 262, 196].forEach((f, i) => this.tone(f, 0.4, 'sine', 0.1, undefined, i * 0.25));
        break;
      case 'dawn':
        [392, 523, 659].forEach((f, i) => this.tone(f, 0.3, 'sine', 0.08, undefined, i * 0.2));
        break;
      case 'recallstart':
        this.tone(220, 1.2, 'sine', 0.08, 880);
        break;
      case 'recall':
        // Arrival: a shimmer falling down the beam, then a soft thud as the pillar lands on the ring.
        [1760, 1480, 1175, 988].forEach((f, i) => this.tone(f, 0.16, 'sine', 0.07, f * 0.84, i * 0.05));
        this.tone(2640, 0.3, 'triangle', 0.025, 1320, 0.02);
        this.tone(110, 0.28, 'sine', 0.16, 48, 0.2);
        this.tone(220, 0.12, 'triangle', 0.05, 110, 0.2);
        break;
      case 'goal':
        [659, 880].forEach((f, i) => this.tone(f, 0.1, 'triangle', 0.08, undefined, i * 0.08));
        break;
      case 'award':
        // Award: a quick sparkle arpeggio, one note higher per tier.
        [784, 988, 1175, 1568].slice(0, 2 + e.tier).forEach((f, i) => this.tone(f, 0.1, 'triangle', 0.09, undefined, i * 0.07));
        break;
      case 'record':
        // Personal best: a bright rising three-note fanfare.
        [523, 659, 988].forEach((f, i) => this.tone(f, i === 2 ? 0.22 : 0.12, 'square', 0.1, undefined, i * 0.11));
        break;
      case 'upgrade':
        [392, 523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.14, undefined, i * 0.06));
        break;
      case 'death':
        this.tone(330, 0.6, 'sawtooth', 0.2, 55);
        this.noise(0.4, 0.3);
        break;
      case 'baycharge':
        // Rising two-note hum: plugged in.
        this.tone(330, 0.12, 'triangle', 0.08, 520);
        this.tone(520, 0.16, 'triangle', 0.07, 780, 0.1);
        break;
      case 'lowbattery':
        this.tone(880, 0.1, 'square', 0.1);
        this.tone(880, 0.1, 'square', 0.1, undefined, 0.18);
        break;
      case 'full':
        this.tone(120, 0.15, 'square', 0.12);
        break;
      case 'turretshot':
        if (this.ok('turret', 110)) this.tone(640, 0.07, 'square', 0.05, 220);
        break;
      case 'spikehit':
        if (this.ok('spike', 150)) this.noise(0.04, 0.12);
        break;
      case 'throw':
        if (this.ok('throw', 120)) [0, 1, 2].forEach((i) => this.tone(380 + i * 60, 0.07, 'sawtooth', 0.035, 620 + i * 60, i * 0.09));
        break;
      case 'minearm':
        if (this.ok('minearm', 100)) this.tone(1100, 0.06, 'square', 0.05, 1400);
        break;
      case 'parry':
        if (this.ok('parry', 120)) { this.tone(1500, 0.05, 'square', 0.06, 1500); this.tone(2200, 0.18, 'triangle', 0.07, 1800, 0.03); }
        break;
      case 'glaivecatch':
        if (this.ok('glaivecatch', 120)) this.tone(1300, 0.06, 'triangle', 0.06, 700);
        break;
      case 'shoot':
        if (this.ok('shoot', 80)) this.tone(900, 0.09, 'square', 0.07, 300);
        break;
      case 'drip':
        if (this.ok('drip', 200)) this.tone(900, 0.06, 'sine', 0.05, 500);
        break;
      case 'splash':
        if (this.ok('splash', 80)) this.noise(0.06, 0.1);
        break;
      case 'steam':
        // A short hiss.
        if (this.ok('steam', 120)) this.noise(0.25, 0.08);
        break;
      case 'gas':
        if (this.ok('gas', 300)) this.tone(110, 0.15, 'triangle', 0.08, 90);
        break;
      case 'shothit':
        if (this.ok('shothit', 60)) this.noise(0.04, 0.15);
        break;
      case 'newdive':
        this.tone(200, 0.4, 'triangle', 0.15, 800);
        break;
    }
  }
}
