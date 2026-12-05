import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  createMemorySettleStores,
  memoryPredictionRow,
} from "./memorySettleStores";
import { settlePredictions } from "./settlePredictions";

describe("settlePredictions", () => {
  it("should remain idempotent when settle runs twice", async () => {
    const memory = createMemorySettleStores({
      predictions: [
        memoryPredictionRow({
          id: "p1",
          playerId: 1,
          stat: "pts",
          line: 20.5,
          hitRate: 0.6,
          shownDate: new Date("2024-01-10T00:00:00.000Z"),
        }),
      ],
    });
    memory.seedGame({
      playerId: 1,
      gameDate: new Date("2024-01-10T00:00:00.000Z"),
      pts: 25,
      reb: 5,
      ast: 8,
    });
    const now = new Date("2024-01-11T00:00:00.000Z");

    await settlePredictions({
      store: memory.store,
      gameLogs: memory.gameLogs,
      now,
    });
    await settlePredictions({
      store: memory.store,
      gameLogs: memory.gameLogs,
      now,
    });

    const settled = memory.list().filter((row) => row.settledAt !== null);
    assert.equal(settled.length, 1);
    assert.equal(settled[0]?.actualValue, 25);
    assert.equal(settled[0]?.outcomeOver, true);
  });

  it("should stay unsettled when no game is within three days", async () => {
    const memory = createMemorySettleStores({
      predictions: [
        memoryPredictionRow({
          id: "p2",
          playerId: 2,
          stat: "pts",
          line: 10.5,
          hitRate: 0.5,
          shownDate: new Date("2024-02-01T00:00:00.000Z"),
        }),
      ],
    });
    memory.seedGame({
      playerId: 2,
      gameDate: new Date("2024-02-10T00:00:00.000Z"),
      pts: 30,
      reb: 5,
      ast: 5,
    });

    await settlePredictions({
      store: memory.store,
      gameLogs: memory.gameLogs,
    });

    assert.equal(memory.list()[0]?.settledAt, null);
  });

  it("should pick the first on-or-after game inside the window", async () => {
    const memory = createMemorySettleStores({
      predictions: [
        memoryPredictionRow({
          id: "p3",
          playerId: 3,
          stat: "reb",
          line: 8.5,
          hitRate: 0.55,
          shownDate: new Date("2024-03-01T00:00:00.000Z"),
        }),
      ],
    });
    memory.seedGame({
      playerId: 3,
      gameDate: new Date("2024-03-03T00:00:00.000Z"),
      pts: 10,
      reb: 12,
      ast: 1,
    });
    memory.seedGame({
      playerId: 3,
      gameDate: new Date("2024-03-02T00:00:00.000Z"),
      pts: 10,
      reb: 7,
      ast: 1,
    });

    await settlePredictions({
      store: memory.store,
      gameLogs: memory.gameLogs,
    });

    assert.equal(memory.list()[0]?.actualValue, 7);
    assert.equal(memory.list()[0]?.outcomeOver, false);
  });
});