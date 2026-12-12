# FaceDrop Specification (Priority 1)

Working name. Solo free-time project. Build the event photo finder first. Everything in section 12 waits.

## 1. Goal

Enroll your face once, paste an event link (Google Drive), and get only the photos you appear in, downloaded in full quality.
Participant-side: it works without the organizer's cooperation. Matching runs on the device.

## 2. Principles

1. Priority 1 first and finished before anything else.
2. Privacy first: no photo or face data leaves the browser.
3. Measure before building: accuracy is tested in Phase 0 before any UI work.
4. Small, verifiable steps with acceptance criteria.

## 3. Scope

**In (Priority 1):** public Drive folder links, one-time enrollment, recursive scan, on-device detection/embedding/matching,
Results grid plus Maybe tab, full-resolution download, saved events, incremental re-scan, delete-my-face and clear-cache.
**Not in Priority 1:** see section 12. **Non-goals:** searching for other people by their photo, storing others' face data,
social features, photo editing.

## 4. Functional requirements

| ID    | Requirement         | Acceptance criteria                                                                                                                 |
| ----- | ------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| FR-01 | Enroll face profile | 3 to 5 selfies, each checked for exactly one face, size and sharpness. Bad selfies rejected with a reason. Templates saved locally. |
| FR-02 | Add event by link   | Paste Drive folder URL, extract ID, validate access, show folder name and image count. Clear errors for invalid or private links.   |
| FR-03 | List images         | All images in folder and subfolders, paginated. Non-images ignored.                                                                 |
| FR-04 | Scan                | Each image processed in a Web Worker. Progress with count, speed, ETA. Pause, resume, cancel.                                       |
| FR-05 | Results             | score >= HIGH goes to Results, LOW to HIGH goes to Maybe. Viewer highlights the matched face.                                       |
| FR-06 | Review Maybe        | Promote or dismiss. Decisions remembered.                                                                                           |
| FR-07 | Download            | Selected or all results as originals (zip or direct save). Show count and total size first.                                         |
| FR-08 | Saved events        | Persist across sessions. Reopening shows prior results immediately.                                                                 |
| FR-09 | Incremental re-scan | Only unseen or changed files (checksum) are scanned.                                                                                |
| FR-10 | Privacy controls    | Delete-my-face-data and clear-cached-photos buttons, confirmed.                                                                     |
| FR-11 | Consent             | First-run explanation of local processing, explicit consent before enrollment, "enroll only yourself".                              |
| FR-12 | PWA                 | Installable, shell loads offline.                                                                                                   |

## 5. Non-functional requirements

- Performance: target under 1 second per thumbnail on a laptop (validate in Phase 0). UI stays responsive (workers).
- Memory: process in batches, release bitmaps, cap concurrent decodes.
- Accuracy: targets set from Phase 0 measurements (for example precision of 95 percent or better at HIGH). Do not hard-code before measuring.
- Privacy: zero upload of photos, selfies or embeddings. Non-matching embeddings never persisted.
- Reliability: backoff on Drive 403/429, resume after refresh, per-file errors never crash a scan.
- Accessibility: keyboard navigation, alt text, contrast, mobile-first.
- Browsers: latest Chrome and Edge, Chrome on Android, Safari on iOS best effort.

## 6. Database schema (IndexedDB `facedrop`, version 1)

Types live in `src/types/index.ts`; stores in `src/lib/db/index.ts`.

| Store      | Key               | Indexes                            | Purpose                 |
| ---------- | ----------------- | ---------------------------------- | ----------------------- |
| profile    | id ("me")         | none                               | face templates          |
| events     | id                | driveFolderId (unique), lastScanAt | saved links             |
| scanned    | [eventId, fileId] | eventId, status                    | one row per image seen  |
| decisions  | [eventId, fileId] | eventId                            | choices on Maybe photos |
| thumbCache | fileId            | lastUsed                           | LRU thumbnail cache     |
| meta       | key               | none                               | settings, schema info   |

Rules: profile.modelId mismatch means re-enroll. Never store embeddings of non-user faces (only best score and box).
Changes go through versioned migrations. "Delete my face data" clears profile, scanned match fields and decisions.
"Clear cache" clears thumbCache only.

## 7. Architecture

Client-side first. Drive API v3 from the browser with an API key (public folders). Face models via ONNX Runtime Web in Web Workers.
No backend. Trade-offs: slower than a GPU server, big folders can stall phones, a PWA cannot reliably sync in the background.

```
React PWA -> Web Worker pool (detect -> align -> embed -> match)
          -> IndexedDB (profile, events, scanned, decisions, thumbCache)
          -> Google Drive API v3 (list, thumbnails, download)
```

## 8. Core algorithms

**Enrollment:** capture 3 to 5 selfies; exactly one face each; reject if blurry (low Laplacian variance) or small (about 100 px or less);
align with 5 landmarks to 112x112; embed; L2-normalize; keep all as templates.

**Scan:** parse folder ID; list images (fields id, name, mimeType, size, md5Checksum, modifiedTime, thumbnailLink, imageMediaMetadata; pageSize 1000;
recurse); fetch a mid-size thumbnail (about 1024 px, verify in T0.6); detect and embed all faces in a worker; if few faces found retry at higher
resolution or tiled; match; save one ScannedRow per file.

**Matching:**

```
score = max over templates of cosine(face, template)
score >= HIGH -> match;  LOW <= score < HIGH -> maybe;  else none
```

HIGH 0.45 and LOW 0.35 are placeholders only. Phase 0 sets real values.

**Quality handling:** small faces (second pass), side profiles/sunglasses/masks (accept lower recall, Maybe tab), duplicates (perceptual hash),
EXIF rotation (normalize first), look-alikes (never auto-download Maybe), large folders (batch, pause/resume, cap concurrency).

## 9. Privacy and security

Process locally and say so in the UI. Explicit consent before enrollment. Delete button. No raw photos beyond the capped cache.
Tell users to enroll only themselves. Face data is legally sensitive (for example India's DPDP Act); get legal advice before any public launch.
Restrict the API key to the Drive API and your domains; never commit it. Check model licenses before publishing or monetizing.

## 10. Testing

Labelled set of 200 to 500 photos with 3 or 4 known people (private, never committed). Precision and recall across thresholds.
Unit tests: link parsing, pagination, backoff, tiers, migrations. Integration: worker on a small set. End to end (Playwright, add later with approval):
enroll, add event, scan, results, download, delete. Edge cases: blur, group photos, low light, sunglasses, nested folders, thousands of files,
private or deleted folder.

## 11. Risks

Accuracy on real photos (Phase 0 gate), phone performance, Drive quota or policy changes, thumbnail behavior differences, competitors, model licenses.

## 12. Priority 2 backlog (do not start before Priority 1 is done)

1. Restricted folders with Google sign-in (OAuth, app verification)
2. Other link types (Google Photos, Dropbox, OneDrive, iCloud), one at a time
3. Server turbo mode (FastAPI) if phone performance is a problem
4. Native app or server polling for background sync and push notifications
5. Accounts, cloud profile sync, friend-to-friend auto-sharing, shared albums, monetization

## 13. Open questions (resolve in Phase 0)

Best detector and embedder; real HIGH and LOW; thumbnail availability and size for public folders; phone processing capacity; best download method on your phone.
