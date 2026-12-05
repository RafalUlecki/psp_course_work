import type { CompareRequest } from "../../types/api";

export interface ParseCompareQueryProps {
  searchParams: URLSearchParams;
}

export type ParseCompareQueryResult =
  | { ok: true; request: CompareRequest }
  | { ok: false; error: string };