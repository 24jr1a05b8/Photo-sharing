export class DriveHttpError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'DriveHttpError';
    this.status = status;
  }
}

export interface BackoffOptions {
  retries?: number;
  baseMs?: number;
  maxMs?: number;
  sleep?: (ms: number) => Promise<void>;
}

/** Retry on rate limits and server errors. ASSUMPTION: Drive signals rate limits with 403, 429 or 5xx. */
export function isRetryable(err: unknown): boolean {
  if (!(err instanceof DriveHttpError)) return false;
  return err.status === 403 || err.status === 429 || err.status >= 500;
}

export async function withBackoff<T>(fn: () => Promise<T>, opts: BackoffOptions = {}): Promise<T> {
  const {
    retries = 5,
    baseMs = 500,
    maxMs = 15_000,
    sleep = (ms) => new Promise((r) => setTimeout(r, ms)),
  } = opts;
  let attempt = 0;
  for (;;) {
    try {
      return await fn();
    } catch (err) {
      if (attempt >= retries || !isRetryable(err)) throw err;
      const delay = Math.min(maxMs, baseMs * 2 ** attempt) * (0.5 + Math.random() / 2);
      await sleep(delay);
      attempt++;
    }
  }
}
