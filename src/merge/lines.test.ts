import { describe, it, expect } from 'vitest';
import { mergeLines } from './lines.js';

describe('mergeLines', () => {
  it('appends new lines and skips ones already present', () => {
    const out = mergeLines('node_modules/\n', 'node_modules/\ndist/\n');
    expect(out).toBe('node_modules/\ndist/\n');
  });

  it('is idempotent', () => {
    const once = mergeLines('a\n', 'b\n');
    expect(mergeLines(once, 'b\n')).toBe(once);
  });
});
