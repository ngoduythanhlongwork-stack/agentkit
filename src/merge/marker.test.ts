import { describe, it, expect } from 'vitest';
import { mergeMarker } from './marker.js';

const S = '<!-- agentkit:start -->';
const E = '<!-- agentkit:end -->';

describe('mergeMarker', () => {
  it('appends a wrapped block to a file with no marker, preserving user text', () => {
    const out = mergeMarker('# My project\n\nnotes\n', 'BODY');
    expect(out).toContain('# My project');
    expect(out).toContain(`${S}\nBODY\n${E}`);
  });

  it('replaces existing block content and is idempotent', () => {
    const first = mergeMarker('top\n', 'V1');
    const second = mergeMarker(first, 'V2');
    expect(second).toContain(`${S}\nV2\n${E}`);
    expect(second).not.toContain('V1');
    expect(second).toContain('top');
    // idempotent: re-merging the same block yields identical output
    expect(mergeMarker(second, 'V2')).toBe(second);
  });

  it('throws on a start marker with no end', () => {
    expect(() => mergeMarker(`x\n${S}\nbroken`, 'B')).toThrow(/malformed/i);
  });
});
