import type { GameVenue } from "psp_course_work/shared/gameLogs/venue";
import type { StatKey } from "psp_course_work/shared/hitRate/statKey";

export interface PredictionLogUpsertInput {
  userId: string;
  playerId: number;
  stat: StatKey;
  line: number;
  lastN: number;
  opponent?: string;
  venue?: GameVenue;
  hitRate: number;
  n: number;
  shownAt: Date;
  shownDate: Date;
}

export interface PredictionLogRecord extends PredictionLogUpsertInput {
  id: string;
}

export interface PredictionLogStore {
  upsertShown: (input: PredictionLogUpsertInput) => Promise<PredictionLogRecord>;
}