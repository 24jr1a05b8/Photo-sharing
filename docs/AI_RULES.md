# AI Rules and Workflow

For any AI coding assistant working in this repository. `AGENTS.md` summarizes these rules.

## Rules

### Scope

1. Build Priority 1 only. Do not implement, scaffold or stub Priority 2 features, even if they seem easy.
2. If a request seems to need a Priority 2 feature, stop and ask.
3. Do not add dependencies without stating why and getting approval. Prefer the stack in `docs/SPEC.md`.

### Privacy and security

4. Never send photos, selfies, face crops or embeddings to any server or third party. Allowed network calls: Google Drive API and loading app assets.
5. Never persist embeddings of non-matching faces.
6. Never log embeddings, image bytes or URLs containing keys or tokens. Use redacted logs.
7. Never commit API keys, tokens, private photos or model files with unclear licenses. Keys go in environment variables.
8. Do not build any feature that searches for another person from their photo.

### Code quality

9. TypeScript strict mode. No `any` without a comment explaining why.
10. All heavy computation (decode, detect, embed, match) runs in Web Workers, never on the main thread.
11. Store data only through `src/lib/db`. No `localStorage` for biometric data.
12. Every Drive call goes through `src/lib/drive` with backoff on 403 and 429.
13. Handle errors per file. One bad image must not stop a scan.
14. Keep functions small and typed. Shared types live in `src/types`.

### Honesty

15. Do not invent API behavior, parameters or thresholds. If unsure, say so and check the official docs or run a small experiment.
16. Mark assumptions with a `// ASSUMPTION:` comment and list them in the task report.
17. Do not claim a task is done unless its acceptance criteria were actually run and passed. Report failures plainly.
18. Numeric thresholds and accuracy targets come from measured data (Phase 0), never from guesses presented as facts.

### Process

19. Work on one task at a time, in the order of `docs/TASKS.md`.
20. Write or update tests with the code. Matching and Drive-parsing logic need unit tests.
21. Keep changes small. Aim for pull requests under about 300 changed lines.
22. Update `docs/CHANGELOG.md` and `docs/DECISIONS.md` when behavior or architecture changes.
23. When requirements are ambiguous, ask one clear question instead of guessing.
24. If blocked, stop and report: what was tried, what failed, and the options.

## Per-task workflow loop

1. **Read** the task, its acceptance criteria and the relevant spec sections.
2. **Plan** briefly (files to touch, risks, assumptions) before coding.
3. **Implement** the smallest change that meets the acceptance criteria.
4. **Verify**: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, plus the manual check named in the task.
5. **Self-review**: scope, privacy, workers, per-file errors, tests and docs.
6. **Commit** (`feat:`, `fix:`, `test:`, `docs:`, `refactor:`, `chore:`) on a branch `feat/<task-id>-short-name` and open a PR.
7. **Report**: what changed, what was verified, what is still uncertain.

## Prompt template

```
Task: <ID and title from docs/TASKS.md>
Context: read AGENTS.md, docs/AI_RULES.md, docs/SPEC.md sections <list>
Goal: <one sentence>
Acceptance criteria: <copy from the task>
Constraints: Priority 1 only, no new dependencies, follow the AI rules
Output: plan first, then code, tests, and a short report
```
