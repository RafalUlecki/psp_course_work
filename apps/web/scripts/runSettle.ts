import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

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

  const result = await settlePredictions({
    store: prismaSettlePredictionStore,
    gameLogs: prismaSettleGameLogReader,
  });

  console.log(
    `Settle complete: settled=${result.settledCount} still-pending=${result.skippedCount}`,
  );
};

main().catch((thrown: Error) => {
  console.error(thrown.message);
  process.exitCode = 1;
});