import type { GameVenue } from "psp_course_work/shared/gameLogs/venue";

export interface PlayerStatisticsRow {
  personId: number;
  playerName: string;
  team: string;
  opponent: string;
  venue: GameVenue;
  gameDate: Date;
  gameId: string;
  points: number;
  reboundsTotal: number;
  assists: number;
}
