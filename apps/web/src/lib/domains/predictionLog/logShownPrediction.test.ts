import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { HitRateSuccessResponse } from "../hitRate/types/api";
import { createMemoryPredictionLogStore } from "./memoryPredictionLogStore";
import { logShownPrediction } from "./logShownPrediction";

const sampleBody = (
  overrides: Partial<HitRateSuccessResponse> = {},
): HitRateSuccessResponse => ({
  playerId: 203999,
  stat: "pts",
  line: 24.5,
  filters: { lastN: 10 },
  hitRate: 0.7,
  hits: 7,
  n: 10,
  games: [],
  lastUpdatedAt: null,
  ...overrides,
});

describe("logShownPrediction", () => {
  it("should create one row on first log", async () => {
    const memory = createMemoryPredictionLogStore();
    await logShownPrediction({
      userId: "user-a",
      body: sampleBody(),
      shownAt: new Date("2026-12-02T12:00:00.000Z"),
      store: memory.store,
    });

    assert.equal(memory.list().length, 1);
  });

  it("should dedupe repeat hovers on the same Vilnius day", async () => {
    const memory = createMemoryPredictionLogStore();
    const shownAt = new Date("2026-12-02T12:00:00.000Z");

    await logShownPrediction({
      userId: "user-a",
      body: sampleBody(),
      shownAt,
      store: memory.store,
    });
    await logShownPrediction({
      userId: "user-a",
      body: sampleBody({ hitRate: 0.8, hits: 8 }),
      shownAt: new Date("2026-12-02T18:00:00.000Z"),
      store: memory.store,
    });

    assert.equal(memory.list().length, 1);
  });

  it("should skip logging when n is 0", async () => {
    const memory = createMemoryPredictionLogStore();
    await logShownPrediction({
      userId: "user-a",
      body: sampleBody({ n: 0, hits: 0, hitRate: null }),
      shownAt: new Date("2026-12-02T12:00:00.000Z"),
      store: memory.store,
    });

    assert.equal(memory.list().length, 0);
  });

  it("should swallow store write errors", async () => {
    const failingStore = {
      upsertShown: async () => {
        throw new Error("db down");
      },
    };

    await assert.doesNotReject(async () => {
      await logShownPrediction({
        userId: "user-a",
        body: sampleBody(),
        shownAt: new Date("2026-12-02T12:00:00.000Z"),
        store: failingStore,
      });
    });
  });

  it("should create a second row when the line changes", async () => {
    const memory = createMemoryPredictionLogStore();
    const shownAt = new Date("2026-12-02T12:00:00.000Z");

    await logShownPrediction({
      userId: "user-a",
      body: sampleBody({ line: 24.5 }),
      shownAt,
      store: memory.store,
    });
    await logShownPrediction({
      userId: "user-a",
      body: sampleBody({ line: 25.5 }),
      shownAt,
      store: memory.store,
    });

    assert.equal(memory.list().length, 2);
  });
});