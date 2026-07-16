# @ndtl/agentkit

Lean, dev-focused Claude Code scaffolding CLI. Installs an optimized Claude Code toolkit (agents, slash-commands, skills, Serena memory, MCP wiring, and a tuned CLAUDE.md/AGENTS.md) into a dev project.

## Install

```bash
npx @ndtl/agentkit next        # install the Next.js profile into the current project
npx @ndtl/agentkit --list      # list profiles
npx @ndtl/agentkit --doctor    # health-check
```

## Profiles (Milestone 1 ships: next)

Backend: dotnet-mvc · python · go · express — Frontend: next · react — Mobile: flutter · react-native — DevOps: devops-aws/azure/gcp/docker — QA: qa · qa-automation — Docs: tech-writer

Re-running is idempotent: only the `<!-- agentkit:start -->…:end` block in CLAUDE.md/AGENTS.md updates; your own content is preserved.

## License
MIT
