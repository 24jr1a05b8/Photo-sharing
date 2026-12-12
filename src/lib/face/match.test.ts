import { describe, expect, it } from 'vitest';
import { bestScore, classify, cosine, l2Normalize } from './match';

const v = (...n: number[]) => new Float32Array(n);

describe('cosine', () => {
  it('is 1 for identical, 0 for orthogonal, -1 for opposite', () => {
    expect(cosine(v(1, 0), v(1, 0))).toBeCloseTo(1);
    expect(cosine(v(1, 0), v(0, 1))).toBeCloseTo(0);
    expect(cosine(v(1, 0), v(-1, 0))).toBeCloseTo(-1);
  });
  it('throws on length mismatch', () => {
    expect(() => cosine(v(1), v(1, 2))).toThrow();
  });
  it('handles zero vectors', () => {
    expect(cosine(v(0, 0), v(1, 0))).toBe(0);
  });
});

describe('l2Normalize', () => {
  it('returns a unit vector', () => {
    const n = l2Normalize(v(3, 4));
    expect(Math.hypot(n[0]!, n[1]!)).toBeCloseTo(1);
  });
});

describe('bestScore', () => {
  it('takes the max over templates', () => {
    expect(bestScore(v(1, 0), [v(0, 1), v(1, 0)])).toBeCloseTo(1);
  });
});

describe('classify', () => {
  const t = { high: 0.5, low: 0.3 };
  it('assigns tiers at the boundaries', () => {
    expect(classify(0.5, t)).toBe('match');
    expect(classify(0.4, t)).toBe('maybe');
    expect(classify(0.3, t)).toBe('maybe');
    expect(classify(0.29, t)).toBe('none');
  });
});
