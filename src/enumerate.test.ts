import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { enumerateFromDirs } from './enumerate.js';

let root: string;
beforeAll(async () => {
  root = await mkdtemp(path.join(tmpdir(), 'ak-enum-'));
  const shared = path.join(root, '_shared');
  await mkdir(path.join(shared, '.claude'), { recursive: true });
  await writeFile(path.join(shared, 'AGENTS.md'), '# rules');
  await writeFile(path.join(shared, 'CLAUDE.body.md.hbs'), 'body');
  await writeFile(path.join(shared, '.gitignore.append'), 'dist/');
  await writeFile(path.join(shared, '.claude', 'settings.json'), '{}');
  const next = path.join(root, 'next', '.claude', 'agents');
  await mkdir(next, { recursive: true });
  await writeFile(path.join(root, 'next', 'CLAUDE.partial.md.hbs'), 'conv');
  await writeFile(path.join(next, 'web-dev.md'), 'agent');

  // seed classification fixtures
  await mkdir(path.join(shared, '.serena', 'memories'), { recursive: true });
  await writeFile(path.join(shared, '.serena', 'memories', 'INDEX.md'), '# index');
  await mkdir(path.join(shared, 'empty-dir'), { recursive: true });
  await writeFile(path.join(shared, 'empty-dir', '.gitkeep'), '');

  // second profile dir, also carrying a CLAUDE.partial.md.hbs (emit-once regression guard)
  const next2 = path.join(root, 'next2');
  await mkdir(next2, { recursive: true });
  await writeFile(path.join(next2, 'CLAUDE.partial.md.hbs'), 'conv2');
});
afterAll(async () => { await rm(root, { recursive: true, force: true }); });

describe('enumerateFromDirs', () => {
  it('classifies shared + profile files', async () => {
    const entries = await enumerateFromDirs(path.join(root, '_shared'), [path.join(root, 'next')]);
    const byRel = Object.fromEntries(entries.map((e) => [e.relPath, e]));
    expect(byRel['AGENTS.md'].compose).toBe('agents');
    expect(byRel['CLAUDE.md'].compose).toBe('claude');
    expect(byRel['.mcp.json'].kind).toBe('json');
    expect(byRel['.gitignore'].kind).toBe('append');
    expect(byRel['.claude/settings.json'].kind).toBe('json');
    expect(byRel['.claude/agents/web-dev.md'].kind).toBe('create');
  });

  it('emits exactly one CLAUDE.md entry across multiple profile dirs', async () => {
    const entries = await enumerateFromDirs(path.join(root, '_shared'), [
      path.join(root, 'next'),
      path.join(root, 'next2'),
    ]);
    const claudeEntries = entries.filter((e) => e.relPath === 'CLAUDE.md');
    expect(claudeEntries).toHaveLength(1);
    expect(claudeEntries[0].compose).toBe('claude');
  });

  it('classifies .serena/ files and .gitkeep files as seed', async () => {
    const entries = await enumerateFromDirs(path.join(root, '_shared'), [path.join(root, 'next')]);
    const byRel = Object.fromEntries(entries.map((e) => [e.relPath, e]));
    expect(byRel['.serena/memories/INDEX.md'].kind).toBe('seed');
    expect(byRel['empty-dir/.gitkeep'].kind).toBe('seed');
  });

  it('does not throw on a missing profile dir and contributes no entries', async () => {
    const missing = path.join(root, 'does-not-exist');
    const withMissing = await enumerateFromDirs(path.join(root, '_shared'), [missing]);
    const withoutAny = await enumerateFromDirs(path.join(root, '_shared'), []);
    expect(withMissing).toEqual(withoutAny);
  });
});
