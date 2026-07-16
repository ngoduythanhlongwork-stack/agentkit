import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
import type { Operation, ProfileDef, RenderContext } from './types.js';
import { resolveProfiles } from './profiles.js';
import { enumerateFiles } from './enumerate.js';
import { buildContext } from './render.js';
import { buildPlan } from './plan.js';
import { scanConflicts, projectedContent } from './conflict.js';

const PKG_VERSION = JSON.parse(
  await readFile(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'package.json'), 'utf8'),
).version as string;

export async function executeOps(
  cwd: string, ops: Operation[], profiles: ProfileDef[], ctx: RenderContext,
): Promise<void> {
  for (const op of ops) {
    if (op.action === 'skip') continue;
    const dest = path.join(cwd, op.relPath);
    await mkdir(path.dirname(dest), { recursive: true });
    const content = await projectedContent(cwd, op.entry, profiles, ctx); // merge-aware
    await writeFile(dest, content, 'utf8');
  }
}

/** One full install pass — used by the CLI and by tests. */
export async function installOnce(
  cwd: string, profileNames: string[], strategy: 'ask' | 'skip' | 'overwrite' = 'overwrite',
): Promise<Operation[]> {
  const profiles = resolveProfiles(profileNames);
  const ctx = buildContext({ profile: profiles.map((p) => p.name).join('+'), version: PKG_VERSION, cwd });
  const entries = await enumerateFiles(profiles);
  const { present, identical } = await scanConflicts(cwd, entries, profiles, ctx);
  const ops = buildPlan({ entries, present, identical, strategy });
  await executeOps(cwd, ops, profiles, ctx);
  return ops;
}
