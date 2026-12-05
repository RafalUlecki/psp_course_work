import type { CompareSuccessResponse } from "../compare/types/api";
import type { FetchJsonApiResult } from "../apiWeb/fetchJsonApiResult";
import { fetchJsonGet } from "../apiWeb/fetchJsonGet";

export type FetchCompareResult = FetchJsonApiResult<CompareSuccessResponse>;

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

  return fetchJsonGet<CompareSuccessResponse>({
    path: "/api/compare",
    query,
    fetchImpl,
  });
};