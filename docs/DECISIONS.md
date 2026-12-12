# Decisions

Record architecture and tooling decisions here (newest first). Format: date, decision, reason, alternatives.

## 2026-12-12: Client-side first, no backend in Priority 1

Reason: privacy (no face data leaves the device), zero hosting cost, fits React/Tailwind skills.
Trade-offs: slower than a GPU server; no reliable background sync in a PWA. Server mode is Priority 2.

## 2026-12-12: TypeScript strict, Vite, Tailwind v4, idb, Vitest

Reason: type safety for a data-heavy app; fast tooling.

## Pending (decide in Phase 0)

- Detector and embedder models, with licenses
- HIGH and LOW thresholds
- Thumbnail size to scan
