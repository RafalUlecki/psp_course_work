import { parseAuthorizationHeader } from "@/src/lib/auth/parseAuthorizationHeader";
import { LOGIN_API_PATH } from "@/src/lib/auth/publicApiRoutes";

export { LOGIN_API_PATH };

/** Fixed window length for all API rate limits (ms). */
export const RATE_LIMIT_WINDOW_MS = 60_000;

/** Default cap for most authenticated API routes (requests per window). */
export const RATE_LIMIT_DEFAULT_PER_MIN = 60;

/** Cap for GET /api/hit-rate (hover + debounced line slider stays well under this). */
export const RATE_LIMIT_HIT_RATE_PER_MIN = 120;

/** Cap for sign-in and other token-issuing endpoints (requests per window). */
export const RATE_LIMIT_AUTH_PER_MIN = 10;

export const HIT_RATE_API_PATH = "/api/hit-rate";

/** Used when no client IP can be inferred (e.g. missing x-forwarded-for). */
export const RATE_LIMIT_UNKNOWN_CLIENT_IP = "unknown";

/**
 * In-memory counters for a single Node process. Horizontal scaling or multiple
 * instances would need a shared store (e.g. Redis) so limits apply globally.
 */
const store = new Map<string, RateLimitWindow>();

interface RateLimitWindow {
  count: number;
  windowStartMs: number;
}

interface RateLimitClock {
  nowMs: () => number;
}

const defaultClock: RateLimitClock = {
  nowMs: (): number => Date.now(),
};

let clock: RateLimitClock = defaultClock;

interface ResolveLimitPerWindowProps {
  pathname: string;
}

const resolveLimitPerWindow = (props: ResolveLimitPerWindowProps): number => {
  const { pathname } = props;

  if (pathname === HIT_RATE_API_PATH) {
    return RATE_LIMIT_HIT_RATE_PER_MIN;
  }

  if (pathname === LOGIN_API_PATH) {
    return RATE_LIMIT_AUTH_PER_MIN;
  }

  return RATE_LIMIT_DEFAULT_PER_MIN;
};

interface ResolveRateLimitKeyProps {
  request: Request;
}

export const resolveRateLimitKey = (props: ResolveRateLimitKeyProps): string => {
  const { request } = props;
  const parsed = parseAuthorizationHeader({
    authorizationHeader: request.headers.get("authorization"),
  });

  if (parsed.ok) {
    return `token:${parsed.rawToken}`;
  }

  return `ip:${resolveClientIp({ request })}`;
};

interface ResolveClientIpProps {
  request: Request;
}

export const resolveClientIp = (props: ResolveClientIpProps): string => {
  const { request } = props;
  const forwarded = request.headers.get("x-forwarded-for");

  if (forwarded !== null) {
    const first = forwarded.split(",")[0]?.trim();
    if (first !== undefined && first.length > 0) {
      return first;
    }
  }

  return RATE_LIMIT_UNKNOWN_CLIENT_IP;
};

interface PruneExpiredWindowsProps {
  nowMs: number;
}

const pruneExpiredWindows = (props: PruneExpiredWindowsProps): void => {
  const { nowMs } = props;
  const cutoff = nowMs - RATE_LIMIT_WINDOW_MS;

  for (const [key, window] of store) {
    if (window.windowStartMs < cutoff) {
      store.delete(key);
    }
  }
};

interface RateLimitStoreKeyProps {
  pathname: string;
  limitPerWindow: number;
  rateLimitKey: string;
}

const buildStoreKey = (props: RateLimitStoreKeyProps): string => {
  const { pathname, limitPerWindow, rateLimitKey } = props;
  return `${pathname}:${limitPerWindow}:${rateLimitKey}`;
};

interface CurrentWindowStartProps {
  nowMs: number;
}

const currentWindowStartMs = (props: CurrentWindowStartProps): number => {
  const { nowMs } = props;
  return Math.floor(nowMs / RATE_LIMIT_WINDOW_MS) * RATE_LIMIT_WINDOW_MS;
};

interface RetryAfterSecondsProps {
  nowMs: number;
  windowStartMs: number;
}

export const retryAfterSecondsForWindow = (
  props: RetryAfterSecondsProps,
): number => {
  const { nowMs, windowStartMs } = props;
  const windowEndMs = windowStartMs + RATE_LIMIT_WINDOW_MS;
  const remainingMs = Math.max(0, windowEndMs - nowMs);
  return Math.max(1, Math.ceil(remainingMs / 1000));
};

export interface RateLimitAllowed {
  allowed: true;
}

export interface RateLimitDenied {
  allowed: false;
  retryAfterSeconds: number;
}

export type RateLimitCheckResult = RateLimitAllowed | RateLimitDenied;

interface CheckRateLimitProps {
  request: Request;
  pathname: string;
}

export const checkRateLimit = (props: CheckRateLimitProps): RateLimitCheckResult => {
  const { request, pathname } = props;
  const nowMs = clock.nowMs();
  pruneExpiredWindows({ nowMs });

  const limitPerWindow = resolveLimitPerWindow({ pathname });
  const rateLimitKey = resolveRateLimitKey({ request });
  const storeKey = buildStoreKey({ pathname, limitPerWindow, rateLimitKey });
  const alignedStartMs = currentWindowStartMs({ nowMs });

  const existing = store.get(storeKey);
  if (existing === undefined || existing.windowStartMs !== alignedStartMs) {
    store.set(storeKey, { count: 1, windowStartMs: alignedStartMs });
    return { allowed: true };
  }

  if (existing.count >= limitPerWindow) {
    return {
      allowed: false,
      retryAfterSeconds: retryAfterSecondsForWindow({
        nowMs,
        windowStartMs: alignedStartMs,
      }),
    };
  }

  existing.count += 1;
  return { allowed: true };
};

interface RateLimitedJsonResponseProps {
  retryAfterSeconds: number;
  headers?: Record<string, string>;
}

export const rateLimitedJsonResponse = (
  props: RateLimitedJsonResponseProps,
): Response => {
  const { retryAfterSeconds, headers = {} } = props;
  return Response.json(
    { error: "rate_limited" },
    {
      status: 429,
      headers: {
        ...headers,
        "Retry-After": String(retryAfterSeconds),
      },
    },
  );
};

interface WithRateLimitProps {
  request: Request;
  handler: () => Promise<Response>;
  responseHeaders?: Record<string, string>;
}

export const withRateLimit = async (
  props: WithRateLimitProps,
): Promise<Response> => {
  const { request, handler, responseHeaders } = props;

  if (request.method === "OPTIONS") {
    return handler();
  }

  const pathname = new URL(request.url).pathname;
  const limit = checkRateLimit({ request, pathname });

  if (!limit.allowed) {
    return rateLimitedJsonResponse({
      retryAfterSeconds: limit.retryAfterSeconds,
      headers: responseHeaders,
    });
  }

  return handler();
};

export const setRateLimitClockForTests = (testClock: RateLimitClock | null): void => {
  clock = testClock ?? defaultClock;
};

export const resetRateLimitStoreForTests = (): void => {
  store.clear();
};