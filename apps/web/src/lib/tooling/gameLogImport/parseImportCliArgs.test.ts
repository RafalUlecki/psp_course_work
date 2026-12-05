import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseImportCliArgs } from "./parseImportCliArgs";

describe("parseImportCliArgs", () => {
  it("should parse --since YYYY-MM-DD when flag is present", () => {
    const result = parseImportCliArgs(["--since", "2025-12-01"]);

    assert.equal(result.since?.toISOString(), "2025-12-01T00:00:00.000Z");
  });
});