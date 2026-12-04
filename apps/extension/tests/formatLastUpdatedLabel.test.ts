import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { formatLastUpdatedLabel } from "../src/components/hitRateCard/utils/formatLastUpdatedLabel";

const NOW = Date.parse("2026-12-04T14:00:00.000Z");

describe("formatLastUpdatedLabel", () => {
  it("should return Updated just now when the timestamp is under one minute old", () => {
    const label = formatLastUpdatedLabel({
      lastUpdatedAtIso: "2026-12-04T13:59:30.000Z",
      nowMs: NOW,
    });

    assert.equal(label, "Updated just now");
  });

  it("should return Updated 5 m ago when the timestamp is five minutes old", () => {
    const label = formatLastUpdatedLabel({
      lastUpdatedAtIso: "2026-12-04T13:55:00.000Z",
      nowMs: NOW,
    });

    assert.equal(label, "Updated 5 m ago");
  });

  it("should return Updated 2 h ago when the timestamp is two hours old", () => {
    const label = formatLastUpdatedLabel({
      lastUpdatedAtIso: "2026-12-04T12:00:00.000Z",
      nowMs: NOW,
    });

    assert.equal(label, "Updated 2 h ago");
  });

  it("should return Updated 3 d ago when the timestamp is three days old", () => {
    const label = formatLastUpdatedLabel({
      lastUpdatedAtIso: "2026-12-01T14:00:00.000Z",
      nowMs: NOW,
    });

    assert.equal(label, "Updated 3 d ago");
  });
});