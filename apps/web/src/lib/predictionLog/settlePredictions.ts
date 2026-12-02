import { isHit } from "../hitRate/isHit";
import type { StatKey } from "../hitRate/types/computeHitRate";
import type {
  GameLogForSettle,
  SettleGameLogReader,
  SettlePredictionStore,
  UnsettledPrediction,
} from "./types/settlePredictionStore";

const SETTLE_WINDOW_DAYS = 3;

export interface SettlePredictionsResult {
  settledCount: number;
  skippedCount: number;
}

interface SettlePredictionsProps {
  store: SettlePredictionStore;
  gameLogs: SettleGameLogReader;
  now?: Date;
}

const addUtcDays = (date: Date, days: number): Date => {
  const result = new Date(date.getTime());
  result.setUTCDate(result.getUTCDate() + days);
  return result;
};

const statValueFromGame = (
  game: GameLogForSettle,
  stat: StatKey,
): number => {
  if (stat === "pts") {
    return game.pts;
  }
  if (stat === "reb") {
    return game.reb;
  }
  return game.ast;
};

const trySettleOne = async (props: {
  prediction: UnsettledPrediction;
  gameLogs: SettleGameLogReader;
  store: SettlePredictionStore;
  settledAt: Date;
}): Promise<boolean> => {
  const { prediction, gameLogs, store, settledAt } = props;
  const toDate = addUtcDays(prediction.shownDate, SETTLE_WINDOW_DAYS);
  const game = await gameLogs.findFirstGameInWindow({
    playerId: prediction.playerId,
    fromDate: prediction.shownDate,
    toDate,
  });

  if (game === null) {
    return false;
  }

  const actualValue = statValueFromGame(game, prediction.stat);
  const outcomeOver = isHit(actualValue, prediction.line);

  await store.applySettlement({
    id: prediction.id,
    actualValue,
    outcomeOver,
    settledAt,
  });

  return true;
};

export const settlePredictions = async (
  props: SettlePredictionsProps,
): Promise<SettlePredictionsResult> => {
  const { store, gameLogs, now = new Date() } = props;
  const pending = await store.listUnsettled();
  let settledCount = 0;
  let skippedCount = 0;

  for (const prediction of pending) {
    const settled = await trySettleOne({
      prediction,
      gameLogs,
      store,
      settledAt: now,
    });

    if (settled) {
      settledCount += 1;
    } else {
      skippedCount += 1;
    }
  }

  return { settledCount, skippedCount };
};