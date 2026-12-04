import { WATCHLIST_PATH } from "../watchlistWeb/constants";

export const MARKETING_NAV_DEFAULT_HOW_IT_WORKS_HREF = "/#how-it-works";

export const MARKETING_NAV_COMPARE_HREF = "/compare";

export const MARKETING_NAV_WATCHLIST_HREF = WATCHLIST_PATH;

export const MARKETING_NAV_SIGN_IN_HREF = "/auth/sign-in";

export const MARKETING_NAV_SECONDARY_LINK_HREFS = [
  MARKETING_NAV_COMPARE_HREF,
  MARKETING_NAV_WATCHLIST_HREF,
] as const;