import { okFailureBare, okSuccess } from "psp_course_work/shared/result/okResult";

import { AUTH_TOKEN_KIND_REFRESH } from "./constants";
import { parseAuthorizationHeader } from "./parseAuthorizationHeader";
import { hashToken } from "./tokenSecret";
import type { AuthTokenStore } from "./types/authTokenStore";
import type {
  VerifyTokenProps,
  VerifyTokenResult,
} from "./types/verifyToken";

export const verifyToken = async (
  props: VerifyTokenProps,
  store: AuthTokenStore,
): Promise<VerifyTokenResult> => {
  const { authorizationHeader, now } = props;
  const parsed = parseAuthorizationHeader({ authorizationHeader });

  if (!parsed.ok) {
    return okFailureBare();
  }

  const tokenHash = hashToken(parsed.rawToken);
  const record = await store.findByTokenHash(tokenHash);

  if (record === null) {
    return okFailureBare();
  }

  if (record.kind === AUTH_TOKEN_KIND_REFRESH) {
    return okFailureBare();
  }

  if (record.revokedAt !== null) {
    return okFailureBare();
  }

  if (now.getTime() >= record.expiresAt.getTime()) {
    return okFailureBare();
  }

  return okSuccess({
    userId: record.userId,
    clientId: record.clientId,
    tokenHash: record.tokenHash,
  });
};
