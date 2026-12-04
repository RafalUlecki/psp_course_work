import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { HitRateGame } from "../src/components/hitRateCard/types/hitRateApi";
import {
  formatHitRateGameLogDate,
  formatHitRateGameLogOpponent,
  mapHitRateGameLogRow,
} from "../src/components/hitRateCard/utils/mapHitRateGameLogRow";

const sampleGame = (overrides: Partial<HitRateGame> = {}): HitRateGame => ({
  gameDate: "2026-03-18T00:00:00.000Z",
  opponent: "MEM",
  venue: "away",
  value: 22,
  ...overrides,
});

describe("mapHitRateGameLogRow", () => {
  it("should return 03-18 as the date label for a March 18 UTC game", () => {
    const row = mapHitRateGameLogRow({
      game: sampleGame(),
      line: 24.5,
    });

    assert.equal(row.dateLabel, "03-18");
  });

  it("should return @ MEM when the game is away", () => {
    const row = mapHitRateGameLogRow({
      game: sampleGame(),
      line: 24.5,
    });

    assert.equal(row.opponentLabel, "@ MEM");
  });

  it("should return miss when the value is not above the line", () => {
    const row = mapHitRateGameLogRow({
      game: sampleGame(),
      line: 24.5,
    });

    assert.equal(row.isHit, false);
  });

  it("should return vs BOS when the game is home", () => {
    const row = mapHitRateGameLogRow({
      game: sampleGame({ venue: "home", opponent: "BOS", value: 30 }),
      line: 24.5,
    });

    assert.equal(row.opponentLabel, "vs BOS");
  });

  it("should return hit when the value is above the line", () => {
    const row = mapHitRateGameLogRow({
      game: sampleGame({ venue: "home", opponent: "BOS", value: 30 }),
      line: 24.5,
    });

    assert.equal(row.isHit, true);
  });

  it("should format 11-08 from an ISO game date", () => {
    assert.equal(
      formatHitRateGameLogDate("2025-11-08T00:00:00.000Z"),
      "11-08",
    );
  });

  it("should prefix home games with vs in formatHitRateGameLogOpponent", () => {
    assert.equal(
      formatHitRateGameLogOpponent(sampleGame({ venue: "home" })),
      "vs MEM",
    );
  });
});