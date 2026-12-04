import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isSafeInternalReturnPath } from "./isSafeInternalReturnPath";

describe("isSafeInternalReturnPath", () => {
  it("should return true when the path is an internal app route", () => {
    assert.equal(isSafeInternalReturnPath("/watchlist"), true);
  });

  it("should return false when the path is an open redirect", () => {
    assert.equal(isSafeInternalReturnPath("//evil.example"), false);
  });
});