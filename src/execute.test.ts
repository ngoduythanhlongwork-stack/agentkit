import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtemp, rm, readFile, writeFile, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { installOnce } from './execute.js';

let cwd: string;
beforeEach(async () => { cwd = await mkdtemp(path.join(tmpdir(), 'ak-exec-')); });
afterEach(async () => { await rm(cwd, { recursive: true, force: true }); });

describe('installOnce (real templates, next profile)', () => {
  it('installs the next profile and is idempotent + preserves user text', async () => {
    // seed a user CLAUDE.md with content that must survive
    await writeFile(path.join(cwd, 'CLAUDE.md'), '# My Project\n\nkeep me\n');

    await installOnce(cwd, ['next']);
    const claude1 = await readFile(path.join(cwd, 'CLAUDE.md'), 'utf8');
    expect(claude1).toContain('keep me');                       // user text preserved
    expect(claude1).toContain('<!-- agentkit:start -->');
    expect(claude1).toContain('Stack Conventions');             // from next partial (Task 13)

    const mcp = JSON.parse(await readFile(path.join(cwd, '.mcp.json'), 'utf8'));
    expect(Object.keys(mcp.mcpServers)).toEqual(expect.arrayContaining(['serena', 'context7', 'figma', 'pencil']));

    // idempotency: second run changes nothing
    await installOnce(cwd, ['next']);
    const claude2 = await readFile(path.join(cwd, 'CLAUDE.md'), 'utf8');
    expect(claude2).toBe(claude1);
  });

  it('fresh install (no pre-existing files) is idempotent on the second run', async () => {
    // cwd is a brand-new empty temp dir — no CLAUDE.md seeded, unlike the test above.
    await installOnce(cwd, ['next']);

    const claude1 = await readFile(path.join(cwd, 'CLAUDE.md'), 'utf8');
    const markerCount = (claude1.match(/<!-- agentkit:start -->/g) ?? []).length;
    expect(markerCount).toBe(1); // wrapped exactly once on a fresh install, not left raw

    const trackedPaths = ['CLAUDE.md', 'AGENTS.md', path.join('.claude', 'settings.json'), '.mcp.json'];
    const run1: Record<string, string> = {};
    for (const p of trackedPaths) run1[p] = await readFile(path.join(cwd, p), 'utf8');

    const ops2 = await installOnce(cwd, ['next']);
    for (const op of ops2) expect(op.action).toBe('skip'); // true no-op: nothing left to merge

    for (const p of trackedPaths) {
      const after = await readFile(path.join(cwd, p), 'utf8');
      expect(after).toBe(run1[p]); // byte-identical between run 1 and run 2
    }
  });
});
