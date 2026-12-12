import type { Thresholds, Tier } from '@/types';

/** Cosine similarity. For L2-normalized vectors this equals the dot product. */
export function cosine(a: Float32Array, b: Float32Array): number {
  if (a.length !== b.length)
    throw new Error(`Embedding length mismatch: ${a.length} vs ${b.length}`);
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    const x = a[i] ?? 0;
    const y = b[i] ?? 0;
    dot += x * y;
    na += x * x;
    nb += y * y;
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  return denom === 0 ? 0 : dot / denom;
}

export function l2Normalize(v: Float32Array): Float32Array {
  let n = 0;
  for (let i = 0; i < v.length; i++) n += (v[i] ?? 0) ** 2;
  n = Math.sqrt(n);
  if (n === 0) return v.slice();
  const out = new Float32Array(v.length);
  for (let i = 0; i < v.length; i++) out[i] = (v[i] ?? 0) / n;
  return out;
}

/** Best score of one face against all of the user's templates. */
export function bestScore(face: Float32Array, templates: Float32Array[]): number {
  let best = -1;
  for (const t of templates) best = Math.max(best, cosine(face, t));
  return best;
}

export function classify(score: number, t: Thresholds): Tier {
  if (score >= t.high) return 'match';
  if (score >= t.low) return 'maybe';
  return 'none';
}
