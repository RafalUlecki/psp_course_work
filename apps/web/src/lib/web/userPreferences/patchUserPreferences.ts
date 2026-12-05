import { USER_PREFERENCES_API_PATH } from "hoverate/shared/api/paths";
import type { DefaultLastN } from "hoverate/shared/clientSettings/defaultLastN";

import type { FetchJsonApiResult } from "../api/fetchJsonApiResult";
import { fetchJsonAuthPatch } from "../api/fetchJsonWithAuth";
import type { UserPreferencesDto } from "./fetchUserPreferences";

interface PatchUserPreferencesProps {
  defaultLastN: DefaultLastN;
}

export type PatchUserPreferencesResult = FetchJsonApiResult<UserPreferencesDto>;

export const patchUserPreferences = (
  props: PatchUserPreferencesProps,
): Promise<PatchUserPreferencesResult> =>
  fetchJsonAuthPatch<UserPreferencesDto>({
    path: USER_PREFERENCES_API_PATH,
    body: { defaultLastN: props.defaultLastN },
  });