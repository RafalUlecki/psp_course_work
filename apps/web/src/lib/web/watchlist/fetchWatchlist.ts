import { WATCHLIST_API_PATH } from "hoverate/shared/api/paths";

import type { FetchJsonApiResult } from "../api/fetchJsonApiResult";
import { fetchJsonAuthGet } from "../api/fetchJsonWithAuth";
import type { WatchlistListBody } from "./types/watchlistApi";

export type FetchWatchlistResult = FetchJsonApiResult<WatchlistListBody>;

export const fetchWatchlist = (): Promise<FetchWatchlistResult> =>
  fetchJsonAuthGet<WatchlistListBody>({ path: WATCHLIST_API_PATH });