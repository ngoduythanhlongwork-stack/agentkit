import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { FileEntry, ProfileDef, RenderContext } from './types.js';
import { resolveContent } from './resolve.js';
import { mergeMarker } from './merge/marker.js';
import { mergeJson } from './merge/json.js';
import { mergeLines } from './merge/lines.js';

async function readOrNull(p: string): Promise<string | null> {
  try { return await readFile(p, 'utf8'); } catch { return null; }
}

/** Final on-disk text an entry WOULD produce, given the existing file (for merge kinds). */
export async function projectedContent(
  cwd: string, entry: FileEntry, profiles: ProfileDef[], ctx: RenderContext,
): Promise<string> {
  const incoming = await resolveContent(entry, profiles, ctx);
  const existing = await readOrNull(path.join(cwd, entry.relPath));
  if (existing === null) return incoming;
  if (entry.kind === 'marker') return mergeMarker(existing, incoming.replace(/\n$/, ''));
  if (entry.kind === 'append') return mergeLines(existing, incoming);
  if (entry.kind === 'json') {
    const u = existing.trim() ? JSON.parse(existing) : {};
    return JSON.stringify(mergeJson(u, JSON.parse(incoming)), null, 2) + '\n';
  }
  return incoming; // create/seed
}

export async function scanConflicts(
  cwd: string, entries: FileEntry[], profiles: ProfileDef[], ctx: RenderContext,
): Promise<{ present: Set<string>; identical: Set<string> }> {
  const present = new Set<string>();
  const identical = new Set<string>();
  for (const entry of entries) {
    const existing = await readOrNull(path.join(cwd, entry.relPath));
    if (existing === null) continue;
    present.add(entry.relPath);
    const projected = await projectedContent(cwd, entry, profiles, ctx);
    if (projected === existing) identical.add(entry.relPath);
  }
  return { present, identical };
}
