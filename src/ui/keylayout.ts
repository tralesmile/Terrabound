/**
 * Keycap names that match the player's keyboard. Bindings are physical keys (KeyboardEvent.code), so
 * WASD already sits under the right fingers everywhere, but on a French keyboard those caps read ZQSD.
 * The layout comes from the browser where it can tell us, and is otherwise learned from each key press.
 * Nothing is stored or sent.
 */
import { keyLabel } from '../sim/keys';

const learned = new Map<string, string>();

/** Only the keys whose printed cap differs between Latin layouts: letters and punctuation. */
const VARIES = /^(Key[A-Z]|Semicolon|Quote|Comma|Period|Slash|Backquote|BracketLeft|BracketRight|Backslash|Minus|Equal)$/;

/**
 * Remember what a physical key prints. Anything but a single printable ASCII character is ignored, so
 * dead keys and non-Latin layouts keep the standard names (their keyboards print those too).
 */
export function learnKey(code: string, key: string): void {
  if (!VARIES.test(code) || !/^[!-~]$/.test(key)) return;
  learned.set(code, key.toUpperCase());
}

/** Take a whole layout (Keyboard.getLayoutMap on Chromium). */
export function learnLayout(map: Iterable<readonly [string, string]>): void {
  for (const [code, key] of map) learnKey(code, key);
}

export function forgetLayout(): void {
  learned.clear();
}

/** The name to show for a bound key. */
export function capLabel(code: string): string {
  return learned.get(code) ?? keyLabel(code);
}

interface LayoutNavigator {
  keyboard?: { getLayoutMap?: () => Promise<Iterable<readonly [string, string]>> };
}

/** Ask the browser for the layout, if it offers it. Never throws (iframes may refuse). */
export function loadLayout(nav: LayoutNavigator): void {
  try {
    void nav.keyboard?.getLayoutMap?.().then(learnLayout, () => undefined);
  } catch {
    // Refused: key presses will teach it instead.
  }
}
