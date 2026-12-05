import { JSON_REQUEST_HEADERS } from "psp_course_work/shared/http/jsonRequest";
import { fetchDataErr, fetchDataOk } from "psp_course_work/shared/result/fetchDataResult";

import { fetchWithAuthToken } from "../authWeb/fetchWithAuthToken";
import type { DefaultLastN } from "psp_course_work/shared/clientSettings/defaultLastN";
import { USER_PREFERENCES_API_PATH } from "psp_course_work/shared/api/paths";
import type { UserPreferencesDto } from "./fetchUserPreferences";

interface PatchUserPreferencesProps {
  defaultLastN: DefaultLastN;
}

export type PatchUserPreferencesResult =
  | { ok: true; data: UserPreferencesDto }
  | { ok: false; status: number };

export const patchUserPreferences = async (
  props: PatchUserPreferencesProps,
): Promise<PatchUserPreferencesResult> => {
  const response = await fetchWithAuthToken({
    input: USER_PREFERENCES_API_PATH,
    init: {
      method: "PATCH",
      headers: JSON_REQUEST_HEADERS,
      body: JSON.stringify({ defaultLastN: props.defaultLastN }),
    },
  });

  if (!response.ok) {
    return fetchDataErr(response.status);
  }

  const data = (await response.json()) as UserPreferencesDto;
  return fetchDataOk(data);
};