import { describe, it, expect } from 'vitest';
import { mergeJson } from './json.js';

describe('mergeJson', () => {
  it('adds new scaffold keys but keeps existing user scalars', () => {
    const out = mergeJson({ a: 1 }, { a: 2, b: 3 });
    expect(out).toEqual({ a: 1, b: 3 });
  });

  it('unions arrays without duplicates, user items first', () => {
    const out = mergeJson({ allow: ['git'] }, { allow: ['npm', 'git'] });
    expect(out.allow).toEqual(['git', 'npm']);
  });

  it('recurses into nested objects (adds a new mcp server, keeps user one)', () => {
    const out = mergeJson(
      { mcpServers: { mine: { command: 'x' } } },
      { mcpServers: { serena: { command: 'uvx' }, mine: { command: 'OVERWRITE' } } },
    );
    expect(out).toEqual({
      mcpServers: { mine: { command: 'x' }, serena: { command: 'uvx' } },
    });
  });
});
