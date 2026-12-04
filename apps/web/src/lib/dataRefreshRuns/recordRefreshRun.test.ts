import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createMemoryDataRefreshRunStore } from "./memoryDataRefreshRunStore";

describe("recordRefreshRun", () => {
  it("should expose lastUpdatedAt after a successful run is recorded", async () => {
    const store = createMemoryDataRefreshRunStore();
    const finishedAt = new Date("2026-12-04T15:00:00.000Z");

    await store.writer.recordRefreshRun({
      startedAt: new Date("2026-12-04T14:59:00.000Z"),
      finishedAt,
      status: "ok",
      gamesInserted: 42,
    });

    const lastUpdatedAt =
      await store.reader.getLastSuccessfulRefreshFinishedAt();

    assert.equal(lastUpdatedAt, finishedAt.toISOString());
  });
});