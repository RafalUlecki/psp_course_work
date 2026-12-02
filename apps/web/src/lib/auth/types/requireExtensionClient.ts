import type { RequireAuthProps } from "./requireAuth";
import type { RequireAuthResult } from "./requireAuth";
import type { UnauthorizedHttpResult } from "./unauthorizedResult";

export const PROPHOVER_EXTENSION_KEY_HEADER = "X-PropHover-Key";

export interface ExtensionClientConfig {
  extensionApiKey: string;
  allowedOrigins: readonly string[];
}

export interface RequireExtensionClientProps {
  method?: string;
  prophoverKeyHeader: string | null;
  originHeader: string | null;
}

export interface RequireExtensionClientSuccess {
  ok: true;
}

export type RequireExtensionClientResult =
  | RequireExtensionClientSuccess
  | UnauthorizedHttpResult;

export interface GuardExtensionApiAccessProps extends RequireAuthProps {
  prophoverKeyHeader: string | null;
  originHeader: string | null;
}

export interface GuardExtensionApiAccessDeps {
  extensionConfig?: ExtensionClientConfig;
}

export type GuardExtensionApiAccessResult = RequireAuthResult;