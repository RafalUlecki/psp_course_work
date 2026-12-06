import { isExtensionAuthFlow } from "../navigation/isExtensionAuthFlow";
import { isValidHandoffState } from "./isValidHandoffState";
import { resolveExtensionTargetId } from "./resolveExtensionTargetId";
import { sendAuthTokenToExtension } from "./sendAuthTokenToExtension";
import type { ChromeRuntime } from "../../types/chromeRuntime";
import type { SendAuthTokenToExtensionResult } from "./types/sendAuthTokenToExtension";

interface ResolveAuthHandoffProps {
  ext: string | null;
  state: string | null;
  extIdFromQuery: string | null;
  fallbackExtensionId: string | undefined;
  token: string;
  refreshToken: string | null;
  accessExpiresAt: string | null;
  chromeRuntime: ChromeRuntime | null;
}

export interface ResolveAuthHandoffResult {
  attempted: boolean;
  handoff: SendAuthTokenToExtensionResult | null;
}

export const resolveAuthHandoff = (
  props: ResolveAuthHandoffProps,
): Promise<ResolveAuthHandoffResult> => {
  const {
    ext,
    state,
    extIdFromQuery,
    fallbackExtensionId,
    token,
    refreshToken,
    accessExpiresAt,
    chromeRuntime,
  } = props;

  if (!isExtensionAuthFlow(ext)) {
    return Promise.resolve({ attempted: false, handoff: null });
  }

  const extensionId = resolveExtensionTargetId({
    extIdFromQuery,
    fallbackExtensionId,
  });
  const stateValue = state ?? "";

  if (extensionId === null || !isValidHandoffState(stateValue)) {
    return Promise.resolve({
      attempted: true,
      handoff: {
        ok: false,
        reason:
          extensionId === null ? "invalid_extension_id" : "invalid_state",
      },
    });
  }

  return sendAuthTokenToExtension({
    extensionId,
    state: stateValue,
    token,
    refreshToken,
    accessExpiresAt,
    chromeRuntime,
  }).then((handoff) => ({ attempted: true, handoff }));
};