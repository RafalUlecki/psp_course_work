import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { shouldRefreshAccessToken } from "../src/auth/refresh/shouldRefreshAccessToken";

describe("shouldRefreshAccessToken", () => {
  it("should return true when now is within the refresh buffer of expiry", () => {
    const result = shouldRefreshAccessToken({
      accessExpiresAt: "2026-01-01T00:10:00.000Z",
      nowMs: Date.parse("2026-01-01T00:09:30.000Z"),
      bufferMs: 60_000,
    });

    assert.equal(result, true);
  });

  it("should return false when expiry is far in the future", () => {
    const result = shouldRefreshAccessToken({
      accessExpiresAt: "2026-01-01T01:00:00.000Z",
      nowMs: Date.parse("2026-01-01T00:00:00.000Z"),
      bufferMs: 60_000,
    });

    assert.equal(result, false);
  });
});