import { describe, expect, it } from 'vitest';
import { mapWithConcurrency } from './batch';

describe('mapWithConcurrency', () => {
  it('keeps order and collects errors without throwing', async () => {
    const res = await mapWithConcurrency([1, 2, 3, 4], 2, async (n) => {
      if (n === 3) throw new Error('bad');
      return n * 2;
    });
    expect(res.map((r) => r.status)).toEqual(['fulfilled', 'fulfilled', 'rejected', 'fulfilled']);
    expect((res[3] as PromiseFulfilledResult<number>).value).toBe(8);
  });
  it('never exceeds the concurrency limit', async () => {
    let running = 0;
    let peak = 0;
    await mapWithConcurrency(
      Array.from({ length: 10 }, (_, i) => i),
      3,
      async () => {
        running++;
        peak = Math.max(peak, running);
        await new Promise((r) => setTimeout(r, 1));
        running--;
      },
    );
    expect(peak).toBeLessThanOrEqual(3);
  });
});
