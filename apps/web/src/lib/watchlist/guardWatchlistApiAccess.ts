import {
  guardExtensionApiAccess,
  isExtensionClientOk,
  isGuardExtensionApiAccessOk,
  requireExtensionClient,
} from "../auth/requireExtensionClient";
import { requireAuth } from "../auth/requireAuth";
import type {
  GuardExtensionApiAccessDeps,
  GuardExtensionApiAccessProps,
  GuardExtensionApiAccessResult,
} from "../auth/types/requireExtensionClient";
import type { AuthTokenStore } from "../auth/types/authTokenStore";
import type { UserStore } from "../auth/types/userStore";
import { prismaAuthTokenStore } from "../auth/prismaAuthTokenStore";
import { prismaUserStore } from "../auth/prismaUserStore";
import {
  isRequireAuthenticatedSessionOk,
  requireAuthenticatedSession,
} from "../auth/requireAuthenticatedSession";

export const guardWatchlistApiAccess = async (
  props: GuardExtensionApiAccessProps,
  deps: GuardExtensionApiAccessDeps = {},
  tokenStore: AuthTokenStore = prismaAuthTokenStore,
  userStore: UserStore = prismaUserStore,
): Promise<GuardExtensionApiAccessResult> => {
  const extension = requireExtensionClient(
    {
      method: props.method,
      prophoverKeyHeader: props.prophoverKeyHeader,
      originHeader: props.originHeader,
      extensionOriginHeader: props.extensionOriginHeader,
    },
    deps.extensionConfig,
  );

  if (isExtensionClientOk(extension)) {
    return guardExtensionApiAccess(props, deps, tokenStore, userStore);
  }

  const session = await requireAuth(
    {
      authorizationHeader: props.authorizationHeader,
      now: props.now,
      method: props.method,
      pathname: props.pathname,
      authRequired: props.authRequired,
      publicRoutes: props.publicRoutes,
    },
    tokenStore,
    userStore,
  );

  if (!isGuardExtensionApiAccessOk(session)) {
    return session;
  }

  const authenticated = requireAuthenticatedSession(session);

  if (!isRequireAuthenticatedSessionOk(authenticated)) {
    return authenticated;
  }

  return authenticated;
};