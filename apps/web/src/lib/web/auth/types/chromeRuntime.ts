export interface HoverateAuthTokenMessage {
  type: "hoverate:auth-token";
  token: string;
  state: string;
  refreshToken: string | null;
  accessExpiresAt: string | null;
}

export interface HoverateAuthTokenAck {
  ok: true;
}

export type ChromeRuntimeSendMessageResponse = HoverateAuthTokenAck | null;

export interface ChromeRuntimeLastError {
  message?: string;
}

export interface ChromeRuntime {
  lastError?: ChromeRuntimeLastError;
  sendMessage: (
    extensionId: string,
    message: HoverateAuthTokenMessage,
    responseCallback: (response: ChromeRuntimeSendMessageResponse) => void,
  ) => void;
}

export interface ChromeNamespace {
  runtime?: ChromeRuntime;
}