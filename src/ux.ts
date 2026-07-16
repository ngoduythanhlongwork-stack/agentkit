import type { Operation } from './types.js';

export function printIntro(version: string): void {
  console.log(`\n  @ndtl/agentkit v${version}\n`);
}

export function printPlan(ops: Operation[]): void {
  for (const op of ops) console.log(`  ${op.action.padEnd(9)} ${op.relPath}`);
}

export function printNextSteps(profileName: string): void {
  console.log(`\n  Installed: ${profileName}`);
  console.log('  Next: open Claude Code and run /boot. Run `agentkit --doctor` to verify.\n');
}
