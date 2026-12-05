import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

import {
  ESPN_SCOREBOARD_URL,
  ESPN_SUMMARY_URL,
} from "../constants";
import { PROVIDER_HTTP_ERROR, PROVIDER_JSON_ERROR } from "../errors";
import type { EspnGameLogProvider } from "../types/espnProvider";

const RETRYABLE_STATUS = new Set([429, 500, 502, 503, 504]);
const MAX_ATTEMPTS = 4;

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

const writeCacheFile = (props: {
  cacheDir: string;
  fileName: string;
  body: string;
}): void => {
  const { cacheDir, fileName, body } = props;
  mkdirSync(cacheDir, { recursive: true });
  writeFileSync(path.join(cacheDir, fileName), body, "utf8");
};

const formatFetchFailure = (thrown: unknown): string => {
  const error = thrown instanceof Error ? thrown : new Error(String(thrown));
  const cause =
    error.cause instanceof Error ? error.cause : error;
  const code =
    "code" in cause && typeof cause.code === "string" ? cause.code : "";

  const tlsHint =
    code === "UNABLE_TO_VERIFY_LEAF_SIGNATURE"
      ? " Local dev only (insecure): in PowerShell set $env:NODE_TLS_REJECT_UNAUTHORIZED=\"0\" then npm run import — not \"1\". Long-term: fix Node/OS trust store or antivirus HTTPS scanning."
      : "";

  const detail =
    cause.message.length > 0 ? cause.message : error.message;

  return `fetch failed${code === "" ? "" : ` (${code})`}: ${detail}.${tlsHint}`;
};

const fetchTextWithBackoff = async (props: {
  url: string;
  userAgent: string;
}): Promise<string> => {
  const { url, userAgent } = props;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    let response: Response;

    try {
      response = await fetch(url, {
        headers: {
          "User-Agent": userAgent,
          Accept: "application/json",
        },
      });
    } catch (thrown) {
      throw new Error(formatFetchFailure(thrown));
    }

    if (response.ok) {
      return response.text();
    }

    if (!RETRYABLE_STATUS.has(response.status) || attempt === MAX_ATTEMPTS) {
      throw new Error(
        PROVIDER_HTTP_ERROR({ url, status: response.status }),
      );
    }

    const delayMs = 500 * 2 ** (attempt - 1);
    await sleep(delayMs);
  }

  throw new Error(PROVIDER_HTTP_ERROR({ url, status: 0 }));
};

const assertJsonObject = (props: { url: string; body: string }): void => {
  const { url, body } = props;

  try {
    const parsed = JSON.parse(body) as object | null;
    if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("top-level JSON value must be an object");
    }
  } catch (thrown) {
    const detail =
      thrown instanceof Error ? thrown.message : "could not parse JSON";
    throw new Error(PROVIDER_JSON_ERROR({ url, detail }));
  }
};

export const createEspnProvider = (props: {
  userAgent: string;
  cacheDir: string;
  fetchImpl?: typeof fetch;
}): EspnGameLogProvider => {
  const { userAgent, cacheDir, fetchImpl = fetch } = props;

  const fetchText = async (url: string): Promise<string> => {
    if (fetchImpl === fetch) {
      return fetchTextWithBackoff({ url, userAgent });
    }

    const response = await fetchImpl(url, {
      headers: {
        "User-Agent": userAgent,
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(
        PROVIDER_HTTP_ERROR({ url, status: response.status }),
      );
    }

    return response.text();
  };

  return {
    fetchScoreboard: async (innerProps) => {
      const url = `${ESPN_SCOREBOARD_URL}?dates=${innerProps.dateYyyymmdd}`;
      const body = await fetchText(url);
      assertJsonObject({ url, body });
      writeCacheFile({
        cacheDir,
        fileName: `scoreboard-${innerProps.dateYyyymmdd}.json`,
        body,
      });
      return body;
    },
    fetchSummary: async (innerProps) => {
      const url = `${ESPN_SUMMARY_URL}?event=${innerProps.eventId}`;
      const body = await fetchText(url);
      assertJsonObject({ url, body });
      writeCacheFile({
        cacheDir,
        fileName: `summary-${innerProps.eventId}.json`,
        body,
      });
      return body;
    },
  };
};