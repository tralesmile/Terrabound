/**
 * The bottom base line as a speech plate: who is talking, what they say, and what you can do, each on
 * its own row, instead of one long sentence squeezed over the terrain. Pure; ui.ts draws it.
 */
export interface Speech {
  /** Speaker (empty for a plain tip). */
  who: string;
  said: string;
  /** The action to take, split off a spoken line (empty for a plain tip). */
  act: string;
}

export function parseSpeech(line: string): Speech {
  const m = /^([^:"]+): "(.*)"\s{2,}(.+)$/.exec(line);
  return m ? { who: m[1], said: `"${m[2]}"`, act: m[3] } : { who: '', said: line, act: '' };
}
