export const ESPN_GAME_LOG_SOURCE = "espn";

/** Stable Postgres advisory lock id for the import job (two int32 halves). */
export const IMPORT_ADVISORY_LOCK_KEY = 39_062_039;

export const DEFAULT_IMPORT_LOOKBACK_DAYS = 2;

export const DEFAULT_ESPN_USER_AGENT =
  "PropHover/1.0 (+https://github.com/RafalUlecki/psp_course_work)";

export const ESPN_SCOREBOARD_URL =
  "https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard";

export const ESPN_SUMMARY_URL =
  "https://site.api.espn.com/apis/site/v2/sports/basketball/nba/summary";