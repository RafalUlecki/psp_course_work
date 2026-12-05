import {
  HOVERATE_EXTENSION_KEY_HEADER,
  HOVERATE_EXTENSION_ORIGIN_HEADER,
} from "hoverate/shared/http/extensionHeaders";

export const buildExtensionClientOrigin = (): string =>
  `chrome-extension://${chrome.runtime.id}`;

export const appendExtensionClientHeaders = (
  headers: Headers,
  extensionApiKey: string,
): void => {
  headers.set(HOVERATE_EXTENSION_ORIGIN_HEADER, buildExtensionClientOrigin());

  if (extensionApiKey.length > 0) {
    headers.set(HOVERATE_EXTENSION_KEY_HEADER, extensionApiKey);
  }
};

export const extensionClientHeaderRecord = (
  extensionApiKey: string,
): Record<string, string> => {
  const headers: Record<string, string> = {
    [HOVERATE_EXTENSION_ORIGIN_HEADER]: buildExtensionClientOrigin(),
  };

  if (extensionApiKey.length > 0) {
    headers[HOVERATE_EXTENSION_KEY_HEADER] = extensionApiKey;
  }

  return headers;
};