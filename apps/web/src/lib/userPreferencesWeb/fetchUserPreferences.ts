import { USER_PREFERENCES_API_PATH } from "psp_course_work/shared/api/paths";
import type { DefaultLastN } from "psp_course_work/shared/clientSettings/defaultLastN";

import type { FetchJsonApiResult } from "../apiWeb/fetchJsonApiResult";
import { fetchJsonAuthGet } from "../apiWeb/fetchJsonWithAuth";

export interface UserPreferencesDto {
  userId: string;
  defaultLastN: DefaultLastN;
}

export type FetchUserPreferencesResult = FetchJsonApiResult<UserPreferencesDto>;

export const fetchUserPreferences =
  (): Promise<FetchUserPreferencesResult> =>
    fetchJsonAuthGet<UserPreferencesDto>({ path: USER_PREFERENCES_API_PATH });