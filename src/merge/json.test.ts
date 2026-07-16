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

  it('dedupes object-array items regardless of key insertion order (idempotency)', () => {
    // Real-world case: .claude/settings.json hooks.SessionStart entries are
    // objects. If the scaffold ever re-serializes the same hook with keys in
    // a different order, JSON.stringify would hash it differently and the
    // raw-stringify dedupe would wrongly append a duplicate on every merge.
    const out = mergeJson(
      { hooks: [{ type: 'command', command: 'x' }] },
      { hooks: [{ command: 'x', type: 'command' }] },
    );
    const hooks = out.hooks as unknown[];
    expect(hooks).toHaveLength(1);
    expect(hooks).toEqual([{ type: 'command', command: 'x' }]);
  });

  it('treats a "__proto__" data key as plain data: no prototype pollution, survives round-trip', () => {
    // JSON.parse (like a real settings.json read) creates "__proto__" as an
    // ordinary own property, not a prototype link. mergeJson must not use a
    // plain `k in out` check or bracket-assign in a way that rewires the
    // object's actual prototype via Object.prototype's __proto__ accessor.
    const user = JSON.parse('{"__proto__":{"trusted":true},"keep":1}') as Record<string, unknown>;
    const scaffold = JSON.parse('{"__proto__":{"malicious":true},"add":2}') as Record<
      string,
      unknown
    >;

    const out = mergeJson(user, scaffold);

    // The object's real prototype link must be untouched.
    expect(Object.getPrototypeOf(out)).toBe(Object.prototype);
    // Object.prototype itself must not have been polluted.
    expect(Object.prototype.hasOwnProperty.call(Object.prototype, 'malicious')).toBe(false);
    expect((Object.prototype as Record<string, unknown>).malicious).toBeUndefined();

    // The user's "__proto__" value must survive as an own data property and
    // must not vanish from JSON.stringify of the result.
    expect(Object.prototype.hasOwnProperty.call(out, '__proto__')).toBe(true);
    const roundTripped = JSON.parse(JSON.stringify(out)) as Record<string, unknown>;
    expect(Object.prototype.hasOwnProperty.call(roundTripped, '__proto__')).toBe(true);
    expect(roundTripped['__proto__']).toEqual({ trusted: true });
    expect(roundTripped.keep).toBe(1);
    expect(roundTripped.add).toBe(2);
  });
});
