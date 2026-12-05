import assert from "node:assert/strict";
import { describe, it, afterEach } from "node:test";

import {
  HIT_RATE_API_PATH,
  LOGIN_API_PATH,
} from "psp_course_work/shared/api/paths";

import {
  checkRateLimit,
  rateLimitedJsonResponse,
  resetRateLimitStoreForTests,
  retryAfterSecondsForWindow,
  RATE_LIMIT_AUTH_PER_MIN,
  RATE_LIMIT_DEFAULT_PER_MIN,
  RATE_LIMIT_HIT_RATE_PER_MIN,
  RATE_LIMIT_UNKNOWN_CLIENT_IP,
  RATE_LIMIT_WINDOW_MS,
  resolveClientIp,
  resolveRateLimitKey,
  setRateLimitClockForTests,
} from "./rateLimit";

const makeRequest = (props: {
  url?: string;
  authorization?: string | null;
  forwardedFor?: string | null;
}): Request => {
  const {
    url = "http://localhost/api/watchlist",
    authorization = null,
    forwardedFor = null,
  } = props;
  const headers = new Headers();
  if (authorization !== null) {
    headers.set("authorization", authorization);
  }
  if (forwardedFor !== null) {
    headers.set("x-forwarded-for", forwardedFor);
  }
  return new Request(url, { headers });
};

const fixedClock = (nowMs: number): { nowMs: () => number } => ({
  nowMs: (): number => nowMs,
});

const exhaustLimit = (props: {
  request: Request;
  pathname: string;
  limit: number;
}): void => {
  const { request, pathname, limit } = props;
  for (let i = 0; i < limit; i += 1) {
    checkRateLimit({ request, pathname });
  }
};

afterEach(() => {
  resetRateLimitStoreForTests();
  setRateLimitClockForTests(null);
});

describe("resolveClientIp", () => {
  it("should use the first x-forwarded-for value when present", () => {
    const request = makeRequest({ forwardedFor: "203.0.113.1, 10.0.0.2" });

    assert.equal(resolveClientIp({ request }), "203.0.113.1");
  });

  it("should return unknown when x-forwarded-for is missing", () => {
    const request = makeRequest({});

    assert.equal(resolveClientIp({ request }), RATE_LIMIT_UNKNOWN_CLIENT_IP);
  });
});

describe("resolveRateLimitKey", () => {
  it("should key by bearer token when authorization is valid", () => {
    const request = makeRequest({ authorization: "Bearer secret-token" });

    assert.equal(resolveRateLimitKey({ request }), "token:secret-token");
  });

  it("should key by ip when authorization is absent", () => {
    const request = makeRequest({ forwardedFor: "198.51.100.9" });

    assert.equal(resolveRateLimitKey({ request }), "ip:198.51.100.9");
  });
});

describe("checkRateLimit", () => {
  it("should deny the next request when the auth window is full", () => {
    const windowStart = 1_700_000_000_000;
    setRateLimitClockForTests(fixedClock(windowStart));

    const loginRequest = makeRequest({
      url: `http://localhost${LOGIN_API_PATH}`,
      forwardedFor: "1.2.3.4",
    });

    exhaustLimit({
      request: loginRequest,
      pathname: LOGIN_API_PATH,
      limit: RATE_LIMIT_AUTH_PER_MIN,
    });

  const blocked = checkRateLimit({
      request: loginRequest,
      pathname: LOGIN_API_PATH,
    });

    assert.equal(blocked.allowed, false);
  });

  it("should not share login limits between different client ips", () => {
    const windowStart = 1_700_000_050_000;
    setRateLimitClockForTests(fixedClock(windowStart));

    const firstIp = makeRequest({
      url: `http://localhost${LOGIN_API_PATH}`,
      forwardedFor: "10.0.0.1",
    });
    const secondIp = makeRequest({
      url: `http://localhost${LOGIN_API_PATH}`,
      forwardedFor: "10.0.0.2",
    });

    exhaustLimit({
      request: firstIp,
      pathname: LOGIN_API_PATH,
      limit: RATE_LIMIT_AUTH_PER_MIN,
    });

    const otherStillAllowed = checkRateLimit({
      request: secondIp,
      pathname: LOGIN_API_PATH,
    });

    assert.equal(otherStillAllowed.allowed, true);
  });

  it("should allow requests again after the fixed window resets", () => {
    const windowStart = 1_700_000_000_000;
    setRateLimitClockForTests(fixedClock(windowStart));

    const request = makeRequest({
      url: `http://localhost${HIT_RATE_API_PATH}`,
      authorization: "Bearer user-a",
    });

    exhaustLimit({
      request,
      pathname: HIT_RATE_API_PATH,
      limit: RATE_LIMIT_HIT_RATE_PER_MIN,
    });

    setRateLimitClockForTests(
      fixedClock(windowStart + RATE_LIMIT_WINDOW_MS + 1),
    );

    const afterReset = checkRateLimit({ request, pathname: HIT_RATE_API_PATH });

    assert.equal(afterReset.allowed, true);
  });

  it("should use the default limit for unlisted API paths", () => {
    const windowStart = 1_700_000_100_000;
    setRateLimitClockForTests(fixedClock(windowStart));

    const request = makeRequest({
      url: "http://localhost/api/watchlist",
      authorization: "Bearer member",
    });

    exhaustLimit({
      request,
      pathname: "/api/watchlist",
      limit: RATE_LIMIT_DEFAULT_PER_MIN,
    });

    const blocked = checkRateLimit({ request, pathname: "/api/watchlist" });

    assert.equal(blocked.allowed, false);
  });
});

describe("retryAfterSecondsForWindow", () => {
  it("should return seconds until the current window ends", () => {
    const windowStartMs = 1_700_000_000_000;
    const nowMs = windowStartMs + 45_000;

    const seconds = retryAfterSecondsForWindow({ nowMs, windowStartMs });

    assert.equal(seconds, 15);
  });
});

describe("rateLimitedJsonResponse", () => {
  it("should return rate_limited in the json body", async () => {
    const response = rateLimitedJsonResponse({ retryAfterSeconds: 12 });
    const body = (await response.json()) as { error: string };

    assert.equal(body.error, "rate_limited");
  });

  it("should set Retry-After on the response", () => {
    const response = rateLimitedJsonResponse({ retryAfterSeconds: 12 });

    assert.equal(response.headers.get("Retry-After"), "12");
  });
});