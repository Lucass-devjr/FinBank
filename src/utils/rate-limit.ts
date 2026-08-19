const requests = new Map<string, { count: number; resetTime: number }>();

const WINDOW_MS = 60_000;
const MAX_REQUESTS = 30;
const CLEANUP_INTERVAL = 5 * 60_000;

let lastCleanup = Date.now();

function cleanup(): void {
  const now = Date.now();
  if (now - lastCleanup < CLEANUP_INTERVAL) return;
  lastCleanup = now;
  requests.forEach((value, key) => {
    if (now > value.resetTime) {
      requests.delete(key);
    }
  });
}

export function rateLimit(identifier: string): { allowed: boolean; remaining: number } {
  cleanup();
  const now = Date.now();
  const entry = requests.get(identifier);

  if (!entry || now > entry.resetTime) {
    requests.set(identifier, { count: 1, resetTime: now + WINDOW_MS });
    return { allowed: true, remaining: MAX_REQUESTS - 1 };
  }

  entry.count++;
  const allowed = entry.count <= MAX_REQUESTS;
  return { allowed, remaining: Math.max(0, MAX_REQUESTS - entry.count) };
}
