import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { parseEspnFinalEventIds } from "./parseEspnScoreboard";

const fixtureDir = path.dirname(fileURLToPath(import.meta.url));

describe("parseEspnFinalEventIds", () => {
  it("should return only final events when scoreboard includes in-progress games", () => {
    const jsonText = readFileSync(
      path.join(fixtureDir, "fixtures", "scoreboard-20251203.json"),
      "utf8",
    );

    const events = parseEspnFinalEventIds(jsonText);

    assert.deepEqual(events, [{ eventId: "401810179" }]);
  });
});