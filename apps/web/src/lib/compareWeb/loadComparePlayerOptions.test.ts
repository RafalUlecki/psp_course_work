import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadComparePlayerOptions } from "./loadComparePlayerOptions";

describe("loadComparePlayerOptions", () => {
  it("should sort options by normalized name with a numeric id tie-breaker", () => {
    const options = loadComparePlayerOptions();
    const ajIndex = options.findIndex((option) => option.id === 1631260);
    const ayoIndex = options.findIndex((option) => option.id === 1630245);

    assert.notEqual(ajIndex, -1);
    assert.notEqual(ayoIndex, -1);
    assert.ok(ajIndex < ayoIndex);
  });

  it("should return the same option order on repeated calls", () => {
    const first = loadComparePlayerOptions().map((option) => option.id);
    const second = loadComparePlayerOptions().map((option) => option.id);

    assert.deepEqual(first, second);
  });
});