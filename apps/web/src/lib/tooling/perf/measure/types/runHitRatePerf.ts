import type {
  DemoCsvSize,
  MachineConditions,
} from "../../cli/types/collectConditions";
import type { PerfFetch } from "../../request/types/fetchLike";
import type { LatencySummary } from "../../report/types/percentile";

export interface RunHitRatePerfProps {
  baseUrl: string;
  measuredCount: number;
  warmupCount: number;
  csvText: string;
  fetchImpl: PerfFetch;
  nowMs: () => number;
  measuredAt: Date;
  machine: MachineConditions;
  command: string;
  extensionClientHeaders?: Record<string, string>;
  perfEnv?: {
    PERF_EXTENSION_ORIGIN?: string;
  };
}

export interface RunHitRatePerfSuccess {
  ok: true;
  report: string;
  summary: LatencySummary;
  authRequired: boolean;
  typicalPassed: boolean;
  csvSize: DemoCsvSize;
  playerGameCount: number;
}

export interface RunHitRatePerfFailure {
  ok: false;
  error: string;
}

export type RunHitRatePerfResult =
  | RunHitRatePerfSuccess
  | RunHitRatePerfFailure;