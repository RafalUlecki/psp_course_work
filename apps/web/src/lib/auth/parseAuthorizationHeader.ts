import { okFailureBare, okSuccess } from "psp_course_work/shared/result/okResult";

import { BEARER_PREFIX } from "./constants";
import type {
  ParseAuthorizationHeaderProps,
  ParseAuthorizationHeaderResult,
} from "./types/parseAuthorizationHeader";

export const parseAuthorizationHeader = (
  props: ParseAuthorizationHeaderProps,
): ParseAuthorizationHeaderResult => {
  const { authorizationHeader } = props;

  if (authorizationHeader === null) {
    return okFailureBare();
  }

  const trimmed = authorizationHeader.trim();
  if (trimmed.length <= BEARER_PREFIX.length) {
    return okFailureBare();
  }

  const scheme = trimmed.slice(0, BEARER_PREFIX.length);
  if (scheme.toLowerCase() !== BEARER_PREFIX.toLowerCase()) {
    return okFailureBare();
  }

  const rawToken = trimmed.slice(BEARER_PREFIX.length).trim();
  if (rawToken === "" || rawToken.includes(" ")) {
    return okFailureBare();
  }

  return okSuccess({ rawToken });
};
