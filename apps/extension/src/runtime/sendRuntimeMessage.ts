export const sendRuntimeMessage = <TResponse>(
  message: object,
): Promise<TResponse | null> =>
  new Promise((resolve) => {
    chrome.runtime.sendMessage(message, (response) => {
      const lastError = chrome.runtime.lastError;

      if (lastError !== undefined) {
        console.error("[Hoverate] runtime message failed:", lastError.message);
        resolve(null);
        return;
      }

      resolve(response as TResponse);
    });
  });