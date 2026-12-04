import path from "node:path";

import {
  DEFAULT_ESPN_USER_AGENT,
} from "./constants";

export interface GameLogImportConfig {
  userAgent: string;
  cacheDir: string;
}

const resolveCacheDir = (): string => {
  const fromEnv = process.env.ESPN_IMPORT_CACHE_DIR;
  if (fromEnv !== undefined && fromEnv.trim() !== "") {
    return path.resolve(fromEnv);
  }

  return path.resolve(process.cwd(), ".cache", "espn-import");
};

export const readImportConfig = (): GameLogImportConfig => {
  const userAgentFromEnv = process.env.ESPN_IMPORT_USER_AGENT;

  return {
    userAgent:
      userAgentFromEnv !== undefined && userAgentFromEnv.trim() !== ""
        ? userAgentFromEnv.trim()
        : DEFAULT_ESPN_USER_AGENT,
    cacheDir: resolveCacheDir(),
  };
};