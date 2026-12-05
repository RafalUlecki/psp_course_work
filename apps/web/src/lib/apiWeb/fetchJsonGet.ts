import {
  fetchBadResponseFailure,
  fetchNetworkFailure,
} from "psp_course_work/shared/result/fetchKindResult";
import type {
  FetchBadResponseFailure,
  FetchNetworkFailure,
} from "psp_course_work/shared/result/fetchKindResult";
import { fetchDataOk } from "psp_course_work/shared/result/fetchDataResult";

export type FetchJsonGetResult<T> =
  | { ok: true; data: T }
  | FetchNetworkFailure
  | FetchBadResponseFailure;

export interface FetchJsonGetProps {
  path: string;
  query: URLSearchParams;
  fetchImpl?: typeof fetch;
}

export const fetchJsonGet = async <T>(
  props: FetchJsonGetProps,
): Promise<FetchJsonGetResult<T>> => {
  const { path, query, fetchImpl = fetch } = props;

  let response: Response;

  try {
    response = await fetchImpl(`${path}?${query.toString()}`);
  } catch {
    return fetchNetworkFailure();
  }

  if (!response.ok) {
    return fetchBadResponseFailure(response.status);
  }

  const data = (await response.json()) as T;
  return fetchDataOk(data);
};