import { describe, it, expect } from 'vitest';
import { buildPlan } from './plan.js';
import type { FileEntry } from './types.js';

const e = (relPath: string, kind: FileEntry['kind']): FileEntry => ({ relPath, kind });

describe('buildPlan', () => {
  const entries = [e('CLAUDE.md', 'marker'), e('.claude/agents/x.md', 'create'), e('.serena/x', 'seed')];

  it('creates absent files', () => {
    const ops = buildPlan({ entries, present: new Set(), identical: new Set(), strategy: 'ask' });
    expect(ops.find((o) => o.relPath === 'CLAUDE.md')!.action).toBe('create');
  });

  it('merges a present marker file that differs', () => {
    const ops = buildPlan({ entries, present: new Set(['CLAUDE.md']), identical: new Set(), strategy: 'ask' });
    expect(ops.find((o) => o.relPath === 'CLAUDE.md')!.action).toBe('merge');
  });

  it('skips seed files that already exist, and identical files', () => {
    const ops = buildPlan({ entries, present: new Set(['.serena/x', '.claude/agents/x.md']), identical: new Set(['.claude/agents/x.md']), strategy: 'ask' });
    expect(ops.find((o) => o.relPath === '.serena/x')!.action).toBe('skip');
    expect(ops.find((o) => o.relPath === '.claude/agents/x.md')!.action).toBe('skip');
  });
});
