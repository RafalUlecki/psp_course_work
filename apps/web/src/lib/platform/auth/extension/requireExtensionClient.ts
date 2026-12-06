import { prismaAuthTokenStore } from "../stores/prismaAuthTokenStore";
import { prismaUserStore } from "../stores/prismaUserStore";
import { compareExtensionApiKey } from "./compareExtensionApiKey";
import { readExtensionClientConfig } from "./readExtensionClientConfig";
import { isRequireAuthOk, requireAuth } from "../session/requireAuth";
import type { AuthTokenStore } from "../stores/types/authTokenStore";
import type {
  ExtensionClientConfig,
  GuardExtensionApiAccessDeps,
  GuardExtensionApiAccessProps,
  GuardExtensionApiAccessResult,
  RequireExtensionClientProps,
  RequireExtensionClientResult,
  RequireExtensionClientSuccess,
} from "./types/requireExtensionClient";
import type { UserStore } from "../stores/types/userStore";
import type { UnauthorizedHttpResult } from "../session/types/unauthorizedResult";
import { unauthorizedResult } from "../session/unauthorizedResult";

const OPTIONS_METHOD = "OPTIONS";

export const resolveExtensionRequestOrigin = (props: {
  originHeader: string | null;
  extensionOriginHeader: string | null;
}): string => {
  const { originHeader, extensionOriginHeader } = props;
  const fromExtension = (extensionOriginHeader ?? "").trim();

  if (fromExtension.length > 0) {
    return fromExtension;
  }

  return originHeader ?? "";
};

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
  const { method, hoverateKeyHeader, originHeader, extensionOriginHeader } =
    props;

  if (method === OPTIONS_METHOD) {
    return extensionClientOk();
  }

  if (config.extensionApiKey === "" || config.allowedOrigins.length === 0) {
    return unauthorizedResult();
  }

  const providedKey = hoverateKeyHeader ?? "";
  if (!compareExtensionApiKey({ expected: config.extensionApiKey, provided: providedKey })) {
    return unauthorizedResult();
  }

  const origin = resolveExtensionRequestOrigin({
    originHeader,
    extensionOriginHeader,
  });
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
    hoverateKeyHeader,
    originHeader,
    extensionOriginHeader,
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
      hoverateKeyHeader,
      originHeader,
      extensionOriginHeader,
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