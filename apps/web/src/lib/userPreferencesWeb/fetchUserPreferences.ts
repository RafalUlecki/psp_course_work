import { fetchWithAuthToken } from "../authWeb/fetchWithAuthToken";
import type { DefaultLastN } from "../clientSettings/types/defaultLastN";
import { USER_PREFERENCES_API_PATH } from "./constants";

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
      return { ok: false, status: response.status };
    }

    const data = (await response.json()) as UserPreferencesDto;
    return { ok: true, data };
  };