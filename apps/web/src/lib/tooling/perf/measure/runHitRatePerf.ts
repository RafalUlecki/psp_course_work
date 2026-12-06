import { countDemoCsvSize } from "../cli/collectConditions";
import { isUnderTargetMs } from "../report/compareToTarget";
import {
  PERF_COMMAND,
  PERF_LOGIN_EMAIL,
  PERF_PLAYER_ID,
  PERF_TARGET_MS,
} from "../constants";
import { formatPerfReport } from "../report/formatPerfReport";
import { loginDemoUser } from "../auth/loginDemoUser";
import { measureHitRate } from "./measureHitRate";
import { summarizeLatencies } from "../report/percentile";
import { probeHitRateAuth } from "../auth/probeHitRateAuth";
import { readPerfExtensionClientHeaders } from "../auth/readPerfExtensionClientHeaders";
import type {
  RunHitRatePerfProps,
  RunHitRatePerfResult,
} from "./types/runHitRatePerf";

export const runHitRatePerf = async (
  props: RunHitRatePerfProps,
): Promise<RunHitRatePerfResult> => {
  const {
    baseUrl,
    measuredCount,
    warmupCount,
    csvText,
    fetchImpl,
    nowMs,
    measuredAt,
    machine,
    command,
    extensionClientHeaders: extensionClientHeadersOverride,
    perfEnv,
  } = props;

  let extensionClientHeaders: Record<string, string>;
  if (extensionClientHeadersOverride !== undefined) {
    extensionClientHeaders = extensionClientHeadersOverride;
  } else {
    const read = readPerfExtensionClientHeaders({
      env: perfEnv ?? {
        PERF_EXTENSION_ORIGIN: process.env.PERF_EXTENSION_ORIGIN,
      },
    });
    if (!read.ok) {
      return read;
    }
    extensionClientHeaders = read.headers;
  }

  const probe = await probeHitRateAuth({
    baseUrl,
    extensionClientHeaders,
    fetchImpl,
  });
  if (!probe.ok) {
    return probe;
  }

  let token: string | null = null;
  if (probe.authRequired) {
    const login = await loginDemoUser({ baseUrl, fetchImpl });
    if (!login.ok) {
      return login;
    }
    token = login.token;
  }

  const measured = await measureHitRate({
    baseUrl,
    measuredCount,
    warmupCount,
    token,
    extensionClientHeaders,
    fetchImpl,
    nowMs,
  });
  if (!measured.ok) {
    return measured;
  }

  const summary = summarizeLatencies(measured.samplesMs);
  const csvSize = countDemoCsvSize({ csvText });
  const typicalPassed = isUnderTargetMs({
    valueMs: summary.p50Ms,
    targetMs: PERF_TARGET_MS,
  });
  const report = formatPerfReport({
    measuredAt,
    command: command === "" ? PERF_COMMAND : command,
    baseUrl,
    measuredCount,
    warmupCount,
    authRequired: probe.authRequired,
    loginEmail: probe.authRequired ? PERF_LOGIN_EMAIL : null,
    playerId: PERF_PLAYER_ID,
    playerGameCount: measured.playerGameCount,
    csvSize,
    machine,
    summary,
    targetMs: PERF_TARGET_MS,
  });

  return {
    ok: true,
    report,
    summary,
    authRequired: probe.authRequired,
    typicalPassed,
    csvSize,
    playerGameCount: measured.playerGameCount,
  };
};