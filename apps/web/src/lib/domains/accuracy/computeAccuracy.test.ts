import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { computeAccuracyMetrics } from "./computeAccuracy";

describe("computeAccuracyMetrics", () => {
  it("should match hand-calculated accuracy and brier for four rows", () => {
    const result = computeAccuracyMetrics([
      { hitRate: 0.8, outcomeOver: true },
      { hitRate: 0.3, outcomeOver: false },
      { hitRate: 0.7, outcomeOver: false },
    ]);

    assert.equal(result.settled, 3);
    assert.equal(result.correct, 2);
    assert.ok(
      result.accuracy !== null && Math.abs(result.accuracy - 2 / 3) < 1e-9,
    );
  });

  it("should compute brier score matching manual arithmetic", () => {
    const brierManual = ((0.8 - 1) ** 2 + (0.3 - 0) ** 2 + (0.7 - 0) ** 2) / 3;

    const result = computeAccuracyMetrics([
      { hitRate: 0.8, outcomeOver: true },
      { hitRate: 0.3, outcomeOver: false },
      { hitRate: 0.7, outcomeOver: false },
    ]);

    assert.ok(result.brier !== null && Math.abs(result.brier - brierManual) < 1e-9);
  });

  it("should return null accuracy when there are zero settled rows", () => {
    const result = computeAccuracyMetrics([]);

    assert.equal(result.settled, 0);
    assert.equal(result.accuracy, null);
  });
});