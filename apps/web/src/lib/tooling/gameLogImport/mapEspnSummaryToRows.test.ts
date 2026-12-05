import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { buildPlayerNameMap } from "../../domains/players/playerNameMap";
import { mapEspnSummaryToRows } from "./mapEspnSummaryToRows";

const fixtureDir = path.dirname(fileURLToPath(import.meta.url));

describe("mapEspnSummaryToRows", () => {
  it("should map box score rows with opponent and venue when fixture is valid", () => {
    const jsonText = readFileSync(
      path.join(fixtureDir, "fixtures", "summary-401810179.json"),
      "utf8",
    );
    const playersByNormalizedName = buildPlayerNameMap([
      { id: 203924, name: "Jerami Grant" },
      { id: 1630596, name: "Evan Mobley" },
    ]);

    const result = mapEspnSummaryToRows({
      jsonText,
      eventId: "401810179",
      playersByNormalizedName,
    });

    assert.equal(result.sourceGameId, "401810179");
    assert.equal(result.rows.length, 2);
    assert.deepEqual(
      result.rows.find((row) => row.playerId === 203924),
      {
        playerId: 203924,
        sourceGameId: "401810179",
        gameDate: new Date("2025-12-04T00:00:00.000Z"),
        opponent: "CLE",
        venue: "away",
        pts: 16,
        reb: 5,
        ast: 6,
      },
    );
  });
});