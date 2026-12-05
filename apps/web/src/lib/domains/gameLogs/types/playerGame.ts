import type { GameVenue } from "hoverate/shared/gameLogs/venue";

export interface PlayerGame {
  id: number;
  gameDate: Date;
  opponent: string;
  venue: GameVenue;
  pts: number;
  reb: number;
  ast: number;
}