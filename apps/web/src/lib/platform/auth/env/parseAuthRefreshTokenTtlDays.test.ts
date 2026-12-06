import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { DEFAULT_AUTH_REFRESH_TOKEN_TTL_DAYS } from "../constants";
import { INVALID_AUTH_REFRESH_TOKEN_TTL_DAYS_ERROR } from "../errors";
import { parseAuthRefreshTokenTtlDays } from "./parseAuthRefreshTokenTtlDays";

describe("parseAuthRefreshTokenTtlDays", () => {
  it("should fall back to 30 when AUTH_REFRESH_TOKEN_TTL_DAYS is missing", () => {
    const result = parseAuthRefreshTokenTtlDays({ raw: undefined });

    assert.deepEqual(result, {
      ok: true,
      days: DEFAULT_AUTH_REFRESH_TOKEN_TTL_DAYS,
    });
  });

  it("should fail when AUTH_REFRESH_TOKEN_TTL_DAYS is not a number", () => {
    const result = parseAuthRefreshTokenTtlDays({ raw: "abc" });

    assert.deepEqual(result, {
      ok: false,
      error: INVALID_AUTH_REFRESH_TOKEN_TTL_DAYS_ERROR,
    });
  });
});