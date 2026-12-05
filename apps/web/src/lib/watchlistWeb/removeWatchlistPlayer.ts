import { WATCHLIST_API_PATH } from "psp_course_work/shared/api/paths";

import type { FetchJsonApiResult } from "../apiWeb/fetchJsonApiResult";
import { fetchJsonAuthDelete } from "../apiWeb/fetchJsonWithAuth";

interface RemoveWatchlistPlayerProps {
  playerId: number;
}

export type RemoveWatchlistPlayerResult = FetchJsonApiResult<undefined>;

export const removeWatchlistPlayer = (
  props: RemoveWatchlistPlayerProps,
): Promise<RemoveWatchlistPlayerResult> => {
  const params = new URLSearchParams({ playerId: String(props.playerId) });

  return fetchJsonAuthDelete({
    path: WATCHLIST_API_PATH,
    query: params,
  });
};