import { describe, expect, it } from 'vitest';
import { parseSpeech } from '../src/ui/speech';

describe('speech plate', () => {
  it('splits a robot line into speaker, words and action', () => {
    expect(parseSpeech('Bolt the Trader: "Scrap for wire: fair, no?"  E to trade')).toEqual({ who: 'Bolt the Trader', said: '"Scrap for wire: fair, no?"', act: 'E to trade' });
  });

  it('leaves a plain tip whole', () => {
    const tip = 'Drone bay: Hauler (carries ore). Press E to change role, DRONES for rules';
    expect(parseSpeech(tip)).toEqual({ who: '', said: tip, act: '' });
  });
});
