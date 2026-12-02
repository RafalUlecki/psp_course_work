import { prismaAuthTokenStore } from "./prismaAuthTokenStore";
import { prismaUserStore } from "./prismaUserStore";
import { compareExtensionApiKey } from "./compareExtensionApiKey";
import { readExtensionClientConfig } from "./readExtensionClientConfig";
import { isRequireAuthOk, requireAuth } from "./requireAuth";
import type { AuthTokenStore } from "./types/authTokenStore";
import type {
  ExtensionClientConfig,
  GuardExtensionApiAccessDeps,
  GuardExtensionApiAccessProps,
  GuardExtensionApiAccessResult,
  RequireExtensionClientProps,
  RequireExtensionClientResult,
  RequireExtensionClientSuccess,
} from "./types/requireExtensionClient";
import type { UserStore } from "./types/userStore";
import type { UnauthorizedHttpResult } from "./types/unauthorizedResult";
import { unauthorizedResult } from "./unauthorizedResult";

const OPTIONS_METHOD = "OPTIONS";

const extensionClientOk = (): RequireExtensionClientSuccess => ({
  ok: true,
});

const isUnauthorized = (
  result: RequireExtensionClientResult,
): result is UnauthorizedHttpResult => "status" in result;

export const isExtensionClientOk = (
  result: RequireExtensionClientResult,
): result is RequireExtensionClientSuccess =>
  "ok" in result && result.ok === true;

export const requireExtensionClient = (
  props: RequireExtensionClientProps,
  config: ExtensionClientConfig = readExtensionClientConfig(),
): RequireExtensionClientResult => {
  const { method, prophoverKeyHeader, originHeader } = props;

  if (method === OPTIONS_METHOD) {
    return extensionClientOk();
  }

  if (config.extensionApiKey === "" || config.allowedOrigins.length === 0) {
    return unauthorizedResult();
  }

  const providedKey = prophoverKeyHeader ?? "";
  if (!compareExtensionApiKey({ expected: config.extensionApiKey, provided: providedKey })) {
    return unauthorizedResult();
  }

  const origin = originHeader ?? "";
  if (!config.allowedOrigins.includes(origin)) {
    return unauthorizedResult();
  }

  return extensionClientOk();
};

export const guardExtensionApiAccess = async (
  props: GuardExtensionApiAccessProps,
  deps: GuardExtensionApiAccessDeps = {},
  tokenStore: AuthTokenStore = prismaAuthTokenStore,
  userStore: UserStore = prismaUserStore,
): Promise<GuardExtensionApiAccessResult> => {
  const {
    prophoverKeyHeader,
    originHeader,
    authorizationHeader,
    now,
    method,
    pathname,
    authRequired,
    publicRoutes,
  } = props;

  const extension = requireExtensionClient(
    {
      method,
      prophoverKeyHeader,
      originHeader,
    },
    deps.extensionConfig,
  );

  if (isUnauthorized(extension)) {
    return extension;
  }

  return requireAuth(
    {
      authorizationHeader,
      now,
      method,
      pathname,
      authRequired,
      publicRoutes,
    },
    tokenStore,
    userStore,
  );
};

export const isGuardExtensionApiAccessOk = isRequireAuthOk;