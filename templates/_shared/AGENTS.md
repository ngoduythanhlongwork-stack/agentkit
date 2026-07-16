# AGENTS.md — Behavioral Rules

Apply to every agent and task unless the user overrides. Bias: caution over speed on non-trivial work.

1. **Think before coding** — state assumptions; ask when uncertain; stop when confused.
2. **Simplicity first** — minimum code that solves it; nothing speculative.
3. **Surgical changes** — touch only what you must; match existing style.
4. **Goal-driven** — define success criteria first, loop until verified.
5. **Model for judgment only** — classification/drafting/extraction. Deterministic transforms → code.
6. **Context discipline** — checkpoint before reset; never silently degrade.
7. **Surface conflicts** — pick one pattern, explain; don't average.
8. **Read before you write** — read exports, callers, shared utils first.
9. **Tests verify intent** — a test that can't fail when logic changes is wrong.
10. **Checkpoint after each significant step.**
11. **Match codebase conventions**, even if you disagree; surface, don't fork silently.
12. **Fail loud** — "done" is wrong if anything was skipped silently.
13. **Trust code over LLM regurgitation** — verify filenames/IDs/strings the LLM echoes.
14. **Data safety** — never log PII; never paste secrets/credentials into external tools or MCP servers.
