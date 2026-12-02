import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

const stylesPath = join(
  dirname(fileURLToPath(import.meta.url)),
  "../src/components/hitRateCard/hitRateCardStyles.ts",
);

const hexPattern = /#[0-9A-Fa-f]{3,8}\b/g;

describe("hitRateCardStyles", () => {
  it("should contain no hard-coded hex colour values", () => {
    const source = readFileSync(stylesPath, "utf8");
    const matches = source.match(hexPattern) ?? [];

    assert.equal(matches.length, 0);
  });
});