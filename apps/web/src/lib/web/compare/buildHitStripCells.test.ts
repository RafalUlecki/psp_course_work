import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { buildHitStripCells } from "./buildHitStripCells";

describe("buildHitStripCells", () => {
  it("should return two hit cells when two games clear the line", () => {
    const cells = buildHitStripCells({
      line: 10,
      games: [
        {
          gameDate: "2026-03-01T00:00:00.000Z",
          opponent: "MEM",
          venue: "away",
          value: 15,
        },
        {
          gameDate: "2026-02-28T00:00:00.000Z",
          opponent: "UTAH",
          venue: "home",
          value: 12,
        },
      ],
    });

    assert.deepEqual(cells, ["hit", "hit"]);
  });
});