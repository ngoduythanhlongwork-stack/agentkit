import { describe, it, expect } from 'vitest';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const run = promisify(execFile);

describe('CLI', () => {
  it('--list prints all 15 profiles', async () => {
    const { stdout } = await run('node', ['dist/index.js', '--list']);
    expect(stdout).toContain('next');
    expect(stdout.trim().split('\n').length).toBe(15);
  });
});
