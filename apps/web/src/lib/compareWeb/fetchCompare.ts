import {
  fetchBadResponseFailure,
  fetchNetworkFailure,
} from "psp_course_work/shared/result/fetchKindResult";
import { fetchDataOk } from "psp_course_work/shared/result/fetchDataResult";

import type { CompareSuccessResponse } from "../compare/types/api";

export type FetchCompareResult =
  | { ok: true; data: CompareSuccessResponse }
  | { ok: false; kind: "network" | "bad_response"; status?: number };

interface FetchCompareProps {
  playerIdA: number;
  playerIdB: number;
  stat: string;
  line: number;
  lastN: number;
  fetchImpl?: typeof fetch;
}

export const fetchCompare = async (
  props: FetchCompareProps,
): Promise<FetchCompareResult> => {
  const {
    playerIdA,
    playerIdB,
    stat,
    line,
    lastN,
    fetchImpl = fetch,
  } = props;

  const query = new URLSearchParams({
    playerIdA: String(playerIdA),
    playerIdB: String(playerIdB),
    stat,
    line: String(line),
    lastN: String(lastN),
  });

  let response: Response;

  try {
    response = await fetchImpl(`/api/compare?${query.toString()}`);
  } catch {
    return fetchNetworkFailure();
  }

  if (!response.ok) {
    return fetchBadResponseFailure(response.status);
  }

  const data = (await response.json()) as CompareSuccessResponse;
  return fetchDataOk(data);
};