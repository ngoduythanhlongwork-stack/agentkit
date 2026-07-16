import type { FileEntry, Operation, UserStrategy } from './types.js';

export function buildPlan(args: {
  entries: FileEntry[];
  present: Set<string>;      // relPaths that already exist on disk
  identical: Set<string>;    // relPaths whose resolved/merged content == existing
  strategy: UserStrategy;
}): Operation[] {
  const { entries, present, identical, strategy } = args;
  return entries.map((entry) => {
    const there = present.has(entry.relPath);
    let action: Operation['action'];
    if (!there) action = 'create';
    else if (identical.has(entry.relPath)) action = 'skip';
    else if (entry.kind === 'seed') action = 'skip';                 // seed once, never clobber
    else if (entry.kind === 'marker' || entry.kind === 'json' || entry.kind === 'append') action = 'merge';
    else action = strategy === 'overwrite' ? 'overwrite' : 'skip';   // create-kind conflict; 'ask' handled by UX later
    return { relPath: entry.relPath, action, entry };
  });
}
