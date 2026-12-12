# Tasks

Status: `[ ]` todo, `[~]` in progress, `[x]` done. Work in order. Time estimates are rough guesses.

## Phase 0: Spike (1 to 2 days), use `phase0/`

- [ ] **T0.1** Download 200 to 500 photos from a past event into `phase0/data/photos/`. Put 3 to 5 selfies in `phase0/data/selfies/`. Fill `phase0/data/labels.csv` (see `labels.example.csv`). _Never commit this folder._
- [ ] **T0.2** Run `phase0/embed_faces.py` to produce `scores.csv` and timings.
- [ ] **T0.3** Run `phase0/evaluate.py`. Choose HIGH and LOW thresholds and the detector/embedder pair. Check each model's license.
- [ ] **T0.4** Record CPU time per image.
- [ ] **T0.5** Write `docs/PHASE0_RESULTS.md` and update `src/lib/face/thresholds.ts`, `docs/DECISIONS.md`.
- [ ] **T0.6** Verify with a real public Drive folder: file listing, pagination, `thumbnailLink` availability without sign-in, and usable thumbnail sizes.
- **Gate:** acceptable precision and recall, otherwise change model or resolution before Phase 1.

## Phase 1: Core web (1 to 2 weeks)

- [ ] **T1.1** Project setup: done in this scaffold. Verify `npm run build` passes on your machine.
- [ ] **T1.2** IndexedDB layer: migrations module, tests (add `fake-indexeddb` as a dev dependency, with approval).
- [ ] **T1.3** Face worker: load models, detect, align, embed, match. Must match Phase 0 results within tolerance. Main thread stays responsive.
- [ ] **T1.4** Enrollment flow: consent, 3 to 5 selfies, quality checks, save profile. (FR-01, FR-11)
- [ ] **T1.5** Drive lister: parse link, validate folder, list with recursion and pagination, backoff. (FR-02, FR-03)
- [ ] **T1.6** Scan orchestrator: worker pool, progress, ETA, pause, resume, cancel. (FR-04)
- [ ] **T1.7** Results grid, Maybe tab, viewer. (FR-05, FR-06)
- [ ] **T1.8** Download originals with count and size preview. (FR-07)

## Phase 2: Persistence and polish (1 week)

- [ ] **T2.1** Saved events, reopen with prior results. (FR-08)
- [ ] **T2.2** Incremental re-scan by checksum. (FR-09)
- [ ] **T2.3** Decisions on Maybe photos.
- [ ] **T2.4** PWA: icons, service worker (Workbox), offline shell. (FR-12)
- [ ] **T2.5** Resume a scan after refresh.

## Phase 3: Hardening (1 week)

- [ ] **T3.1** Performance tuning and batching.
- [ ] **T3.2** Error and empty states.
- [ ] **T3.3** Privacy screens, delete-my-data, clear cache. (FR-10)
- [ ] **T3.4** Cross-browser and mobile testing.
- [ ] **T3.5** README and docs final pass. Visual design pass.

## Acceptance examples

- **T1.3:** on the labelled Phase 0 set the worker returns the same matches as the Python spike within the agreed tolerance.
- **T1.5:** lists a folder with nested subfolders and more than 1000 images, ignores non-images, recovers from a simulated 429.
- **T1.6:** pause and resume work, and reopening the tab does not rescan finished files.

## Definition of done (Priority 1)

Enroll on a phone, paste a public Drive folder with nested folders and several hundred photos, get Results and Maybe
with acceptable precision and recall, download originals, reopen and scan only new photos, delete data works.
Only then start Priority 2 (see `docs/SPEC.md` section 12).
