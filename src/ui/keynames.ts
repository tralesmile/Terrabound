/** The button names prompts should show: the player's own key bindings, or controller buttons. Pure. */
import type { KeyMap } from '../sim/keys';
import { capLabel } from './keylayout';

export interface PromptKeys {
  use: string;
  recall: string;
  jump: string;
  down: string;
}

export function promptKeys(keys: KeyMap, pad: boolean): PromptKeys {
  if (pad) return { use: 'X', recall: 'R3', jump: 'A', down: 'DOWN' };
  return { use: capLabel(keys.interact), recall: capLabel(keys.recall), jump: capLabel(keys.jump), down: capLabel(keys.down) };
}

/** Fill {use}, {recall}, {jump} and {down} in a prompt. */
export function fillKeys(text: string, k: PromptKeys): string {
  return text.replace(/\{(use|recall|jump|down)\}/g, (_, id: keyof PromptKeys) => k[id]);
}

/** The desktop help line on the title screen, in the player's own keys. */
export function titleHelp(keys: KeyMap): string {
  const k = (id: keyof KeyMap): string => capLabel(keys[id]);
  return `${k('left')}/${k('right')} move  ${k('jump')}/Space jump  Hold click: dig  Right click: build  ${k('shop')}: workshop  ${k('map')}: map  ${k('recall')}: beam home  ${k('heal')}: heal`;
}
