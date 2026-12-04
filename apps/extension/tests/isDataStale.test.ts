import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { STALE_AFTER_HOURS } from "../src/components/hitRateCard/constants/dataFreshnessConstants";
import { isDataStale } from "../src/components/hitRateCard/utils/isDataStale";

const NOW = Date.parse("2026-12-04T14:00:00.000Z");

describe("isDataStale", () => {
  it("should return false when the data is newer than the stale threshold", () => {
    const stale = isDataStale({
      lastUpdatedAtIso: "2026-12-04T02:01:00.000Z",
      nowMs: NOW,
      staleAfterHours: STALE_AFTER_HOURS,
    });

    assert.equal(stale, false);
  });

  it("should return true when the data is exactly at the stale threshold", () => {
    const stale = isDataStale({
      lastUpdatedAtIso: "2026-12-04T02:00:00.000Z",
      nowMs: NOW,
      staleAfterHours: STALE_AFTER_HOURS,
    });

    assert.equal(stale, true);
  });

  it("should return true when the data is older than the stale threshold", () => {
    const stale = isDataStale({
      lastUpdatedAtIso: "2026-12-03T14:00:00.000Z",
      nowMs: NOW,
      staleAfterHours: STALE_AFTER_HOURS,
    });

    assert.equal(stale, true);
  });
});