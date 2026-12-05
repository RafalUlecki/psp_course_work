import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { CompareQueryParam } from "../../domains/compare/query/compareQueryParam";
import { COMPARE_DEMO_PLAYER_ID_B } from "./demoDefaults";
import { mergeCompareFormFromSearchParams } from "./mergeCompareFormFromSearchParams";

describe("mergeCompareFormFromSearchParams", () => {
  it("should apply player A from the query when player B is omitted", () => {
    const params = new URLSearchParams({
      [CompareQueryParam.playerIdA]: "1629130",
      [CompareQueryParam.stat]: "pts",
      [CompareQueryParam.line]: "24.5",
      [CompareQueryParam.lastN]: "10",
    });

    const form = mergeCompareFormFromSearchParams(params);

    assert.equal(form.playerIdA, "1629130");
    assert.equal(form.playerIdB, COMPARE_DEMO_PLAYER_ID_B);
    assert.equal(form.stat, "pts");
    assert.equal(form.line, 24.5);
    assert.equal(form.lastN, 10);
  });
});