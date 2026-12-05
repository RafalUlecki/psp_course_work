import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { prismaDataRefreshRunWriter } from "../src/lib/tooling/dataRefreshRuns/prismaDataRefreshRunStore";
import { createImportAdvisoryLock } from "../src/lib/tooling/gameLogImport/createImportAdvisoryLock";
import { defaultImportSince } from "../src/lib/tooling/gameLogImport/defaultImportSince";
import { createEspnProvider } from "../src/lib/tooling/gameLogImport/espn/createEspnProvider";
import { logImportResult, runGameLogImport } from "../src/lib/tooling/gameLogImport/runGameLogImport";
import { onImportFailure } from "../src/lib/tooling/gameLogImport/onImportFailure";
import { parseImportCliArgs } from "../src/lib/tooling/gameLogImport/parseImportCliArgs";
import { createPrismaGameLogImportDb } from "../src/lib/tooling/gameLogImport/prismaGameLogImportDb";
import { readImportConfig } from "../src/lib/tooling/gameLogImport/readImportConfig";
import { prisma } from "../src/lib/prisma";
import { settlePredictions } from "../src/lib/domains/predictionLog/settlePredictions";
import {
  prismaSettleGameLogReader,
  prismaSettlePredictionStore,
} from "../src/lib/domains/predictionLog/prismaSettlePredictionStore";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.join(scriptDir, "..");

const loadDotEnv = (): void => {
  const envPath = path.resolve(webRoot, ".env");
  if (existsSync(envPath)) {
    process.loadEnvFile(envPath);
  }
};

const main = async (): Promise<void> => {
  loadDotEnv();

  const args = parseImportCliArgs(process.argv.slice(2));
  const now = new Date();
  const since = args.since ?? defaultImportSince(now);
  const config = readImportConfig();

  const result = await runGameLogImport({
    since,
    now,
    provider: createEspnProvider({
      userAgent: config.userAgent,
      cacheDir: config.cacheDir,
    }),
    db: createPrismaGameLogImportDb(prisma),
    refreshRuns: prismaDataRefreshRunWriter,
    lock: createImportAdvisoryLock(prisma),
    onFailure: onImportFailure,
    settleAfterImport: async () =>
      settlePredictions({
        store: prismaSettlePredictionStore,
        gameLogs: prismaSettleGameLogReader,
      }),
  });

  logImportResult(result);

  if (result.outcome === "failed") {
    process.exitCode = 1;
  }
};

const run = async (): Promise<void> => {
  try {
    await main();
  } catch (thrown) {
    const message = thrown instanceof Error ? thrown.message : String(thrown);
    console.error(message);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
};

run();