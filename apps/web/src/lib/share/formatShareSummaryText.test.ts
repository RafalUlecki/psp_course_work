import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { formatShareSummaryText } from "./formatShareSummaryText";
import type { ShareCardModel } from "./types/shareCardModel";

const sampleModel = (
  overrides: Partial<ShareCardModel> = {},
): ShareCardModel => ({
  playerName: "LeBron James",
  stat: "PTS",
  line: 24.5,
  hitRate: 0.7,
  hits: 7,
  n: 10,
  gameHits: Array.from({ length: 10 }, () => true),
  ...overrides,
});

describe("formatShareSummaryText", () => {
  it("should include player stat line percent and PropHover when model is valid", () => {
    const text = formatShareSummaryText(sampleModel());

    assert.equal(
      text,
      "LeBron James · PTS over 24.5 · 70% (7/10, last 10) · PropHover",
    );
  });

  it("should use an em dash for percent when hit rate is null", () => {
    const text = formatShareSummaryText(sampleModel({ hitRate: null }));

    assert.equal(
      text,
      "LeBron James · PTS over 24.5 · —% (7/10, last 10) · PropHover",
    );
  });
});