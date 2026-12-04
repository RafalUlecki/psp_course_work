import { fetchWithAuthToken } from "../authWeb/fetchWithAuthToken";
import type { DefaultLastN } from "../clientSettings/types/defaultLastN";
import { USER_PREFERENCES_API_PATH } from "./constants";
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
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ defaultLastN: props.defaultLastN }),
    },
  });

  if (!response.ok) {
    return { ok: false, status: response.status };
  }

  const data = (await response.json()) as UserPreferencesDto;
  return { ok: true, data };
};