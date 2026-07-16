export function mergeLines(existing: string, incoming: string): string {
  const have = new Set(existing.split('\n').map((l) => l.trimEnd()));
  const add = incoming
    .split('\n')
    .filter((l) => l.trim() !== '' && !have.has(l.trimEnd()));
  if (add.length === 0) return existing;
  const sep = existing.length === 0 || existing.endsWith('\n') ? '' : '\n';
  return existing + sep + add.join('\n') + '\n';
}
