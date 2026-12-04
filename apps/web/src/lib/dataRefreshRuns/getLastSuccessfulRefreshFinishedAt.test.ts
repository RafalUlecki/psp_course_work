import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createMemoryDataRefreshRunStore } from "./memoryDataRefreshRunStore";

describe("getLastSuccessfulRefreshFinishedAt", () => {
  it("should return null when no successful run exists", async () => {
    const store = createMemoryDataRefreshRunStore();

    const lastUpdatedAt =
      await store.reader.getLastSuccessfulRefreshFinishedAt();

    assert.equal(lastUpdatedAt, null);
  });

  it("should ignore failed runs when choosing the latest success", async () => {
    const store = createMemoryDataRefreshRunStore();
    const successFinishedAt = new Date("2026-12-04T12:00:00.000Z");

    await store.writer.recordRefreshRun({
      startedAt: new Date("2026-12-04T11:00:00.000Z"),
      finishedAt: successFinishedAt,
      status: "ok",
      gamesInserted: 10,
    });
    await store.writer.recordRefreshRun({
      startedAt: new Date("2026-12-04T13:00:00.000Z"),
      finishedAt: new Date("2026-12-04T13:05:00.000Z"),
      status: "failed",
      gamesInserted: 0,
      error: "timeout",
    });

    const lastUpdatedAt =
      await store.reader.getLastSuccessfulRefreshFinishedAt();

    assert.equal(lastUpdatedAt, successFinishedAt.toISOString());
  });

  it("should return the newest successful finishedAt when multiple ok runs exist", async () => {
    const store = createMemoryDataRefreshRunStore();
    const newerFinishedAt = new Date("2026-12-04T18:00:00.000Z");

    await store.writer.recordRefreshRun({
      startedAt: new Date("2026-12-04T10:00:00.000Z"),
      finishedAt: new Date("2026-12-04T10:05:00.000Z"),
      status: "ok",
      gamesInserted: 5,
    });
    await store.writer.recordRefreshRun({
      startedAt: new Date("2026-12-04T17:55:00.000Z"),
      finishedAt: newerFinishedAt,
      status: "ok",
      gamesInserted: 8,
    });

    const lastUpdatedAt =
      await store.reader.getLastSuccessfulRefreshFinishedAt();

    assert.equal(lastUpdatedAt, newerFinishedAt.toISOString());
  });
});