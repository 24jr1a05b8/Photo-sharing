# AGENTS.md

Instructions for AI coding agents (VS Code agent, Antigravity, Cursor, Codex, Claude Code, etc.).
Read this file first, then `docs/AI_RULES.md`, `docs/SPEC.md` and `docs/TASKS.md`.

## Project

FaceDrop: a client-side web app. The user enrolls their face once, pastes a Google Drive event folder link,
and the app finds the photos they appear in, on the device, then downloads the originals.

## Current phase

**Priority 1 only** (event photo finder). Start at Phase 0 (`phase0/`, tasks T0.x), then Phase 1.
Priority 2 features (friend auto-sharing, OAuth, native background sync, server mode, other cloud providers)
are **deferred**. Do not implement, scaffold or stub them.

## Stack

TypeScript (strict), React, Vite, Tailwind CSS v4, IndexedDB via `idb`, ONNX Runtime Web (added in T1.3),
Vitest. No backend in Priority 1.

## Commands

```
npm install
npm run dev         # dev server
npm run typecheck   # tsc
npm run lint        # eslint
npm test            # vitest (single run)
npm run build       # typecheck + production build
```

All four of typecheck, lint, test and build must pass before a task is called done.

## Hard rules (summary; full list in docs/AI_RULES.md)

1. Priority 1 only. Ask before adding dependencies.
2. Never send photos, selfies, face crops or embeddings to any server. Only Google Drive API calls are allowed.
3. Never persist embeddings of non-matching faces. Never log embeddings or image bytes.
4. Heavy work (decode, detect, embed, match) runs in Web Workers.
5. All storage goes through `src/lib/db`. All Drive calls go through `src/lib/drive` with backoff.
6. Do not invent API behavior or thresholds. Thresholds come from Phase 0 measurements.
7. Mark assumptions with `// ASSUMPTION:`. Do not claim done unless acceptance criteria were run and passed.
8. One task at a time, in the order in `docs/TASKS.md`. Update `docs/CHANGELOG.md` and `docs/DECISIONS.md`.

## Where things live

```
src/features/{enroll,events,results}   UI per feature
src/lib/face       matching logic, worker protocol, pipeline (stub)
src/lib/drive      link parsing, Drive client, backoff
src/lib/db         IndexedDB access (single entry point)
src/workers        face.worker.ts (stub)
src/types          shared types (schema source of truth with docs/SPEC.md section 6)
phase0/            Python spike to measure accuracy before building the real pipeline
docs/              spec, rules, tasks, decisions, changelog
```
