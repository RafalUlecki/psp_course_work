import type { HitRateFilters, HitRateGame } from "../../hitRate/types/api";
import type { StatKey } from "../../hitRate/types/computeHitRate";

export interface ComparePlayerSide {
  playerId: number;
  hitRate: number | null;
  hits: number;
  n: number;
  games: HitRateGame[];
}

export interface CompareSuccessResponse {
  stat: StatKey;
  line: number;
  filters: HitRateFilters;
  playerA: ComparePlayerSide;
  playerB: ComparePlayerSide;
}

export interface CompareErrorResponse {
  error: string;
}

export interface CompareSuccessHttpResult {
  status: 200;
  body: CompareSuccessResponse;
}

export interface CompareErrorHttpResult {
  status: 400;
  body: CompareErrorResponse;
}

export type CompareHttpResult = CompareSuccessHttpResult | CompareErrorHttpResult;

export interface CompareRequest {
  playerIdA: number;
  playerIdB: number;
  stat: StatKey;
  line: number;
  lastN?: number;
}