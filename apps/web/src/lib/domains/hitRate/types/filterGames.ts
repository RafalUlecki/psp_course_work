import type { GameVenue } from "hoverate/shared/gameLogs/venue";

export interface FilterGamesOptions {
  lastN?: number;
  opponent?: string;
  venue?: GameVenue;
}
