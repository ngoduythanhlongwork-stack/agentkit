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
});
