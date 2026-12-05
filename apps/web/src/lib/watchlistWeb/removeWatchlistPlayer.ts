import { fetchDataErr } from "psp_course_work/shared/result/fetchDataResult";
import { okSuccessEmpty } from "psp_course_work/shared/result/okResult";

import { fetchWithAuthToken } from "../authWeb/fetchWithAuthToken";
import { WATCHLIST_API_PATH } from "psp_course_work/shared/api/paths";

interface RemoveWatchlistPlayerProps {
  playerId: number;
}

export type RemoveWatchlistPlayerResult =
  | { ok: true }
  | { ok: false; status: number };

export const removeWatchlistPlayer = async (
  props: RemoveWatchlistPlayerProps,
): Promise<RemoveWatchlistPlayerResult> => {
  const params = new URLSearchParams({ playerId: String(props.playerId) });
  const response = await fetchWithAuthToken({
    input: `${WATCHLIST_API_PATH}?${params.toString()}`,
    init: { method: "DELETE" },
  });

  if (!response.ok) {
    return fetchDataErr(response.status);
  }

  return okSuccessEmpty();
};