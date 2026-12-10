/**
 * Area title card: when the player walks into a named area (a spore garden for now), its name fades in
 * large and letter-spaced near the top of the screen, holds, and fades out. A short cooldown per name
 * keeps it from repeating while the player wanders in and out. Pure timing; ui.ts draws it.
 */
export const AREA_TITLE = {
  fadeIn: 0.4,
  hold: 2.2,
  fadeOut: 0.8,
  /** Seconds before the same name may show again. */
  cooldown: 90,
};

export class AreaTitle {
  name = '';
  sub = '';
  color = '#ffffff';
  /** Seconds since the card started; -1 when idle. */
  age = -1;
  private clock = 0;
  private last = new Map<string, number>();

  /** Starts the card unless the same name showed within the cooldown. Returns whether it started. */
  show(name: string, sub: string, color: string): boolean {
    const seen = this.last.get(name);
    if (seen !== undefined && this.clock - seen < AREA_TITLE.cooldown) return false;
    this.last.set(name, this.clock);
    this.name = name;
    this.sub = sub;
    this.color = color;
    this.age = 0;
    return true;
  }

  tick(dt: number): void {
    this.clock += dt;
    if (this.age < 0) return;
    this.age += dt;
    if (this.age > AREA_TITLE.fadeIn + AREA_TITLE.hold + AREA_TITLE.fadeOut) this.age = -1;
  }

  /** Opacity 0..1 right now. */
  alpha(): number {
    const a = this.age;
    if (a < 0) return 0;
    if (a < AREA_TITLE.fadeIn) return a / AREA_TITLE.fadeIn;
    const out = a - AREA_TITLE.fadeIn - AREA_TITLE.hold;
    if (out <= 0) return 1;
    return Math.max(0, 1 - out / AREA_TITLE.fadeOut);
  }
}
