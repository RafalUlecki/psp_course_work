import type { ChromeRuntime } from "../../types/chromeRuntime";

export interface SendAuthTokenToExtensionProps {
  extensionId: string;
  state: string;
  token: string;
  refreshToken: string | null;
  accessExpiresAt: string | null;
  chromeRuntime: ChromeRuntime | null;
}

export type SendAuthTokenToExtensionReason =
  | "missing_runtime"
  | "invalid_extension_id"
  | "invalid_state"
  | "no_response"
  | "rejected";

export interface SendAuthTokenToExtensionSuccess {
  ok: true;
}

export interface SendAuthTokenToExtensionFailure {
  ok: false;
  reason: SendAuthTokenToExtensionReason;
}

export type SendAuthTokenToExtensionResult =
  | SendAuthTokenToExtensionSuccess
  | SendAuthTokenToExtensionFailure;