export type HitRateGameVenue = "home" | "away";

export interface HitRateGame {
  gameDate: string;
  opponent: string;
  venue: HitRateGameVenue;
  value: number;
}

export interface HitRateSuccessResponse {
  playerId: number;
  stat: string;
  line: number;
  hitRate: number | null;
  hits: number;
  n: number;
  games: HitRateGame[];
  lastUpdatedAt: string | null;
}