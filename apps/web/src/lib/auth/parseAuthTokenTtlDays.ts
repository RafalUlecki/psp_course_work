import { okFailure, okSuccess } from "psp_course_work/shared/result/okResult";

import { parsePositiveIntEnv } from "../env/parsePositiveIntEnv";
import {
  AUTH_TOKEN_TTL_DAYS_ENV,
  DEFAULT_AUTH_TOKEN_TTL_DAYS,
} from "./constants";
import { INVALID_AUTH_TOKEN_TTL_DAYS_ERROR } from "./errors";
import type {
  ParseAuthTokenTtlDaysProps,
  ParseAuthTokenTtlDaysResult,
} from "./types/parseAuthTokenTtlDays";

export const parseAuthTokenTtlDays = (
  props: ParseAuthTokenTtlDaysProps,
): ParseAuthTokenTtlDaysResult => {
  const { raw } = props;

  const parsed = parsePositiveIntEnv({
    raw,
    defaultValue: DEFAULT_AUTH_TOKEN_TTL_DAYS,
    invalidError: INVALID_AUTH_TOKEN_TTL_DAYS_ERROR,
  });

  if (!parsed.ok) {
    return okFailure(parsed.error);
  }

  return okSuccess({ days: parsed.value });
};

export const getAuthTokenTtlDays = (): number => {
  const parsed = parseAuthTokenTtlDays({
    raw: process.env[AUTH_TOKEN_TTL_DAYS_ENV],
  });

  if (!parsed.ok) {
    throw new Error(parsed.error);
  }

  return parsed.days;
};
