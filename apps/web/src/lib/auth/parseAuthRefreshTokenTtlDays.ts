import { okFailure, okSuccess } from "psp_course_work/shared/result/okResult";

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

  if (raw === undefined) {
    return okSuccess({ days: DEFAULT_AUTH_REFRESH_TOKEN_TTL_DAYS });
  }

  const trimmed = raw.trim();
  if (trimmed === "") {
    return okSuccess({ days: DEFAULT_AUTH_REFRESH_TOKEN_TTL_DAYS });
  }

  const days = Number(trimmed);
  if (!Number.isFinite(days) || days < 1) {
    return okFailure(INVALID_AUTH_REFRESH_TOKEN_TTL_DAYS_ERROR);
  }

  return okSuccess({ days });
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