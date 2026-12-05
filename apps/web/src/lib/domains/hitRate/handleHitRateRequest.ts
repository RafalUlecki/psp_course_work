import { prismaLastUpdatedAtReader } from "../../tooling/dataRefreshRuns/prismaDataRefreshRunStore";
import { DEFAULT_USER_LAST_N } from "../userPreferences/constants";
import { prismaUserPreferencesStore } from "../userPreferences/prismaUserPreferencesStore";
import type { UserPreferencesStore } from "../userPreferences/types/userPreferencesStore";
import { getGameLogsByPlayerId } from "../gameLogs/getGameLogsByPlayerId";
import { getHitRate } from "./getHitRate";
import { HitRateQueryParam } from "./query/hitRateQueryParam";
import type { HitRateHttpResult } from "./types/api";
import type { GameLogLoader } from "./types/getHitRate";
import type { HandleHitRateRequestProps } from "./types/handleHitRateRequest";

interface ResolveHitRateSearchParamsProps {
  searchParams: URLSearchParams;
  userId: string;
}

const hasOwnLastN = (searchParams: URLSearchParams): boolean => {
  const lastNParam = searchParams.get(HitRateQueryParam.lastN);
  return lastNParam !== null && lastNParam.trim() !== "";
};

const searchParamsWithUserLastN = async (
  props: ResolveHitRateSearchParamsProps,
  store: UserPreferencesStore,
): Promise<URLSearchParams> => {
  const { searchParams, userId } = props;

  if (hasOwnLastN(searchParams)) {
    return searchParams;
  }

  const preferences = await store.getByUserId(userId);
  const resolved = new URLSearchParams(searchParams);
  resolved.set(
    HitRateQueryParam.lastN,
    String(preferences?.defaultLastN ?? DEFAULT_USER_LAST_N),
  );
  return resolved;
};

const loadLastUpdatedAtFromDb = (): Promise<string | null> =>
  prismaLastUpdatedAtReader.getLastSuccessfulRefreshFinishedAt();

export const handleHitRateRequest = async (
  props: HandleHitRateRequestProps,
  loadGameLogs: GameLogLoader = getGameLogsByPlayerId,
  preferencesStore: UserPreferencesStore = prismaUserPreferencesStore,
  loadLastUpdatedAt = loadLastUpdatedAtFromDb,
): Promise<HitRateHttpResult> => {
  const { searchParams, auth } = props;

  if (auth.skipped) {
    return getHitRate({ searchParams }, loadGameLogs, loadLastUpdatedAt);
  }

  return getHitRate(
    {
      searchParams: await searchParamsWithUserLastN(
        { searchParams, userId: auth.userId },
        preferencesStore,
      ),
    },
    loadGameLogs,
    loadLastUpdatedAt,
  );
};