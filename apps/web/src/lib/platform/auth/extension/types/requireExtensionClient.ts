import {
  HOVERATE_EXTENSION_KEY_HEADER,
  HOVERATE_EXTENSION_ORIGIN_HEADER,
} from "hoverate/shared/http/extensionHeaders";

import type { RequireAuthProps } from "../../session/requireAuth";
import type { RequireAuthResult } from "../../session/requireAuth";
import type { UnauthorizedHttpResult } from "../../session/types/unauthorizedResult";

export { HOVERATE_EXTENSION_KEY_HEADER, HOVERATE_EXTENSION_ORIGIN_HEADER };

export interface ExtensionClientConfig {
  extensionApiKey: string;
  allowedOrigins: readonly string[];
}

export interface RequireExtensionClientProps {
  method?: string;
  hoverateKeyHeader: string | null;
  originHeader: string | null;
  extensionOriginHeader: string | null;
}

export interface RequireExtensionClientSuccess {
  ok: true;
}

export type RequireExtensionClientResult =
  | RequireExtensionClientSuccess
  | UnauthorizedHttpResult;

export interface GuardExtensionApiAccessProps extends RequireAuthProps {
  hoverateKeyHeader: string | null;
  originHeader: string | null;
  extensionOriginHeader: string | null;
}

export interface GuardExtensionApiAccessDeps {
  extensionConfig?: ExtensionClientConfig;
}

export type GuardExtensionApiAccessResult = RequireAuthResult;