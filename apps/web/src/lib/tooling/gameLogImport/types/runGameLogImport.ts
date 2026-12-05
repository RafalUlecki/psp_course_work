import type { DataRefreshRunWriter } from "../../dataRefreshRuns/types/recordRefreshRun";
import type { SettlePredictionsResult } from "../../../domains/predictionLog/settlePredictions";
import type { EspnGameLogProvider } from "./espnProvider";

export type ImportRunOutcome = "ok" | "failed" | "locked";

export interface GameLogImportCounts {
  gamesFetched: number;
  rowsInserted: number;
  rowsSkipped: number;
}

export interface GameLogImportResult {
  outcome: ImportRunOutcome;
  counts: GameLogImportCounts;
  error?: string;
  settle?: SettlePredictionsResult;
}

export interface ImportAdvisoryLock {
  tryAcquire: () => Promise<boolean>;
  release: () => Promise<void>;
}

export interface GameLogImportDb {
  loadPlayersByNormalizedName: () => Promise<Map<string, number>>;
  upsertGameLogsForEvent: (props: {
    rows: import("./importedGameLogRow").ImportedGameLogRow[];
  }) => Promise<{ inserted: number; skipped: number }>;
}

export interface RunGameLogImportProps {
  since: Date;
  now?: Date;
  provider: EspnGameLogProvider;
  db: GameLogImportDb;
  refreshRuns: DataRefreshRunWriter;
  lock: ImportAdvisoryLock;
  settleAfterImport?: () => Promise<SettlePredictionsResult>;
  onFailure?: (props: { message: string }) => void;
}