import {
  INVALID_JSON_BODY_ERROR,
  INVALID_REFRESH_BODY_ERROR,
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

  let parsed: { refreshToken?: string };

  try {
    const value: { refreshToken?: string } = JSON.parse(bodyText);
    if (value === null || typeof value !== "object" || Array.isArray(value)) {
      return { ok: false, error: INVALID_REFRESH_BODY_ERROR };
    }
    parsed = value;
  } catch {
    return { ok: false, error: INVALID_JSON_BODY_ERROR };
  }

  if (typeof parsed.refreshToken !== "string" || parsed.refreshToken.length === 0) {
    return { ok: false, error: MISSING_REFRESH_TOKEN_ERROR };
  }

  return { ok: true, refreshToken: parsed.refreshToken };
};