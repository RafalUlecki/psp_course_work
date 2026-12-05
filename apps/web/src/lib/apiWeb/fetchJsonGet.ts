import { fetchNetworkFailure } from "psp_course_work/shared/result/fetchKindResult";

import type { FetchJsonApiResult } from "./fetchJsonApiResult";
import { readJsonSuccessFromResponse } from "./readJsonSuccessFromResponse";

export type { FetchJsonApiResult };

/** @deprecated Use FetchJsonApiResult */
export type FetchJsonGetResult<T> = FetchJsonApiResult<T>;

export interface FetchJsonGetProps {
  path: string;
  query: URLSearchParams;
  fetchImpl?: typeof fetch;
}

export const fetchJsonGet = async <T>(
  props: FetchJsonGetProps,
): Promise<FetchJsonApiResult<T>> => {
  const { path, query, fetchImpl = fetch } = props;

  let response: Response;

  try {
    response = await fetchImpl(`${path}?${query.toString()}`);
  } catch {
    return fetchNetworkFailure();
  }

  return readJsonSuccessFromResponse<T>(response);
};