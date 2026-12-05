import type { DefaultLastN } from "psp_course_work/shared/clientSettings/defaultLastN";

export interface UserPreferencesRecord {
  userId: string;
  defaultLastN: DefaultLastN;
}

export interface UserPreferencesStore {
  getByUserId: (userId: string) => Promise<UserPreferencesRecord | null>;
  upsertByUserId: (
    userId: string,
    defaultLastN: DefaultLastN,
  ) => Promise<UserPreferencesRecord>;
}