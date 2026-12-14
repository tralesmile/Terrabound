/**
 * First-ever visit: the welcome line and the first goal are read alone. Arrival cards raised before
 * the first broken block wait here and play in order on that first dig. Returning players hold nothing.
 */
export class HeldCards {
  private queue: (() => void)[] = [];

  constructor(private holding: boolean) {}

  /** Show a card now, or keep it until the first dig. */
  show(card: () => void): void {
    if (this.holding) this.queue.push(card);
    else card();
  }

  /** The player dug: play what was held, once, and hold nothing from here on. */
  release(): void {
    if (!this.holding) return;
    this.holding = false;
    for (const card of this.queue) card();
    this.queue = [];
  }
}
