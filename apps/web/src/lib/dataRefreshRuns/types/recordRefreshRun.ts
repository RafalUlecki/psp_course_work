import type { DataRefreshRunStatus } from "./dataRefreshRunStatus";

export interface RecordRefreshRunInput {
  startedAt: Date;
  finishedAt: Date;
  status: DataRefreshRunStatus;
  gamesInserted: number;
  error?: string | null;
}

export interface DataRefreshRunWriter {
  recordRefreshRun: (input: RecordRefreshRunInput) => Promise<void>;
}