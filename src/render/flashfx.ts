/**
 * Photosensitivity limit (WCAG 2.3.1, Xbox XAG 118): nothing large may flash more than three times a
 * second. Bosses fill enough of the screen to count, so their white blink goes through this gate.
 * Small cues (a fuse tick, an eye) are below the area threshold.
 */
export const FLASH = {
  /** Shortest gap between two flash starts: 2.5 a second. */
  period: 0.4,
  /** How long one flash stays lit. */
  on: 0.12,
};

export class FlashGate {
  private start = -Infinity;

  /** Whether to draw the white silhouette now, given that a hit or a wind-up `want`s one. */
  lit(want: boolean, time: number): boolean {
    // A clock that jumps backwards (another caller drawing with its own time base) must not freeze the flash on.
    if (time < this.start) this.start = -Infinity;
    if (want && time - this.start >= FLASH.period) this.start = time;
    return time - this.start < FLASH.on;
  }
}
