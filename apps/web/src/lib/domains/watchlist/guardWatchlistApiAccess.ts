import {
  guardExtensionApiAccess,
  isExtensionClientOk,
  isGuardExtensionApiAccessOk,
  requireExtensionClient,
} from "../../platform/auth/requireExtensionClient";
import { requireAuth } from "../../platform/auth/requireAuth";
import type {
  GuardExtensionApiAccessDeps,
  GuardExtensionApiAccessProps,
  GuardExtensionApiAccessResult,
} from "../../platform/auth/types/requireExtensionClient";
import type { AuthTokenStore } from "../../platform/auth/types/authTokenStore";
import type { UserStore } from "../../platform/auth/types/userStore";
import { prismaAuthTokenStore } from "../../platform/auth/prismaAuthTokenStore";
import { prismaUserStore } from "../../platform/auth/prismaUserStore";
import {
  isRequireAuthenticatedSessionOk,
  requireAuthenticatedSession,
} from "../../platform/auth/requireAuthenticatedSession";

export const guardWatchlistApiAccess = async (
  props: GuardExtensionApiAccessProps,
  deps: GuardExtensionApiAccessDeps = {},
  tokenStore: AuthTokenStore = prismaAuthTokenStore,
  userStore: UserStore = prismaUserStore,
): Promise<GuardExtensionApiAccessResult> => {
  const extension = requireExtensionClient(
    {
      method: props.method,
      hoverateKeyHeader: props.hoverateKeyHeader,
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
      authRequired: true,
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