import type { GameVenue } from "psp_course_work/shared/gameLogs/venue";

export type { GameVenue };

export interface PlayerGame {
  id: number;
  gameDate: Date;
  opponent: string;
  venue: GameVenue;
  pts: number;
  reb: number;
  ast: number;
}