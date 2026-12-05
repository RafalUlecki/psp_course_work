import type {
  PredictionLogRecord,
  PredictionLogStore,
  PredictionLogUpsertInput,
} from "./types/predictionLogStore";
import { vilniusCalendarDate } from "./vilniusCalendarDate";

const dedupeKey = (input: PredictionLogUpsertInput): string => {
  const day = vilniusCalendarDate(input.shownAt);
  return `${input.userId}|${input.playerId}|${input.stat}|${input.line}|${day}`;
};

export interface MemoryPredictionLogStore {
  store: PredictionLogStore;
  list: () => readonly PredictionLogRecord[];
}

export const createMemoryPredictionLogStore = (): MemoryPredictionLogStore => {
  const byKey = new Map<string, PredictionLogRecord>();
  let nextId = 1;

  const store: PredictionLogStore = {
    upsertShown: async (input) => {
      const key = dedupeKey(input);
      const existing = byKey.get(key);

      if (existing !== undefined) {
        const updated: PredictionLogRecord = {
          ...existing,
          lastN: input.lastN,
          opponent: input.opponent,
          venue: input.venue,
          hitRate: input.hitRate,
          n: input.n,
          shownAt: input.shownAt,
          shownDate: input.shownDate,
        };
        byKey.set(key, updated);
        return { ...updated };
      }

      const created: PredictionLogRecord = {
        id: `mem-${nextId}`,
        ...input,
      };
      nextId += 1;
      byKey.set(key, created);
      return { ...created };
    },
  };

  return {
    store,
    list: () => [...byKey.values()],
  };
};