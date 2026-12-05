export const STAT_KEY_PTS = "pts";
export const STAT_KEY_REB = "reb";
export const STAT_KEY_AST = "ast";

export const STAT_KEYS = [STAT_KEY_PTS, STAT_KEY_REB, STAT_KEY_AST] as const;

export type StatKey = (typeof STAT_KEYS)[number];

export const isStatKey = (value: string): value is StatKey =>
  (STAT_KEYS as readonly string[]).includes(value);