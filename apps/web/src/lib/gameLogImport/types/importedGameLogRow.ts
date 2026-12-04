import type { GameVenue } from "../../gameLogs/types/playerGame";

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