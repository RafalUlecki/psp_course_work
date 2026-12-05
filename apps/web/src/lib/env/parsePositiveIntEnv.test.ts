import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parsePositiveIntEnv } from "./parsePositiveIntEnv";

const INVALID = "Invalid value.";

describe("parsePositiveIntEnv", () => {
  it("should return default when raw is undefined", () => {
    const result = parsePositiveIntEnv({
      raw: undefined,
      defaultValue: 14,
      invalidError: INVALID,
    });

    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.value, 14);
    }
  });

  it("should return parsed value when raw is a positive integer string", () => {
    const result = parsePositiveIntEnv({
      raw: " 30 ",
      defaultValue: 14,
      invalidError: INVALID,
    });

    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.value, 30);
    }
  });

  it("should return error when raw is zero", () => {
    const result = parsePositiveIntEnv({
      raw: "0",
      defaultValue: 14,
      invalidError: INVALID,
    });

    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.error, INVALID);
    }
  });
});