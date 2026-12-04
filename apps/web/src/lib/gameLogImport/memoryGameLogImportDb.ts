import { ESPN_GAME_LOG_SOURCE } from "./constants";
import type { ImportedGameLogRow } from "./types/importedGameLogRow";
import type { GameLogImportDb } from "./types/runGameLogImport";

interface StoredRow extends ImportedGameLogRow {
  source: string;
}

const rowKey = (row: StoredRow): string =>
  `${row.playerId}:${row.source}:${row.sourceGameId}`;

export const createMemoryGameLogImportDb = (props: {
  playersByNormalizedName: Map<string, number>;
}): { db: GameLogImportDb; rows: StoredRow[] } => {
  const store: StoredRow[] = [];

  const db: GameLogImportDb = {
    loadPlayersByNormalizedName: async () => props.playersByNormalizedName,
    upsertGameLogsForEvent: async (innerProps) => {
      let inserted = 0;
      let skipped = 0;

      for (const row of innerProps.rows) {
        const stored: StoredRow = { ...row, source: ESPN_GAME_LOG_SOURCE };
        const key = rowKey(stored);
        const index = store.findIndex((entry) => rowKey(entry) === key);

        if (index >= 0) {
          skipped += 1;
          store[index] = stored;
        } else {
          inserted += 1;
          store.push(stored);
        }
      }

      return { inserted, skipped };
    },
  };

  return { db, rows: store };
};