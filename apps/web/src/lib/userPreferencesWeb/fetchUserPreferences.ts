import { fetchDataErr, fetchDataOk } from "psp_course_work/shared/result/fetchDataResult";

import { fetchWithAuthToken } from "../authWeb/fetchWithAuthToken";
import { USER_PREFERENCES_API_PATH } from "psp_course_work/shared/api/paths";
import type { DefaultLastN } from "psp_course_work/shared/clientSettings/defaultLastN";

export interface UserPreferencesDto {
  userId: string;
  defaultLastN: DefaultLastN;
}

export type FetchUserPreferencesResult =
  | { ok: true; data: UserPreferencesDto }
  | { ok: false; status: number };

export const fetchUserPreferences =
  async (): Promise<FetchUserPreferencesResult> => {
    const response = await fetchWithAuthToken({
      input: USER_PREFERENCES_API_PATH,
      init: { method: "GET" },
    });

    if (!response.ok) {
      return fetchDataErr(response.status);
    }

    const data = (await response.json()) as UserPreferencesDto;
    return fetchDataOk(data);
  };