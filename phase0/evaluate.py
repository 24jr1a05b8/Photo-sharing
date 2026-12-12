"""Sweep thresholds and report precision/recall.

Inputs:  data/scores.csv (filename,best_score,...) and data/labels.csv (filename,contains_me)
Usage:   python evaluate.py [--scores PATH] [--labels PATH] [--min-precision 0.95] [--min-recall 0.90]

Photos with no detected face have best_score -1 and count as "not matched".
Suggested HIGH = lowest threshold whose precision >= --min-precision.
Suggested LOW  = highest threshold whose recall >= --min-recall.
These are suggestions. Look at the table and the failure cases before choosing.
"""
import argparse
import csv
from pathlib import Path

DATA = Path(__file__).parent / "data"


def read_scores(path):
    with open(path, newline="") as fh:
        return {r["filename"]: float(r["best_score"]) for r in csv.DictReader(fh)}


def read_labels(path):
    with open(path, newline="") as fh:
        return {r["filename"]: int(r["contains_me"]) for r in csv.DictReader(fh)}


def sweep(scores, labels, start=0.20, stop=0.70, step=0.01):
    names = [n for n in labels if n in scores]
    positives = sum(labels[n] for n in names)
    rows = []
    t = start
    while t <= stop + 1e-9:
        tp = sum(1 for n in names if scores[n] >= t and labels[n] == 1)
        fp = sum(1 for n in names if scores[n] >= t and labels[n] == 0)
        precision = tp / (tp + fp) if (tp + fp) else float("nan")
        recall = tp / positives if positives else float("nan")
        f1 = 2 * precision * recall / (precision + recall) if (tp and precision + recall) else 0.0
        rows.append((round(t, 2), tp, fp, precision, recall, f1))
        t += step
    return rows, len(names), positives


def suggest(rows, min_precision, min_recall):
    high = next((r[0] for r in rows if r[3] == r[3] and r[3] >= min_precision), None)
    low = None
    for r in rows:
        if r[4] == r[4] and r[4] >= min_recall:
            low = r[0]  # keeps updating: ends at the highest threshold that still meets recall
    if high is not None and low is not None and low > high:
        low = high  # LOW must not exceed HIGH (happens when the scores separate cleanly)
    return high, low


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--scores", default=DATA / "scores.csv")
    ap.add_argument("--labels", default=DATA / "labels.csv")
    ap.add_argument("--min-precision", type=float, default=0.95)
    ap.add_argument("--min-recall", type=float, default=0.90)
    a = ap.parse_args()

    scores, labels = read_scores(a.scores), read_labels(a.labels)
    rows, n, pos = sweep(scores, labels)
    print(f"{n} labelled photos with scores, {pos} contain you\n")
    print("thr    tp   fp  precision  recall    f1")
    for t, tp, fp, p, r, f in rows:
        print(f"{t:.2f}  {tp:4d} {fp:4d}   {p:7.3f}  {r:7.3f}  {f:6.3f}")
    high, low = suggest(rows, a.min_precision, a.min_recall)
    print(f"\nSuggested HIGH (precision >= {a.min_precision}): {high}")
    print(f"Suggested LOW  (recall >= {a.min_recall}): {low}")
    if high is None:
        print("No threshold reached the precision target. Try another model or a larger scan size.")


if __name__ == "__main__":
    main()
