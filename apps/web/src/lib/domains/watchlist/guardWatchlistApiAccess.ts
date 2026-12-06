import {
  guardExtensionApiAccess,
  isExtensionClientOk,
  isGuardExtensionApiAccessOk,
  requireExtensionClient,
} from "../../platform/auth/extension/requireExtensionClient";
import { requireAuth } from "../../platform/auth/session/requireAuth";
import type {
  GuardExtensionApiAccessDeps,
  GuardExtensionApiAccessProps,
  GuardExtensionApiAccessResult,
} from "../../platform/auth/extension/types/requireExtensionClient";
import type { AuthTokenStore } from "../../platform/auth/stores/types/authTokenStore";
import type { UserStore } from "../../platform/auth/stores/types/userStore";
import { prismaAuthTokenStore } from "../../platform/auth/stores/prismaAuthTokenStore";
import { prismaUserStore } from "../../platform/auth/stores/prismaUserStore";
import {
  isRequireAuthenticatedSessionOk,
  requireAuthenticatedSession,
} from "../../platform/auth/session/requireAuthenticatedSession";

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