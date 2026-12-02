import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { resolveHitRateThresholdFill } from "psp_course_work/shared/design/resolveHitRateThresholdFill";

describe("resolveHitRateThresholdFill", () => {
  it("should return success when percent is at least 60", () => {
    assert.equal(resolveHitRateThresholdFill(60), "success");
  });

  it("should return destructive when percent is at most 40", () => {
    assert.equal(resolveHitRateThresholdFill(40), "destructive");
  });

  it("should return muted when percent is between 41 and 59", () => {
    assert.equal(resolveHitRateThresholdFill(50), "muted");
  });

  it("should return muted when percent is null", () => {
    assert.equal(resolveHitRateThresholdFill(null), "muted");
  });
});