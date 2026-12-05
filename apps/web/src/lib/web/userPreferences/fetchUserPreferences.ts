import { USER_PREFERENCES_API_PATH } from "hoverate/shared/api/paths";
import type { DefaultLastN } from "hoverate/shared/clientSettings/defaultLastN";

import type { FetchJsonApiResult } from "../api/fetchJsonApiResult";
import { fetchJsonAuthGet } from "../api/fetchJsonWithAuth";

export interface UserPreferencesDto {
  userId: string;
  defaultLastN: DefaultLastN;
}

export type FetchUserPreferencesResult = FetchJsonApiResult<UserPreferencesDto>;

export const fetchUserPreferences =
  (): Promise<FetchUserPreferencesResult> =>
    fetchJsonAuthGet<UserPreferencesDto>({ path: USER_PREFERENCES_API_PATH });