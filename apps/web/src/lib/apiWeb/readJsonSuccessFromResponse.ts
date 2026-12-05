import { fetchDataOk } from "psp_course_work/shared/result/fetchDataResult";
import { fetchBadResponseFailure } from "psp_course_work/shared/result/fetchKindResult";

import type { FetchJsonApiResult } from "./fetchJsonApiResult";

export const readJsonSuccessFromResponse = async <T>(
  response: Response,
): Promise<FetchJsonApiResult<T>> => {
  if (!response.ok) {
    return fetchBadResponseFailure(response.status);
  }

  const data = (await response.json()) as T;
  return fetchDataOk(data);
};

export const readEmptySuccessFromResponse = (
  response: Response,
): FetchJsonApiResult<undefined> => {
  if (!response.ok) {
    return fetchBadResponseFailure(response.status);
  }

  return fetchDataOk(undefined);
};