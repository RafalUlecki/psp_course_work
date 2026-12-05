import type { GameVenue } from "hoverate/shared/gameLogs/venue";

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