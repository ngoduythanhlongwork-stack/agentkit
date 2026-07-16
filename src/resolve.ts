import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { FileEntry, ProfileDef, RenderContext } from './types.js';
import { getSharedDir } from './profiles.js';
import { renderTemplate, composeClaudeBlock, composeAgentsBlock } from './render.js';
import { buildMcpJson } from './mcp-catalog.js';

async function readOrEmpty(p: string): Promise<string> {
  try { return await readFile(p, 'utf8'); } catch { return ''; }
}

/** Final incoming content for an entry (pre-merge for merge kinds). */
export async function resolveContent(entry: FileEntry, profiles: ProfileDef[], ctx: RenderContext): Promise<string> {
  if (entry.compose === 'claude') {
    const shared = await readOrEmpty(path.join(getSharedDir(), 'CLAUDE.body.md.hbs'));
    const partials: string[] = [];
    for (const p of profiles) {
      const t = await readOrEmpty(path.join(p.templateDir, 'CLAUDE.partial.md.hbs'));
      if (t) partials.push(t);
    }
    return composeClaudeBlock(shared, partials, ctx);
  }
  if (entry.compose === 'agents') {
    const shared = await readOrEmpty(path.join(getSharedDir(), 'AGENTS.md'));
    return composeAgentsBlock(shared, ctx);
  }
  if (entry.compose === 'mcp') {
    const extra = [...new Set(profiles.flatMap((p) => p.extraMcp))];
    return JSON.stringify(buildMcpJson(extra), null, 2) + '\n';
  }
  const raw = await readOrEmpty(entry.absSrc!);
  return entry.absSrc!.endsWith('.hbs') ? renderTemplate(raw, ctx) : raw;
}
