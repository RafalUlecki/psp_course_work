import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { defaultImportSince, formatYyyymmddUtc } from "./defaultImportSince";

describe("defaultImportSince", () => {
  it("should cover the last two UTC days when now is midday", () => {
    const since = defaultImportSince(new Date("2025-12-05T12:00:00.000Z"));

    assert.equal(since.toISOString(), "2025-12-04T00:00:00.000Z");
  });
});

describe("formatYyyymmddUtc", () => {
  it("should format UTC dates as YYYYMMDD when given midnight UTC", () => {
    const formatted = formatYyyymmddUtc(new Date("2025-12-03T00:00:00.000Z"));

    assert.equal(formatted, "20251203");
  });
});