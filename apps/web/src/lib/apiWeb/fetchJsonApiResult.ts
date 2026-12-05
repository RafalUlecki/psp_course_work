import type { FetchBadResponseFailure } from "psp_course_work/shared/result/fetchKindResult";
import type { FetchNetworkFailure } from "psp_course_work/shared/result/fetchKindResult";

export type FetchJsonApiResult<T> =
  | { ok: true; data: T }
  | FetchNetworkFailure
  | FetchBadResponseFailure;

export const badResponseStatus = (
  result: FetchJsonApiResult<unknown>,
): number | null => {
  if (result.ok) {
    return null;
  }

  if (result.kind === "bad_response") {
    return result.status;
  }

  return null;
};