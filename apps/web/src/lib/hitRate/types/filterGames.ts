import type { GameVenue } from "psp_course_work/shared/gameLogs/venue";

export interface FilterGamesOptions {
  lastN?: number;
  opponent?: string;
  venue?: GameVenue;
}
