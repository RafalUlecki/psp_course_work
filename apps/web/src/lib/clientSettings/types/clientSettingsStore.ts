import type { DefaultLastN } from "psp_course_work/shared/clientSettings/defaultLastN";

export interface ClientSettingsRecord {
  clientId: string;
  defaultLastN: DefaultLastN;
}

export interface ClientSettingsStore {
  getByClientId: (clientId: string) => Promise<ClientSettingsRecord | null>;
  upsertByClientId: (
    clientId: string,
    defaultLastN: DefaultLastN,
  ) => Promise<ClientSettingsRecord>;
}
