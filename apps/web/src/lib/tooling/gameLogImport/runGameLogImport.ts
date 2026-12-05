import {
  defaultImportSince,
  eachUtcDateFromSince,
  formatYyyymmddUtc,
} from "./defaultImportSince";
import { mapEspnSummaryToRows } from "./mapEspnSummaryToRows";
import { parseEspnFinalEventIds } from "./parseEspnScoreboard";
import type {
  GameLogImportCounts,
  GameLogImportResult,
  RunGameLogImportProps,
} from "./types/runGameLogImport";

const emptyCounts = (): GameLogImportCounts => ({
  gamesFetched: 0,
  rowsInserted: 0,
  rowsSkipped: 0,
});

const formatErrorMessage = (thrown: Error | string): string =>
  thrown instanceof Error ? thrown.message : thrown;

export const runGameLogImport = async (
  props: RunGameLogImportProps,
): Promise<GameLogImportResult> => {
  const {
    since,
    now = new Date(),
    provider,
    db,
    refreshRuns,
    lock,
    settleAfterImport,
    onFailure,
  } = props;

  const acquired = await lock.tryAcquire();
  if (!acquired) {
    console.log("Import skipped: another import job holds the advisory lock.");
    return { outcome: "locked", counts: emptyCounts() };
  }

  const startedAt = new Date();
  const counts = emptyCounts();

  try {
    const playersByNormalizedName = await db.loadPlayersByNormalizedName();
    const sinceDate =
      since.getTime() > now.getTime() ? defaultImportSince(now) : since;

    for (const date of eachUtcDateFromSince({ since: sinceDate, through: now })) {
      const dateYyyymmdd = formatYyyymmddUtc(date);
      const scoreboardJson = await provider.fetchScoreboard({ dateYyyymmdd });
      const events = parseEspnFinalEventIds(scoreboardJson);

      for (const event of events) {
        const summaryJson = await provider.fetchSummary({
          eventId: event.eventId,
        });
        const mapped = mapEspnSummaryToRows({
          jsonText: summaryJson,
          eventId: event.eventId,
          playersByNormalizedName,
        });
        const upserted = await db.upsertGameLogsForEvent({ rows: mapped.rows });

        counts.gamesFetched += 1;
        counts.rowsInserted += upserted.inserted;
        counts.rowsSkipped +=
          upserted.skipped + mapped.playersUnresolved;
      }
    }

    await refreshRuns.recordRefreshRun({
      startedAt,
      finishedAt: new Date(),
      status: "ok",
      gamesInserted: counts.rowsInserted,
    });

    const settle =
      settleAfterImport !== undefined ? await settleAfterImport() : undefined;

    return { outcome: "ok", counts, settle };
  } catch (thrown) {
    const message = formatErrorMessage(
      thrown instanceof Error || typeof thrown === "string"
        ? thrown
        : new Error(String(thrown)),
    );

    onFailure?.({ message });

    await refreshRuns.recordRefreshRun({
      startedAt,
      finishedAt: new Date(),
      status: "failed",
      gamesInserted: counts.rowsInserted,
      error: message,
    });

    return { outcome: "failed", counts, error: message };
  } finally {
    await lock.release();
  }
};

export const logImportResult = (result: GameLogImportResult): void => {
  const { outcome, counts } = result;
  console.log(`Import outcome: ${outcome}`);
  console.log(`Games fetched: ${counts.gamesFetched}`);
  console.log(`Rows inserted: ${counts.rowsInserted}`);
  console.log(`Rows skipped: ${counts.rowsSkipped}`);

  if (result.settle !== undefined) {
    console.log(
      `Predictions settled: ${result.settle.settledCount} still-pending: ${result.settle.skippedCount}`,
    );
  }

  if (result.error !== undefined) {
    console.error(`Import error: ${result.error}`);
  }
};