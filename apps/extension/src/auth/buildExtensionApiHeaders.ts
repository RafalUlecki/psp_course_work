export const PROPHOVER_EXTENSION_KEY_HEADER = "X-PropHover-Key";
export const PROPHOVER_EXTENSION_ORIGIN_HEADER = "X-PropHover-Extension-Origin";

export const buildExtensionClientOrigin = (): string =>
  `chrome-extension://${chrome.runtime.id}`;

export const appendExtensionClientHeaders = (
  headers: Headers,
  extensionApiKey: string,
): void => {
  headers.set(PROPHOVER_EXTENSION_ORIGIN_HEADER, buildExtensionClientOrigin());

  if (extensionApiKey.length > 0) {
    headers.set(PROPHOVER_EXTENSION_KEY_HEADER, extensionApiKey);
  }
};

export const extensionClientHeaderRecord = (
  extensionApiKey: string,
): Record<string, string> => {
  const headers: Record<string, string> = {
    [PROPHOVER_EXTENSION_ORIGIN_HEADER]: buildExtensionClientOrigin(),
  };

  if (extensionApiKey.length > 0) {
    headers[PROPHOVER_EXTENSION_KEY_HEADER] = extensionApiKey;
  }

  return headers;
};