import type { PerfFetch } from "../../request/types/fetchLike";

export interface ProbeHitRateAuthProps {
  baseUrl: string;
  extensionClientHeaders: Record<string, string>;
  fetchImpl: PerfFetch;
}

export interface ProbeHitRateAuthSuccess {
  ok: true;
  authRequired: boolean;
}

export interface ProbeHitRateAuthFailure {
  ok: false;
  error: string;
}

export type ProbeHitRateAuthResult =
  | ProbeHitRateAuthSuccess
  | ProbeHitRateAuthFailure;