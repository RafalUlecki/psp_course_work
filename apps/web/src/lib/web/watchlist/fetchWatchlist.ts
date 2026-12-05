import { WATCHLIST_API_PATH } from "hoverate/shared/api/paths";

import type { FetchJsonApiResult } from "../apiWeb/fetchJsonApiResult";
import { fetchJsonAuthGet } from "../apiWeb/fetchJsonWithAuth";
import type { WatchlistListBody } from "./types/watchlistApi";

export type FetchWatchlistResult = FetchJsonApiResult<WatchlistListBody>;

export const fetchWatchlist = (): Promise<FetchWatchlistResult> =>
  fetchJsonAuthGet<WatchlistListBody>({ path: WATCHLIST_API_PATH });