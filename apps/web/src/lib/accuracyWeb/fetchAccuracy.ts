import {
  fetchBadResponseFailure,
  fetchNetworkFailure,
} from "psp_course_work/shared/result/fetchKindResult";
import { fetchDataOk } from "psp_course_work/shared/result/fetchDataResult";

import type { AccuracyResponse } from "../accuracy/types/api";

export type FetchAccuracyResult =
  | { ok: true; data: AccuracyResponse }
  | { ok: false; kind: "network" | "bad_response"; status?: number };

interface FetchAccuracyProps {
  from: string;
  to: string;
  fetchImpl?: typeof fetch;
}

export const fetchAccuracy = async (
  props: FetchAccuracyProps,
): Promise<FetchAccuracyResult> => {
  const { from, to, fetchImpl = fetch } = props;
  const query = new URLSearchParams({ from, to });

  let response: Response;

  try {
    response = await fetchImpl(`/api/accuracy?${query.toString()}`);
  } catch {
    return fetchNetworkFailure();
  }

  if (!response.ok) {
    return fetchBadResponseFailure(response.status);
  }

  const data = (await response.json()) as AccuracyResponse;
  return fetchDataOk(data);
};