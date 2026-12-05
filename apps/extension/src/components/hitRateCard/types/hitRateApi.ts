import type { GameVenue } from "psp_course_work/shared/gameLogs/venue";

export type HitRateGameVenue = GameVenue;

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