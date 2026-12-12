# Phase 0: accuracy spike (Python)

Goal: measure how well face matching works on your own event photos before building the app.

## Setup
```bash
cd phase0
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

## Data (never commit; `phase0/data/` is git-ignored)
```
phase0/data/selfies/   3 to 5 clear selfies of you
phase0/data/photos/    200 to 500 photos from one past event
phase0/data/labels.csv filename,contains_me   (1 if you are visibly in the photo, else 0)
```
See `labels.example.csv`.

## Run
```bash
python embed_faces.py            # writes data/scores.csv and prints timing
python evaluate.py               # precision/recall sweep and suggested thresholds
```

## Notes
- `embed_faces.py` uses InsightFace as one candidate. **Its pretrained models are for non-commercial research use.** Fine for this experiment; check licenses before shipping anything. Try other models too and record results in `docs/PHASE0_RESULTS.md`.
- `embed_faces.py` has not been run against real data by the author of this scaffold. Expect to adjust it (model name, install steps, image loading).
- `evaluate.py` was tested on synthetic scores.
- Choose HIGH for precision, LOW for recall. Do not copy thresholds from anywhere else.
