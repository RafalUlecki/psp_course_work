import { fetchDataErr, fetchDataOk } from "psp_course_work/shared/result/fetchDataResult";

import { fetchWithAuthToken } from "../authWeb/fetchWithAuthToken";
import { WATCHLIST_API_PATH } from "psp_course_work/shared/api/paths";
import type { WatchlistListBody } from "./types/watchlistApi";

export type FetchWatchlistResult =
  | { ok: true; data: WatchlistListBody }
  | { ok: false; status: number };

export const fetchWatchlist = async (): Promise<FetchWatchlistResult> => {
  const response = await fetchWithAuthToken({
    input: WATCHLIST_API_PATH,
    init: { method: "GET" },
  });

  if (!response.ok) {
    return fetchDataErr(response.status);
  }

  const data = (await response.json()) as WatchlistListBody;
  return fetchDataOk(data);
};