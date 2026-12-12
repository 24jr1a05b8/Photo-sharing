"""Compute, for each event photo, the best cosine score against your selfie templates.

UNTESTED against real data. Adjust as needed. See phase0/README.md.
Output: data/scores.csv with columns filename,best_score,n_faces,seconds
"""
import csv
import sys
import time
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps

try:
    from insightface.app import FaceAnalysis
except ImportError:
    sys.exit("Install requirements first: pip install -r requirements.txt")

DATA = Path(__file__).parent / "data"
SELFIES = DATA / "selfies"
PHOTOS = DATA / "photos"
OUT = DATA / "scores.csv"
IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp"}
MAX_SIDE = 1024  # mimics scanning a ~1024 px thumbnail. Try other sizes too.


def load_bgr(path: Path, max_side: int | None = None) -> np.ndarray:
    img = ImageOps.exif_transpose(Image.open(path)).convert("RGB")  # fixes EXIF rotation
    if max_side:
        img.thumbnail((max_side, max_side))
    return np.asarray(img)[:, :, ::-1].copy()  # RGB -> BGR


def normalize(v: np.ndarray) -> np.ndarray:
    return v / (np.linalg.norm(v) + 1e-12)


def main() -> None:
    app = FaceAnalysis(name="buffalo_l", providers=["CPUExecutionProvider"])
    app.prepare(ctx_id=-1, det_size=(640, 640))

    templates = []
    for p in sorted(SELFIES.iterdir()):
        if p.suffix.lower() not in IMAGE_EXTS:
            continue
        faces = app.get(load_bgr(p))
        if len(faces) != 1:
            print(f"skip selfie {p.name}: found {len(faces)} faces")
            continue
        templates.append(normalize(faces[0].embedding))
    if not templates:
        sys.exit("No usable selfies found in data/selfies")
    T = np.stack(templates)
    print(f"{len(templates)} selfie templates")

    rows = []
    for p in sorted(PHOTOS.iterdir()):
        if p.suffix.lower() not in IMAGE_EXTS:
            continue
        t0 = time.perf_counter()
        try:
            faces = app.get(load_bgr(p, MAX_SIDE))
        except Exception as e:  # one bad image must not stop the run
            print(f"error {p.name}: {e}")
            continue
        best = -1.0
        for f in faces:
            sims = T @ normalize(f.embedding)
            best = max(best, float(sims.max()))
        rows.append((p.name, best, len(faces), time.perf_counter() - t0))

    with open(OUT, "w", newline="") as fh:
        w = csv.writer(fh)
        w.writerow(["filename", "best_score", "n_faces", "seconds"])
        w.writerows(rows)

    secs = [r[3] for r in rows]
    if secs:
        print(f"{len(rows)} photos, mean {np.mean(secs):.2f}s, median {np.median(secs):.2f}s per image")
    print(f"wrote {OUT}")


if __name__ == "__main__":
    main()
