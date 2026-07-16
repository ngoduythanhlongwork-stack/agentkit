import { readFile, access } from 'node:fs/promises';
import path from 'node:path';

export async function runDoctor(cwd: string): Promise<{ code: number; findings: string[] }> {
  const findings: string[] = [];
  let error = false;

  const mcpPath = path.join(cwd, '.mcp.json');
  try {
    JSON.parse(await readFile(mcpPath, 'utf8'));
    findings.push('OK  .mcp.json valid');
  } catch (e) {
    // absent is a WARN; present-but-invalid is an ERROR
    try { await access(mcpPath); error = true; findings.push('ERROR .mcp.json is not valid JSON'); }
    catch { findings.push('WARN  .mcp.json missing'); }
  }

  try {
    JSON.parse(await readFile(path.join(cwd, '.claude', 'settings.json'), 'utf8'));
    findings.push('OK  .claude/settings.json valid');
  } catch { findings.push('WARN  .claude/settings.json missing or invalid'); }

  try {
    await access(path.join(cwd, '.serena', 'memories', 'INDEX.md'));
    findings.push('OK  serena memory present');
  } catch { findings.push('WARN  .serena/memories/INDEX.md missing'); }

  return { code: error ? 1 : 0, findings };
}
