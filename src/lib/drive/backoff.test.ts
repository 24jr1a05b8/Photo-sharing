import { describe, expect, it, vi } from 'vitest';
import { DriveHttpError, withBackoff } from './backoff';

const noSleep = async () => {};

describe('withBackoff', () => {
  it('retries retryable errors then succeeds', async () => {
    const fn = vi
      .fn()
      .mockRejectedValueOnce(new DriveHttpError(429, 'rate'))
      .mockResolvedValue('ok');
    await expect(withBackoff(fn, { sleep: noSleep })).resolves.toBe('ok');
    expect(fn).toHaveBeenCalledTimes(2);
  });
  it('does not retry non-retryable errors', async () => {
    const fn = vi.fn().mockRejectedValue(new DriveHttpError(404, 'nope'));
    await expect(withBackoff(fn, { sleep: noSleep })).rejects.toThrow('nope');
    expect(fn).toHaveBeenCalledTimes(1);
  });
  it('gives up after the retry limit', async () => {
    const fn = vi.fn().mockRejectedValue(new DriveHttpError(503, 'down'));
    await expect(withBackoff(fn, { retries: 2, sleep: noSleep })).rejects.toThrow('down');
    expect(fn).toHaveBeenCalledTimes(3);
  });
});
