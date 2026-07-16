# Design Spec — `@ndtl/agentkit`

> A lean, **dev-focused** Claude Code scaffolding CLI.
> Clean-room design (no code copied from `@ennamjsc/agents-scaffold`); informed by its proven patterns.
> Status: **approved via brainstorming** — pending user review of this spec before planning.
> Date: 2026-07-16 · Author: Ngô Duy Thành Long (npm scope `@ndtl`)

---

## 1. Overview & goals

`agentkit` installs an **optimized, dev-only** Claude Code toolkit into a project in a couple of commands, and (P2) can bootstrap a fresh project with a standard architecture per stack.

**Who it serves**
- **Dev with an existing project** → `npx @ndtl/agentkit <profile>` drops in agents, slash-commands, skills, Serena memory, MCP wiring, and an optimized `CLAUDE.md`/`AGENTS.md`.
- **Dev starting fresh** (P2) → `npx @ndtl/agentkit new <stack>` scaffolds a standard-architecture source tree, then installs the config.

**Design north stars**
- **Lean over broad** — only dev roles; drop everything the upstream carried for exec/HR/BA/PM/CISO/marketing/accounting/data/design/game.
- **Simplicity first (Rule 2 / YAGNI)** — no governance packs, no doc-first rule family, no agent-teams, no policy machinery.
- **Deterministic where possible (Rule 5/13)** — code does file transforms and calls official generators; the model is used only for judgment.
- **Idempotent installs** — re-running updates only the scaffold-owned block, never the user's content.

**Non-goals**
- Non-dev role profiles. Governance/compliance packs. Multi-repo `local-root` orchestration. `agent-org` multi-agent dispatch. Copying any upstream code.

---

## 2. Decomposition (build order)

| | Deliverable | Scope | Depends on |
|---|---|---|---|
| **P1** | **CLI + config installer + 15 dev profiles** | This spec (implementable now) | — |
| **P2** | **Source Architect** — hybrid generator (`new <stack>` + `source-architect` agent + `/scaffold-structure`) | Own spec, after P1 ships | P1 |

P1 delivers standalone value. P2 is outlined in §10 and gets its own spec/plan/implement cycle.

---

## 3. Package identity & distribution

| Item | Value |
|---|---|
| Package name | `@ndtl/agentkit` |
| Bin | `agentkit` |
| npm scope | `@ndtl` — **NOT yet created**; must be registered (npm org/user) before first publish. Fallbacks in §12. |
| License | MIT (our own — avoids upstream's restrictive license) |
| Node | ≥ 20 |
| Repo | `f:\Projects\agentkit` (fresh git repo, branch `main`) |
| Install | `npm i -D @ndtl/agentkit` then `npx @ndtl/agentkit`, or one-shot `npx @ndtl/agentkit@latest <profile>` |
| Publish files | `dist/`, `templates/` |

---

## 4. CLI architecture (P1)

**Tech stack** (our own code; a proven, minimal-dependency set): TypeScript, `tsup` (build), `cac` (arg parsing), `@clack/prompts` (wizard), `handlebars` (templates), `vitest` (tests).

**Command surface**
```
npx @ndtl/agentkit [profiles...]   Install config into cwd. No arg → wizard (role → stack).
  --dry-run          Print the plan; write nothing.
  --force            Overwrite all conflicts (alias --merge-strategy=overwrite).
  --merge-strategy   ask | skip | overwrite  (default: ask)
  --no-prompts       CI mode: fail on missing info instead of prompting (profile required).
  --org              Opt-in: also seed a minimal ORG.md (off by default — see §6).
  --list [--json]    List profiles grouped by role; exit.
  --doctor [--json]  Read-only health-check of an installed scaffold; exit.
new <stack> [name]   (P2) Bootstrap a fresh standard-architecture project, then install config.
```
Multiple profiles compose (e.g. `next devops-aws`), de-duplicated, union of MCP servers.

**Modules** (one responsibility each)
| Module | Responsibility |
|---|---|
| `profiles.ts` | Registry of `ProfileDef` + lookup/compose helpers |
| `wizard.ts` | Interactive role→stack selection (`@clack/prompts`) |
| `render.ts` | Handlebars context + render `.hbs` / `.partial.hbs` |
| `merge/marker.ts` | Delimited-block merge for `CLAUDE.md` / `AGENTS.md` |
| `merge/json.ts` | Deep JSON merge (user-wins on arrays) for `.mcp.json`, `settings.json` |
| `merge/append.ts` | Idempotent line-append for `.gitignore` |
| `enumerate.ts` | Resolve the file set a profile-list ships |
| `plan.ts` + `execute.ts` | Build an operation plan, then execute (plan-before-write) |
| `doctor.ts` | Lightweight installed-state health check |
| `types.ts` / `ux.ts` | Shared types; intro/plan/next-steps printing |

**Install flow**
```
resolve profiles → enumerate files → render → scan conflicts (simulate merges)
→ build plan (create / merge / skip) → print plan → confirm (unless --no-prompts/--dry-run)
→ execute → print next-steps
```

**Merge strategy per file kind**
| File | Strategy | Why |
|---|---|---|
| `CLAUDE.md`, `AGENTS.md` | marker block | Re-run updates only the scaffold block; user's own text above/below is untouched |
| `.mcp.json`, `.claude/settings.json` | json-merge (user-wins) | Preserve user keys; add scaffold servers/hooks |
| `.gitignore` | append (idempotent) | Add ignores without dupes |
| `ORG.md` (if `--org`), Serena seeds | skip-if-exists | Seed once; never clobber user edits |
| everything else (agents, commands, skills) | create (conflict → ask/skip/overwrite) | Owned by scaffold |

---

## 5. Profiles (15) + `_shared`

**`ProfileDef` shape**
```ts
interface ProfileDef {
  name: string;
  description: string;
  templateDir: string;
  extraMcp: string[];              // keys into the _shared MCP catalog
  minClaudeCodeVersion?: string;   // optional preflight warning
}
```
> Deliberately simpler than upstream: no `ruleFamily`, `autoPolicy`, or `recommendedWorkflow` (those served non-dev governance we dropped).

**Registry**
| Group | Profile | Description | extraMcp |
|---|---|---|---|
| Backend | `dotnet-mvc` | .NET 9 + ASP.NET Core MVC + EF Core + xUnit | `postgres`, `github` |
| | `python` | Python 3.12 + FastAPI + uv + ruff + pytest | — |
| | `go` | Go 1.24 + net/http + pgx + slog | — |
| | `express` | Node 20 + Express 5 + TS strict + Jest + Zod | `github` |
| Frontend | `next` | Next.js App Router + React 19 + TS strict | `figma`, `pencil` |
| | `react` | React 19 SPA — Vite + Router + TanStack Query + Tailwind + Vitest/Playwright | `figma`, `pencil` |
| Mobile | `flutter` | Flutter 3.x + Riverpod/Bloc + dio | `figma`, `pencil` |
| | `react-native` | RN New Arch + Expo Router + NativeWind + Reanimated + Maestro | `figma`, `pencil` |
| DevOps | `devops-aws` | Terraform + AWS (ECS, RDS, IAM, Secrets, CloudWatch) | `github` |
| | `devops-azure` | Bicep/Terraform + Azure (AKS, App Service, Key Vault) | `github` |
| | `devops-gcp` | Terraform + GCP (GKE, Cloud Run, Cloud SQL, Secret Manager) | `github` |
| | `devops-docker` | Self-hosted Docker (Komodo GitOps + socket-proxy + Tailscale) | `github` |
| QA | `qa` | Manual QA — test cases, evidence capture | — |
| | `qa-automation` | Maestro (mobile) + Playwright (web) + Gherkin BDD | — |
| Docs | `tech-writer` | Diátaxis docs, terminology consistency, source-traced claims | — |

**Per-profile template contents**
- `1` role agent (`.claude/agents/<role>.md`) — the stack expert.
- `2` slash-commands (`.claude/commands/*.md`) — stack-specific actions (e.g. `next` → `next-route`, `next-component`).
- `1–2` skills (`.claude/skills/<name>/SKILL.md`) — stack disciplines (e.g. `react` → `react-19-suspense-boundaries`, `react-actions-mutations`).
- `1` `CLAUDE.md.partial.hbs` — the **Stack Conventions** block (architecture, naming, `test`/`lint`/`format` commands, do & don't).
- (P2) `reference/architecture.md` — canonical structure spec for the stack.

**`_shared` (always installed)**
- `AGENTS.md` — 13 rules, tightened for dev, **+ a short Data-safety rule** (the useful bit folded out of ORG.md).
- `CLAUDE.md` skeleton with the scaffold marker block (see §6).
- `.serena/` memory tree (`memories/{decisions,services,backlog,comms/{active,resolved}}`, `checkpoint/`, `INDEX.md`, `project.yml`).
- Commands: `boot`, `checkpoint`, `memory`, `escalate`, `create-issue` (**retargeted to the user's own repo** — see §12).
- `.claude/hooks/session-start.{ps1,sh}` — reminder-only SessionStart hook + `settings.json` wiring.
- `.mcp.json` with `serena` + `context7`; **MCP catalog** for `extraMcp` resolution: `figma`, `pencil`, `github`, `postgres` (add more as needed).

**MCP catalog (`_shared`)**
| Key | Server | Used by |
|---|---|---|
| `serena` | Serena memory (uvx) | all (base) |
| `context7` | Library docs | all (base) |
| `figma` | Figma design | FE + mobile |
| `pencil` | Pencil `.pen` editor | FE + mobile |
| `github` | GitHub | devops, express, dotnet-mvc |
| `postgres` | Postgres | dotnet-mvc |

---

## 6. `CLAUDE.md` / `AGENTS.md` optimization

**`CLAUDE.md`** — one scaffold-owned marker block (`<!-- agentkit:start -->` … `:end`), target **~5–6 KB** core + a small profile partial. Above the block is a user-editable project-context zone (single source of project truth; replaces standalone ORG.md).

| # | Section | Note |
|---|---|---|
| 1 | Session Boot Protocol | Serena → checkpoint → targeted reads; **one** diagram |
| 2 | Knowledge Source Priority | Serena-first; source code last resort |
| 3 | Superpowers Workflow | 7 phases as a **table** (no large mermaid) |
| 4 | Serena Memory + Checkpoint | Read/write rules + mandatory end-of-session checkpoint |
| 5 | **Stack Conventions** | **Injected from the profile partial** — the dev value-add |
| 6 | Org Context (optional) | Only a pointer, and only if `ORG.md` exists |

Cut from upstream: doc-first rule family, POLICY governance pack, agent-org 3-role section, exec/data/people workflow presets, most mermaid.

**`AGENTS.md`** — keep the **13 behavioral rules** (already dev-oriented), tighten wording. Add a concise **Data-safety** rule: never log PII, never paste secrets/credentials into external tools/MCP. (This is the one genuinely-dev-relevant slice of the old ORG.md data policy.)

**`ORG.md`** — **not shipped by default.** Product/domain context lives in the CLAUDE.md user zone; data-safety lives in AGENTS.md. `--org` (or a wizard toggle) seeds a minimal `ORG.md` only for teams that want a shared, multi-repo context file.

---

## 7. Idempotency & re-run behavior

- Marker-block merge: the second run replaces the block content in place; identical content ⇒ no-op. User text outside the block is never touched.
- JSON merge is **user-wins on arrays** (won't silently drop user allow-rules or MCP servers) — surfaced in next-steps if a legacy shape is detected.
- `--dry-run` prints the exact plan (create/merge/skip per file) with zero writes.

---

## 8. Doctor (health check)

Read-only, non-destructive, exits non-zero only on ERROR findings:
- `.mcp.json` present & valid JSON; referenced env vars set (warn if missing).
- `.claude/settings.json` valid; SessionStart hook path exists.
- Serena memory tree present.
- Claude Code version vs any profile `minClaudeCodeVersion`.
- `--json` for machine-readable output.

---

## 9. Testing strategy (Rule 9 — tests encode *why*)

- **Unit** (`vitest`): `merge/marker` (re-run updates block, preserves user text), `merge/json` (user-wins arrays), `merge/append` (no dupes), `render` (handlebars context), `plan` (create vs merge vs skip decisions).
- **Integration**: install one/each profile into a temp dir fixture, assert file set + idempotency (install twice → second run is a no-op diff).
- A test must be able to **fail when the merge/plan business logic changes** — e.g. assert that user content survives a re-run, not just that a file exists.

---

## 10. P2 outline — Source Architect (deferred, own spec)

**Two entry points, one source of truth.**

**A) Greenfield — `agentkit new <stack> [name]`** (deterministic CLI):
1. Run the official generator (`dotnet new`, `create-next-app`, `npm create vite`, `flutter create`, `create-expo-app`, `uv init`, `go mod init`, express template).
2. Apply a deterministic **architecture overlay** from `templates/init/<stack>/**`.
3. Install the Claude config (= `agentkit <profile>`).
4. Point the user to `/scaffold-review`.

**B) Existing project — `source-architect` agent + `/scaffold-structure`** (in Claude Code):
- Detect stack → compare to `reference/architecture.md` → propose missing pieces → **create only on approval** (additive, surgical — Rule 3; fail-loud on ambiguity — Rule 12).

**Proposed standard architecture per stack** (opinionated defaults; refined in P2 spec):
| Stack | Official tool | Standard architecture |
|---|---|---|
| dotnet-mvc | `dotnet new mvc` | Layered: Controllers → Services → Repositories → Domain/Entities, EF Core, DI, xUnit |
| python | `uv init` + FastAPI | routers/ services/ repositories/ schemas/ models/ core/ + pytest |
| go | `go mod init` | cmd/ internal/{handler,service,repo,domain} pkg/ |
| express | template | src/{routes,controllers,services,repositories,middleware,schemas} + Jest |
| next | create-next-app | App Router feature-first: app/ components/ features/ lib/ server(actions)/ |
| react | create vite | src/{routes,components,features,hooks,lib,api} + TanStack Query |
| flutter | flutter create | lib/{features/*, core, shared} + Riverpod/Bloc |
| react-native | create-expo-app | app/(expo-router) features/ components/ lib/ (New Arch) |

DevOps profiles → IaC/CI skeleton instead of app source. `qa` / `tech-writer` → config only (no `new`).

---

## 11. Success criteria (P1)

- `npx @ndtl/agentkit <profile>` installs the expected file set into a project.
- Re-run is **idempotent**: only the marker block updates; user content and user JSON keys survive.
- `--list`, `--doctor`, `--dry-run`, `--no-prompts <profile>`, multi-profile compose all work.
- `CLAUDE.md` core stays ≤ ~6 KB; Stack Conventions injected from the selected profile.
- `ORG.md` absent unless `--org`.
- `npm run build` + `vitest` green; package is `npm publish`-able under `@ndtl`.

---

## 12. Open questions / assumptions

1. **npm scope `@ndtl`** — **not yet created.** Before first publish the user must register the `@ndtl` org/user on npm. Fallbacks if unavailable: unscoped `agentkit` (if the name is free), or a different scope. Does not block P1 development (only publish).
2. **`create-issue` target** — **resolved.** GitHub owner is the login `ngoduythanhlongwork-stack` (not the display name `ndtl`, and not the npm scope `@ndtl`). Command targets `ngoduythanhlongwork-stack/agentkit`, assignee `ngoduythanhlongwork-stack`. The repo does not exist on GitHub yet — create it before the command is usable.
3. **Exact per-stack architecture conventions** — defaults in §10 are opinionated; final shapes decided in the P2 spec.
4. **express official generator** — no first-party `create-express`; P2 will ship a maintained template instead.
5. **Content authoring depth** — P1 authors agent/command/skill/partial content per profile; volume is significant but mechanical (15 profiles). Plan will sequence this to avoid one giant step.
