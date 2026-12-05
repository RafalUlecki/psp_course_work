import type { StatKey } from "psp_course_work/shared/hitRate/statKey";

export interface UnsettledPrediction {
  id: string;
  playerId: number;
  stat: StatKey;
  line: number;
  shownDate: Date;
}

export interface SettlementUpdate {
  id: string;
  actualValue: number;
  outcomeOver: boolean;
  settledAt: Date;
}

export interface SettlePredictionStore {
  listUnsettled: () => Promise<UnsettledPrediction[]>;
  applySettlement: (update: SettlementUpdate) => Promise<void>;
}

export interface GameLogForSettle {
  gameDate: Date;
  pts: number;
  reb: number;
  ast: number;
}

export interface SettleGameLogReader {
  findFirstGameInWindow: (props: {
    playerId: number;
    fromDate: Date;
    toDate: Date;
  }) => Promise<GameLogForSettle | null>;
}