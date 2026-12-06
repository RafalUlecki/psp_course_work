import { HOVERATE_AUTH_TOKEN_MESSAGE_TYPE } from "../constants";
import { isValidChromeExtensionId } from "./isValidChromeExtensionId";
import { isValidHandoffState } from "./isValidHandoffState";
import type { ChromeRuntimeSendMessageResponse } from "../../types/chromeRuntime";
import type {
  SendAuthTokenToExtensionProps,
  SendAuthTokenToExtensionResult,
} from "./types/sendAuthTokenToExtension";

const isSuccessfulAck = (
  response: ChromeRuntimeSendMessageResponse,
): boolean => response !== null && response.ok === true;

export const sendAuthTokenToExtension = (
  props: SendAuthTokenToExtensionProps,
): Promise<SendAuthTokenToExtensionResult> => {
  const { extensionId, state, token, refreshToken, accessExpiresAt, chromeRuntime } =
    props;

  if (!isValidChromeExtensionId(extensionId)) {
    return Promise.resolve({ ok: false, reason: "invalid_extension_id" });
  }

  if (!isValidHandoffState(state)) {
    return Promise.resolve({ ok: false, reason: "invalid_state" });
  }

  if (chromeRuntime === null || typeof chromeRuntime.sendMessage !== "function") {
    return Promise.resolve({ ok: false, reason: "missing_runtime" });
  }

  return new Promise((resolve) => {
    chromeRuntime.sendMessage(
      extensionId,
      {
        type: HOVERATE_AUTH_TOKEN_MESSAGE_TYPE,
        token,
        state,
        refreshToken,
        accessExpiresAt,
      },
      (response: ChromeRuntimeSendMessageResponse) => {
        if (chromeRuntime.lastError !== undefined) {
          resolve({ ok: false, reason: "no_response" });
          return;
        }

        if (!isSuccessfulAck(response)) {
          resolve({ ok: false, reason: "rejected" });
          return;
        }

        resolve({ ok: true });
      },
    );
  });
};