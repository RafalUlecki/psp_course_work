import { okFailure, okSuccess } from "psp_course_work/shared/result/okResult";

import {
  AUTH_ACCESS_TOKEN_TTL_MINUTES_ENV,
  DEFAULT_AUTH_ACCESS_TOKEN_TTL_MINUTES,
} from "./constants";
import { INVALID_AUTH_ACCESS_TOKEN_TTL_MINUTES_ERROR } from "./errors";
import type {
  ParseAuthAccessTokenTtlMinutesProps,
  ParseAuthAccessTokenTtlMinutesResult,
} from "./types/parseAuthAccessTokenTtlMinutes";

export const parseAuthAccessTokenTtlMinutes = (
  props: ParseAuthAccessTokenTtlMinutesProps,
): ParseAuthAccessTokenTtlMinutesResult => {
  const { raw } = props;

  if (raw === undefined) {
    return okSuccess({ minutes: DEFAULT_AUTH_ACCESS_TOKEN_TTL_MINUTES });
  }

  const trimmed = raw.trim();
  if (trimmed === "") {
    return okSuccess({ minutes: DEFAULT_AUTH_ACCESS_TOKEN_TTL_MINUTES });
  }

  const minutes = Number(trimmed);
  if (!Number.isFinite(minutes) || minutes < 1) {
    return okFailure(INVALID_AUTH_ACCESS_TOKEN_TTL_MINUTES_ERROR);
  }

  return okSuccess({ minutes });
};

export const getAuthAccessTokenTtlMinutes = (): number => {
  const parsed = parseAuthAccessTokenTtlMinutes({
    raw: process.env[AUTH_ACCESS_TOKEN_TTL_MINUTES_ENV],
  });

  if (!parsed.ok) {
    throw new Error(parsed.error);
  }

  return parsed.minutes;
};