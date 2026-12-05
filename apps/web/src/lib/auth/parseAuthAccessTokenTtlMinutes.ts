import { okFailure, okSuccess } from "psp_course_work/shared/result/okResult";

import { parsePositiveIntEnv } from "../env/parsePositiveIntEnv";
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

  const parsed = parsePositiveIntEnv({
    raw,
    defaultValue: DEFAULT_AUTH_ACCESS_TOKEN_TTL_MINUTES,
    invalidError: INVALID_AUTH_ACCESS_TOKEN_TTL_MINUTES_ERROR,
  });

  if (!parsed.ok) {
    return okFailure(parsed.error);
  }

  return okSuccess({ minutes: parsed.value });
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