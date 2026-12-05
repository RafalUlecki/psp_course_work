import type { AccuracyResponse } from "../accuracy/types/api";
import type { FetchJsonApiResult } from "../apiWeb/fetchJsonApiResult";
import { fetchJsonGet } from "../apiWeb/fetchJsonGet";

export type FetchAccuracyResult = FetchJsonApiResult<AccuracyResponse>;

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

  return fetchJsonGet<AccuracyResponse>({
    path: "/api/accuracy",
    query,
    fetchImpl,
  });
};