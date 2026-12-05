import type { GameVenue } from "psp_course_work/shared/gameLogs/venue";

export interface ImportedGameLogRow {
  playerId: number;
  sourceGameId: string;
  gameDate: Date;
  opponent: string;
  venue: GameVenue;
  pts: number;
  reb: number;
  ast: number;
}