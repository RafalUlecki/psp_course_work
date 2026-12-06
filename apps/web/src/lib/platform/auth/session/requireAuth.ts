import { isAuthRequired } from "../env/parseAuthRequired";
import { prismaAuthTokenStore } from "../stores/prismaAuthTokenStore";
import { prismaUserStore } from "../stores/prismaUserStore";
import { isPublicApiRoute } from "../routes/publicApiRoutes";
import { resolveAuthSession } from "./resolveAuthSession";
import type { AuthTokenStore } from "../stores/types/authTokenStore";
import type {
  RequireAuthProps,
  RequireAuthResult,
  RequireAuthSuccess,
} from "./types/requireAuth";
import type { UserStore } from "../stores/types/userStore";
import { unauthorizedResult } from "./unauthorizedResult";
import { verifyToken } from "../token/verifyToken";

const OPTIONS_METHOD = "OPTIONS";

const skippedResult = (): RequireAuthSuccess => ({
  ok: true,
  skipped: true,
});

export const isRequireAuthOk = (
  result: RequireAuthResult,
): result is RequireAuthSuccess => "ok" in result && result.ok === true;

export const requireAuth = async (
  props: RequireAuthProps,
  store: AuthTokenStore = prismaAuthTokenStore,
  userStore: UserStore = prismaUserStore,
): Promise<RequireAuthResult> => {
  const {
    authorizationHeader,
    now,
    method,
    pathname,
    authRequired = isAuthRequired(),
    publicRoutes,
  } = props;

  if (method === OPTIONS_METHOD) {
    return skippedResult();
  }

  if (
    pathname !== undefined &&
    isPublicApiRoute({ pathname, publicRoutes })
  ) {
    return skippedResult();
  }

  if (!authRequired) {
    return skippedResult();
  }

  const verified = await verifyToken({ authorizationHeader, now }, store);
  if (!verified.ok) {
    return unauthorizedResult();
  }

  const session = await resolveAuthSession(
    { userId: verified.userId },
    userStore,
  );
  if (session === null) {
    return unauthorizedResult();
  }

  return {
    ok: true,
    skipped: false,
    userId: session.userId,
    role: session.role,
    tokenHash: verified.tokenHash,
  };
};