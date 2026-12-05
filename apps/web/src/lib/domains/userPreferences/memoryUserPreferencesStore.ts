import type {
  UserPreferencesRecord,
  UserPreferencesStore,
} from "./types/userPreferencesStore";

export const createMemoryUserPreferencesStore = (
  initial: UserPreferencesRecord[] = [],
): UserPreferencesStore => {
  const rows = new Map<string, UserPreferencesRecord>(
    initial.map((row) => [row.userId, { ...row }]),
  );

  return {
    getByUserId: async (userId) => rows.get(userId) ?? null,
    upsertByUserId: async (userId, defaultLastN) => {
      const row: UserPreferencesRecord = { userId, defaultLastN };
      rows.set(userId, row);
      return row;
    },
  };
};