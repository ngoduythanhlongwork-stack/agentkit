import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtemp, rm, writeFile, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { runDoctor } from './doctor.js';

let cwd: string;
beforeEach(async () => { cwd = await mkdtemp(path.join(tmpdir(), 'ak-doc-')); });
afterEach(async () => { await rm(cwd, { recursive: true, force: true }); });

describe('runDoctor', () => {
  it('reports ERROR (code 1) on invalid .mcp.json', async () => {
    await writeFile(path.join(cwd, '.mcp.json'), '{ not json');
    const { code } = await runDoctor(cwd);
    expect(code).toBe(1);
  });

  it('reports OK (code 0) on a valid minimal install', async () => {
    await writeFile(path.join(cwd, '.mcp.json'), '{"mcpServers":{}}');
    await mkdir(path.join(cwd, '.serena', 'memories'), { recursive: true });
    await writeFile(path.join(cwd, '.serena', 'memories', 'INDEX.md'), '# Memory Index');
    const { code } = await runDoctor(cwd);
    expect(code).toBe(0);
  });
});
