const START = '<!-- agentkit:start -->';
const END = '<!-- agentkit:end -->';

/** Insert or replace the agentkit marker block. User content outside the block is untouched. */
export function mergeMarker(existing: string, block: string): string {
  const wrapped = `${START}\n${block}\n${END}`;
  const startIdx = existing.indexOf(START);

  if (startIdx === -1) {
    if (existing.length === 0) return wrapped + '\n';
    const sep = existing.endsWith('\n') ? '\n' : '\n\n';
    return existing + sep + wrapped + '\n';
  }

  const endIdx = existing.indexOf(END);
  if (endIdx === -1 || endIdx < startIdx) {
    throw new Error('agentkit: malformed marker block (start without matching end)');
  }
  const before = existing.slice(0, startIdx);
  const after = existing.slice(endIdx + END.length);
  return before + wrapped + after;
}
