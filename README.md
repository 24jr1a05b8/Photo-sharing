# FaceDrop

Find your photos in an event photo folder. Enroll your face once, paste a Google Drive folder link, and the app
matches faces on your device and downloads the originals of photos you appear in.

**Status:** scaffold only. Matching, scanning and download are not built yet. Start at Phase 0.

## Quick start

```bash
npm install
cp .env.example .env.local   # add your Drive API key (needed from task T1.5)
npm run dev
```

Checks: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.

## What is here

| Path                                                                         | What                                                                                                                           |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `AGENTS.md`, `CLAUDE.md`, `.github/copilot-instructions.md`, `.agent/rules/` | Entry points for AI coding agents. They all point to `docs/AI_RULES.md`.                                                       |
| `docs/`                                                                      | `SPEC.md` (requirements, schema, architecture), `AI_RULES.md`, `TASKS.md`, `DECISIONS.md`, `CHANGELOG.md`, `PHASE0_RESULTS.md` |
| `phase0/`                                                                    | Python spike to measure face-matching accuracy before building the real pipeline                                               |
| `src/`                                                                       | React app: features, lib (face, drive, db, utils), worker stub, types                                                          |
| `public/models/`                                                             | Place for ONNX models (git-ignored)                                                                                            |

## How to work with an AI agent

1. Open the folder in VS Code (or Antigravity). Agents read `AGENTS.md` first.
2. Give the agent one task at a time from `docs/TASKS.md`, using the prompt template in `docs/AI_RULES.md`.
3. Require the four checks to pass before accepting the work.

## Start here: Phase 0

See `phase0/README.md`. Do tasks T0.1 to T0.6 before building any real UI. If accuracy is poor, change the model or resolution first.

## Priorities

Priority 1 is the event photo finder. Friend auto-sharing and everything else in `docs/SPEC.md` section 12 comes only after it is done.

## Privacy

No photo, selfie or face embedding is sent anywhere in Priority 1. Never commit `phase0/data/` or model files with unclear licenses.
