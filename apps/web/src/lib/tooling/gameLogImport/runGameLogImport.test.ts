import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

import { createMemoryDataRefreshRunStore } from "../../tooling/dataRefreshRuns/memoryDataRefreshRunStore";
import { buildPlayerNameMap } from "../../domains/players/playerNameMap";
import { createMemoryGameLogImportDb } from "./memoryGameLogImportDb";
import { runGameLogImport } from "./runGameLogImport";
import type { EspnGameLogProvider } from "./types/espnProvider";
import type { ImportAdvisoryLock } from "./types/runGameLogImport";

const fixtureDir = path.dirname(fileURLToPath(import.meta.url));

const scoreboardFixture = readFileSync(
  path.join(fixtureDir, "fixtures", "scoreboard-20251203.json"),
  "utf8",
);
const summaryFixture = readFileSync(
  path.join(fixtureDir, "fixtures", "summary-401810179.json"),
  "utf8",
);

const createFixtureProvider = (): EspnGameLogProvider => ({
  fetchScoreboard: async () => scoreboardFixture,
  fetchSummary: async () => summaryFixture,
});

const createMemoryLock = (props: {
  acquired: boolean;
}): ImportAdvisoryLock => {
  return {
    tryAcquire: async () => props.acquired,
    release: async () => {},
  };
};

describe("runGameLogImport", () => {
  it("should insert rows on first run and zero on second run when fixtures repeat", async () => {
    const refreshStore = createMemoryDataRefreshRunStore();
    const players = buildPlayerNameMap([
      { id: 203924, name: "Jerami Grant" },
      { id: 1630596, name: "Evan Mobley" },
    ]);
    const memory = createMemoryGameLogImportDb({
      playersByNormalizedName: players,
    });
    const since = new Date("2025-12-03T00:00:00.000Z");
    const now = new Date("2025-12-03T23:00:00.000Z");

    const first = await runGameLogImport({
      since,
      now,
      provider: createFixtureProvider(),
      db: memory.db,
      refreshRuns: refreshStore.writer,
      lock: createMemoryLock({ acquired: true }),
    });

    const second = await runGameLogImport({
      since,
      now,
      provider: createFixtureProvider(),
      db: memory.db,
      refreshRuns: refreshStore.writer,
      lock: createMemoryLock({ acquired: true }),
    });

    assert.equal(first.outcome, "ok");
    assert.equal(first.counts.rowsInserted, 2);
    assert.equal(second.outcome, "ok");
    assert.equal(second.counts.rowsInserted, 0);
    assert.equal(second.counts.rowsSkipped, 2);
  });

  it("should exit early without recording refresh when advisory lock is held", async () => {
    const refreshStore = createMemoryDataRefreshRunStore();
    const memory = createMemoryGameLogImportDb({
      playersByNormalizedName: new Map(),
    });

    const result = await runGameLogImport({
      since: new Date("2025-12-03T00:00:00.000Z"),
      now: new Date("2025-12-05T12:00:00.000Z"),
      provider: createFixtureProvider(),
      db: memory.db,
      refreshRuns: refreshStore.writer,
      lock: createMemoryLock({ acquired: false }),
    });

    assert.equal(result.outcome, "locked");
  });

  it("should fail the run when provider returns non-JSON", async () => {
    const refreshStore = createMemoryDataRefreshRunStore();
    let hookMessage = "";
    const memory = createMemoryGameLogImportDb({
      playersByNormalizedName: buildPlayerNameMap([
        { id: 203924, name: "Jerami Grant" },
      ]),
    });
    const badProvider: EspnGameLogProvider = {
      fetchScoreboard: async () => "not-json",
      fetchSummary: async () => summaryFixture,
    };

    const result = await runGameLogImport({
      since: new Date("2025-12-03T00:00:00.000Z"),
      now: new Date("2025-12-05T12:00:00.000Z"),
      provider: badProvider,
      db: memory.db,
      refreshRuns: refreshStore.writer,
      lock: createMemoryLock({ acquired: true }),
      onFailure: (props) => {
        hookMessage = props.message;
      },
    });

    assert.equal(result.outcome, "failed");
    assert.match(result.error ?? "", /invalid JSON|missing expected events/i);
    assert.notEqual(hookMessage, "");
  });
});