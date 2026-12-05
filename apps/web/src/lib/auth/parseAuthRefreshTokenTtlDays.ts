import { okFailure, okSuccess } from "psp_course_work/shared/result/okResult";

import { parsePositiveIntEnv } from "../env/parsePositiveIntEnv";
import {
  AUTH_REFRESH_TOKEN_TTL_DAYS_ENV,
  DEFAULT_AUTH_REFRESH_TOKEN_TTL_DAYS,
} from "./constants";
import { INVALID_AUTH_REFRESH_TOKEN_TTL_DAYS_ERROR } from "./errors";
import type {
  ParseAuthRefreshTokenTtlDaysProps,
  ParseAuthRefreshTokenTtlDaysResult,
} from "./types/parseAuthRefreshTokenTtlDays";

export const parseAuthRefreshTokenTtlDays = (
  props: ParseAuthRefreshTokenTtlDaysProps,
): ParseAuthRefreshTokenTtlDaysResult => {
  const { raw } = props;

  const parsed = parsePositiveIntEnv({
    raw,
    defaultValue: DEFAULT_AUTH_REFRESH_TOKEN_TTL_DAYS,
    invalidError: INVALID_AUTH_REFRESH_TOKEN_TTL_DAYS_ERROR,
  });

  if (!parsed.ok) {
    return okFailure(parsed.error);
  }

  return okSuccess({ days: parsed.value });
};

export const getAuthRefreshTokenTtlDays = (): number => {
  const parsed = parseAuthRefreshTokenTtlDays({
    raw: process.env[AUTH_REFRESH_TOKEN_TTL_DAYS_ENV],
  });

  if (!parsed.ok) {
    throw new Error(parsed.error);
  }

  return parsed.days;
};