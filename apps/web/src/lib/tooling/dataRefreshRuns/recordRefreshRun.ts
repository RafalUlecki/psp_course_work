import type { RecordRefreshRunInput } from "./types/recordRefreshRun";

interface DataRefreshRunCreateClient {
  dataRefreshRun: {
    create: (args: {
      data: {
        startedAt: Date;
        finishedAt: Date;
        status: "ok" | "failed";
        gamesInserted: number;
        error: string | null;
      };
    }) => Promise<unknown>;
  };
}

export const recordRefreshRun = async (
  input: RecordRefreshRunInput,
  db: DataRefreshRunCreateClient,
): Promise<void> => {
  const { startedAt, finishedAt, status, gamesInserted, error } = input;

  await db.dataRefreshRun.create({
    data: {
      startedAt,
      finishedAt,
      status,
      gamesInserted,
      error: error ?? null,
    },
  });
};