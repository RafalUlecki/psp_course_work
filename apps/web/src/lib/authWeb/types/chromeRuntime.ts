export interface PropHoverAuthTokenMessage {
  type: "prophover:auth-token";
  token: string;
  state: string;
}

export interface PropHoverAuthTokenAck {
  ok: true;
}

export type ChromeRuntimeSendMessageResponse = PropHoverAuthTokenAck | null;

export interface ChromeRuntimeLastError {
  message?: string;
}

export interface ChromeRuntime {
  lastError?: ChromeRuntimeLastError;
  sendMessage: (
    extensionId: string,
    message: PropHoverAuthTokenMessage,
    responseCallback: (response: ChromeRuntimeSendMessageResponse) => void,
  ) => void;
}

export interface ChromeNamespace {
  runtime?: ChromeRuntime;
}