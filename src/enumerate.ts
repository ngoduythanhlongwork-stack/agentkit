import { readdir } from 'node:fs/promises';
import path from 'node:path';
import type { FileEntry, ProfileDef } from './types.js';
import { getSharedDir } from './profiles.js';

async function walk(dir: string): Promise<string[]> {
  const out: string[] = [];
  let items;
  try { items = await readdir(dir, { withFileTypes: true }); }
  catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') return out; // absent profile dir → no files
    throw err;
  }
  for (const it of items) {
    const abs = path.join(dir, it.name);
    if (it.isDirectory()) out.push(...(await walk(abs)));
    else out.push(abs);
  }
  return out;
}

const toPosix = (p: string) => p.split(path.sep).join('/');

/** Testable core: classify files under one shared dir + N profile dirs. */
export async function enumerateFromDirs(sharedDir: string, profileDirs: string[]): Promise<FileEntry[]> {
  const entries: FileEntry[] = [];
  let claudeEmitted = false;

  const claudeEntry: FileEntry = { relPath: 'CLAUDE.md', kind: 'marker', compose: 'claude' };
  const emitClaudeOnce = () => { if (!claudeEmitted) { entries.push(claudeEntry); claudeEmitted = true; } };

  // shared
  for (const abs of await walk(sharedDir)) {
    const rel = toPosix(path.relative(sharedDir, abs));
    if (rel === 'AGENTS.md') { entries.push({ relPath: 'AGENTS.md', kind: 'marker', compose: 'agents' }); continue; }
    if (rel === 'CLAUDE.body.md.hbs') { emitClaudeOnce(); continue; }
    if (rel === '.gitignore.append') { entries.push({ relPath: '.gitignore', kind: 'append', absSrc: abs }); continue; }
    if (rel === '.claude/settings.json') { entries.push({ relPath: '.claude/settings.json', kind: 'json', absSrc: abs }); continue; }
    if (rel.startsWith('.serena/') || rel.endsWith('.gitkeep')) { entries.push({ relPath: rel, kind: 'seed', absSrc: abs }); continue; }
    entries.push({ relPath: rel.replace(/\.hbs$/, ''), kind: 'create', absSrc: abs });
  }

  // profiles
  for (const pdir of profileDirs) {
    for (const abs of await walk(pdir)) {
      const rel = toPosix(path.relative(pdir, abs));
      if (rel === 'CLAUDE.partial.md.hbs') { emitClaudeOnce(); continue; }
      entries.push({ relPath: rel.replace(/\.hbs$/, ''), kind: 'create', absSrc: abs });
    }
  }

  // .mcp.json is generated from the MCP catalog, not copied.
  entries.push({ relPath: '.mcp.json', kind: 'json', compose: 'mcp' });
  return entries;
}

export function enumerateFiles(profiles: ProfileDef[]): Promise<FileEntry[]> {
  return enumerateFromDirs(getSharedDir(), profiles.map((p) => p.templateDir));
}
