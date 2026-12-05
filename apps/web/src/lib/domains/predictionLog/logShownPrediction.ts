import type { HitRateSuccessResponse } from "../hitRate/types/api";
import { prismaPredictionLogStore } from "./prismaPredictionLogStore";
import type { PredictionLogStore } from "./types/predictionLogStore";
import { vilniusShownDate } from "./vilniusCalendarDate";

export interface LogShownPredictionProps {
  userId: string;
  body: HitRateSuccessResponse;
  shownAt: Date;
  store?: PredictionLogStore;
}

const resolveLastN = (body: HitRateSuccessResponse): number =>
  body.filters.lastN ?? 10;

export const logShownPrediction = async (
  props: LogShownPredictionProps,
): Promise<void> => {
  const { userId, body, shownAt, store = prismaPredictionLogStore } = props;

  if (body.n <= 0) {
    return;
  }

  if (body.hitRate === null) {
    return;
  }

  try {
    await store.upsertShown({
      userId,
      playerId: body.playerId,
      stat: body.stat,
      line: body.line,
      lastN: resolveLastN(body),
      opponent: body.filters.opponent,
      venue: body.filters.venue,
      hitRate: body.hitRate,
      n: body.n,
      shownAt,
      shownDate: vilniusShownDate(shownAt),
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "prediction log failed";
    console.error(`prediction log write failed: ${message}`);
  }
};

export const PREDICTION_LOG_QUERY_PARAM = "log";

export const shouldLogHitRatePrediction = (
  searchParams: URLSearchParams,
): boolean => searchParams.get(PREDICTION_LOG_QUERY_PARAM) !== "0";