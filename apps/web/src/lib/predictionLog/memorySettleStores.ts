import type { StatKey } from "psp_course_work/shared/hitRate/statKey";
import type {
  GameLogForSettle,
  SettleGameLogReader,
  SettlePredictionStore,
  SettlementUpdate,
  UnsettledPrediction,
} from "./types/settlePredictionStore";

export interface MemorySettlePredictionRecord extends UnsettledPrediction {
  hitRate: number;
  actualValue: number | null;
  outcomeOver: boolean | null;
  settledAt: Date | null;
}

export interface MemorySettleStores {
  store: SettlePredictionStore;
  gameLogs: SettleGameLogReader;
  list: () => readonly MemorySettlePredictionRecord[];
  seedGame: (props: {
    playerId: number;
    gameDate: Date;
    pts: number;
    reb: number;
    ast: number;
  }) => void;
}

interface CreateMemorySettleStoresProps {
  predictions?: MemorySettlePredictionRecord[];
}

export const createMemorySettleStores = (
  props: CreateMemorySettleStoresProps = {},
): MemorySettleStores => {
  const records = new Map<string, MemorySettlePredictionRecord>();
  const gamesByPlayer = new Map<number, GameLogForSettle[]>();

  for (const row of props.predictions ?? []) {
    records.set(row.id, { ...row });
  }

  const store: SettlePredictionStore = {
    listUnsettled: async () =>
      [...records.values()]
        .filter((row) => row.settledAt === null)
        .map((row) => ({
          id: row.id,
          playerId: row.playerId,
          stat: row.stat,
          line: row.line,
          shownDate: row.shownDate,
        })),

    applySettlement: async (update: SettlementUpdate) => {
      const existing = records.get(update.id);
      if (existing === undefined) {
        return;
      }

      records.set(update.id, {
        ...existing,
        actualValue: update.actualValue,
        outcomeOver: update.outcomeOver,
        settledAt: update.settledAt,
      });
    },
  };

  const gameLogs: SettleGameLogReader = {
    findFirstGameInWindow: async (query) => {
      const list = gamesByPlayer.get(query.playerId) ?? [];
      const matches = list
        .filter(
          (game) =>
            game.gameDate >= query.fromDate && game.gameDate <= query.toDate,
        )
        .sort((a, b) => a.gameDate.getTime() - b.gameDate.getTime());

      return matches[0] ?? null;
    },
  };

  return {
    store,
    gameLogs,
    list: () => [...records.values()],
    seedGame: (game) => {
      const existing = gamesByPlayer.get(game.playerId) ?? [];
      gamesByPlayer.set(game.playerId, [
        ...existing,
        {
          gameDate: game.gameDate,
          pts: game.pts,
          reb: game.reb,
          ast: game.ast,
        },
      ]);
    },
  };
};

export const memoryPredictionRow = (props: {
  id: string;
  playerId: number;
  stat: StatKey;
  line: number;
  hitRate: number;
  shownDate: Date;
  actualValue?: number | null;
  outcomeOver?: boolean | null;
  settledAt?: Date | null;
}): MemorySettlePredictionRecord => ({
  id: props.id,
  playerId: props.playerId,
  stat: props.stat,
  line: props.line,
  hitRate: props.hitRate,
  shownDate: props.shownDate,
  actualValue: props.actualValue ?? null,
  outcomeOver: props.outcomeOver ?? null,
  settledAt: props.settledAt ?? null,
});