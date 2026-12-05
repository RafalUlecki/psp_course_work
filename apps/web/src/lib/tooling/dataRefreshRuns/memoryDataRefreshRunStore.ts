import { getLastSuccessfulRefreshFinishedAt } from "./getLastSuccessfulRefreshFinishedAt";
import { recordRefreshRun } from "./recordRefreshRun";
import type { LastUpdatedAtReader } from "./types/getLastUpdatedAt";
import type {
  DataRefreshRunWriter,
  RecordRefreshRunInput,
} from "./types/recordRefreshRun";

interface StoredRefreshRun extends RecordRefreshRunInput {
  id: number;
}

interface MemoryDataRefreshRunDb {
  dataRefreshRun: {
    create: (args: {
      data: {
        startedAt: Date;
        finishedAt: Date;
        status: "ok" | "failed";
        gamesInserted: number;
        error: string | null;
      };
    }) => Promise<StoredRefreshRun>;
    findFirst: (args: {
      where: { status: "ok" };
      orderBy: { finishedAt: "desc" };
      select: { finishedAt: true };
    }) => Promise<{ finishedAt: Date } | null>;
  };
}

export const createMemoryDataRefreshRunStore = (): {
  writer: DataRefreshRunWriter;
  reader: LastUpdatedAtReader;
} => {
  const runs: StoredRefreshRun[] = [];
  let nextId = 1;

  const db: MemoryDataRefreshRunDb = {
    dataRefreshRun: {
      create: async (args) => {
        const row: StoredRefreshRun = {
          id: nextId,
          startedAt: args.data.startedAt,
          finishedAt: args.data.finishedAt,
          status: args.data.status,
          gamesInserted: args.data.gamesInserted,
          error: args.data.error,
        };
        nextId += 1;
        runs.push(row);
        return row;
      },
      findFirst: async (args) => {
        const matches = runs.filter(
          (run) => run.status === args.where.status,
        );
        if (matches.length === 0) {
          return null;
        }
        const latest = matches.reduce((best, run) =>
          run.finishedAt > best.finishedAt ? run : best,
        );
        return { finishedAt: latest.finishedAt };
      },
    },
  };

  return {
    writer: {
      recordRefreshRun: (input) => recordRefreshRun(input, db),
    },
    reader: {
      getLastSuccessfulRefreshFinishedAt: () =>
        getLastSuccessfulRefreshFinishedAt(db),
    },
  };
};