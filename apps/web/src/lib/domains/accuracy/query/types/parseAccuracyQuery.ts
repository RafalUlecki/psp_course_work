import type { AccuracyDateRange } from "../accuracyQuerySchema";

export interface ParseAccuracyQueryProps {
  searchParams: URLSearchParams;
}

export type ParseAccuracyQueryResult =
  | { ok: true; range: AccuracyDateRange }
  | { ok: false; error: string };