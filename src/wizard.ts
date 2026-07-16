import * as p from '@clack/prompts';

const STACKS: Record<string, Record<string, string>> = {
  Backend: { '.NET MVC': 'dotnet-mvc', Python: 'python', Go: 'go', Express: 'express' },
  Frontend: { 'Next.js': 'next', React: 'react' },
  Mobile: { Flutter: 'flutter', 'React Native': 'react-native' },
  DevOps: { AWS: 'devops-aws', Azure: 'devops-azure', GCP: 'devops-gcp', Docker: 'devops-docker' },
  QA: { Manual: 'qa', Automation: 'qa-automation' },
  Docs: { 'Tech Writer': 'tech-writer' },
};

export function roleToProfiles(role: string, stack: string): string[] {
  const profile = STACKS[role]?.[stack];
  if (!profile) throw new Error(`agentkit: no profile for ${role}/${stack}`);
  return [profile];
}

export async function runWizard(): Promise<string[]> {
  const role = await p.select({
    message: 'Role', options: Object.keys(STACKS).map((r) => ({ value: r, label: r })),
  }) as string;
  if (p.isCancel(role)) { p.cancel('Cancelled.'); process.exit(0); }
  const stack = await p.select({
    message: 'Stack', options: Object.keys(STACKS[role]).map((s) => ({ value: s, label: s })),
  }) as string;
  if (p.isCancel(stack)) { p.cancel('Cancelled.'); process.exit(0); }
  return roleToProfiles(role, stack);
}
