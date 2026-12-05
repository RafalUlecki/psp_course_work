import { IMPORT_ADVISORY_LOCK_KEY } from "./constants";
import type { ImportAdvisoryLock } from "./types/runGameLogImport";

interface AdvisoryLockClient {
  $queryRaw: <T>(query: TemplateStringsArray, ...values: number[]) => Promise<T>;
}

export const createImportAdvisoryLock = (
  db: AdvisoryLockClient,
): ImportAdvisoryLock => {
  let held = false;

  return {
    tryAcquire: async (): Promise<boolean> => {
      const rows = await db.$queryRaw<{ pg_try_advisory_lock: boolean }[]>`
        SELECT pg_try_advisory_lock(${IMPORT_ADVISORY_LOCK_KEY})
      `;
      const acquired = rows[0]?.pg_try_advisory_lock === true;
      held = acquired;
      return acquired;
    },
    release: async (): Promise<void> => {
      if (!held) {
        return;
      }

      await db.$queryRaw`
        SELECT pg_advisory_unlock(${IMPORT_ADVISORY_LOCK_KEY})
      `;
      held = false;
    },
  };
};