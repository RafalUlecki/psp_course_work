import { parseJsonObject } from "psp_course_work/shared/http/parseJsonObject";
import { okFailure, okSuccess } from "psp_course_work/shared/result/okResult";

import {
  INVALID_JSON_BODY_ERROR,
  MISSING_REFRESH_TOKEN_ERROR,
} from "./errors";
import type {
  ParseRefreshBodyProps,
  ParseRefreshBodyResult,
} from "./types/parseRefreshBody";

export const parseRefreshBody = (
  props: ParseRefreshBodyProps,
): ParseRefreshBodyResult => {
  const { bodyText } = props;

  const parsed = parseJsonObject<{ refreshToken?: string }>(bodyText);

  if (parsed === null) {
    return okFailure(INVALID_JSON_BODY_ERROR);
  }

  if (typeof parsed.refreshToken !== "string" || parsed.refreshToken.length === 0) {
    return okFailure(MISSING_REFRESH_TOKEN_ERROR);
  }

  return okSuccess({ refreshToken: parsed.refreshToken });
};