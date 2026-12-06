import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { DEFAULT_AUTH_ACCESS_TOKEN_TTL_MINUTES } from "../constants";
import { INVALID_AUTH_ACCESS_TOKEN_TTL_MINUTES_ERROR } from "../errors";
import { parseAuthAccessTokenTtlMinutes } from "./parseAuthAccessTokenTtlMinutes";

describe("parseAuthAccessTokenTtlMinutes", () => {
  it("should fall back to 15 when AUTH_ACCESS_TOKEN_TTL_MINUTES is missing", () => {
    const result = parseAuthAccessTokenTtlMinutes({ raw: undefined });

    assert.deepEqual(result, {
      ok: true,
      minutes: DEFAULT_AUTH_ACCESS_TOKEN_TTL_MINUTES,
    });
  });

  it("should fail when AUTH_ACCESS_TOKEN_TTL_MINUTES is less than 1", () => {
    const result = parseAuthAccessTokenTtlMinutes({ raw: "0" });

    assert.deepEqual(result, {
      ok: false,
      error: INVALID_AUTH_ACCESS_TOKEN_TTL_MINUTES_ERROR,
    });
  });
});