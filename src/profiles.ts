import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { existsSync } from 'node:fs';
import type { ProfileDef } from './types.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
// dist/../templates in published pkg; src/../templates in dev — both resolve to repo/templates.
const TEMPLATES = path.join(HERE, '..', 'templates');
const dir = (n: string) => path.join(TEMPLATES, n);

const REGISTRY: Record<string, ProfileDef> = {
  'dotnet-mvc': { name: 'dotnet-mvc', description: '.NET 9 + ASP.NET Core MVC + EF Core + xUnit', templateDir: dir('dotnet-mvc'), extraMcp: ['postgres', 'github'] },
  python: { name: 'python', description: 'Python 3.12 + FastAPI + uv + ruff + pytest', templateDir: dir('python'), extraMcp: [] },
  go: { name: 'go', description: 'Go 1.24 + net/http + pgx + slog', templateDir: dir('go'), extraMcp: [] },
  express: { name: 'express', description: 'Node 20 + Express 5 + TS strict + Jest + Zod', templateDir: dir('express'), extraMcp: ['github'] },
  next: { name: 'next', description: 'Next.js App Router + React 19 + TS strict', templateDir: dir('next'), extraMcp: ['figma', 'pencil'] },
  react: { name: 'react', description: 'React 19 SPA — Vite + Router + TanStack Query + Tailwind + Vitest/Playwright', templateDir: dir('react'), extraMcp: ['figma', 'pencil'] },
  flutter: { name: 'flutter', description: 'Flutter 3.x + Riverpod/Bloc + dio', templateDir: dir('flutter'), extraMcp: ['figma', 'pencil'] },
  'react-native': { name: 'react-native', description: 'RN New Arch + Expo Router + NativeWind + Reanimated + Maestro', templateDir: dir('react-native'), extraMcp: ['figma', 'pencil'] },
  'devops-aws': { name: 'devops-aws', description: 'Terraform + AWS (ECS, RDS, IAM, Secrets, CloudWatch)', templateDir: dir('devops-aws'), extraMcp: ['github'] },
  'devops-azure': { name: 'devops-azure', description: 'Bicep/Terraform + Azure (AKS, App Service, Key Vault)', templateDir: dir('devops-azure'), extraMcp: ['github'] },
  'devops-gcp': { name: 'devops-gcp', description: 'Terraform + GCP (GKE, Cloud Run, Cloud SQL, Secret Manager)', templateDir: dir('devops-gcp'), extraMcp: ['github'] },
  'devops-docker': { name: 'devops-docker', description: 'Self-hosted Docker (Komodo GitOps + socket-proxy + Tailscale)', templateDir: dir('devops-docker'), extraMcp: ['github'] },
  qa: { name: 'qa', description: 'Manual QA — test cases, evidence capture', templateDir: dir('qa'), extraMcp: [] },
  'qa-automation': { name: 'qa-automation', description: 'Maestro (mobile) + Playwright (web) + Gherkin BDD', templateDir: dir('qa-automation'), extraMcp: [] },
  'tech-writer': { name: 'tech-writer', description: 'Diátaxis docs, terminology consistency, source-traced claims', templateDir: dir('tech-writer'), extraMcp: [] },
};

export function getProfile(name: string): ProfileDef {
  const p = REGISTRY[name];
  if (!p) throw new Error(`agentkit: unknown profile "${name}". Available: ${Object.keys(REGISTRY).join(', ')}`);
  return p;
}

export function resolveProfiles(names: string[]): ProfileDef[] {
  const seen = new Set<string>();
  const unique = names.filter((n) => (seen.has(n) ? false : (seen.add(n), true)));
  if (unique.length === 0) throw new Error('agentkit: at least one profile is required');
  return unique.map(getProfile);
}

export function listProfiles(): ProfileDef[] { return Object.values(REGISTRY); }
export function getSharedDir(): string { return dir('_shared'); }

export function profileHasTemplates(p: ProfileDef): boolean { return existsSync(p.templateDir); }
