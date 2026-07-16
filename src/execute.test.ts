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
});
