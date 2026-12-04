import { parseExternalAuthMessage } from "./parseExternalAuthMessage";
import { isAllowedWebSenderOrigin } from "./resolveAllowedSenderOrigin";
import type { PendingAuthStateStore } from "./pendingAuthState";

export interface ValidateExternalAuthMessageProps {
  message: unknown;
  senderOrigin: string | undefined;
  configuredWebOrigin: string;
  pendingStates: PendingAuthStateStore;
  nowMs: number;
}

export type ValidateExternalAuthMessageResult =
  | {
      ok: true;
      token: string;
      refreshToken: string | null;
      accessExpiresAt: string | null;
    }
  | { ok: false };

export const validateExternalAuthMessage = (
  props: ValidateExternalAuthMessageProps,
): ValidateExternalAuthMessageResult => {
  const { message, senderOrigin, configuredWebOrigin, pendingStates, nowMs } =
    props;

  if (senderOrigin === undefined || senderOrigin.length === 0) {
    return { ok: false };
  }

  if (
    !isAllowedWebSenderOrigin({
      origin: senderOrigin,
      configuredWebOrigin,
    })
  ) {
    return { ok: false };
  }

  const parsed = parseExternalAuthMessage(message);

  if (parsed === null) {
    return { ok: false };
  }

  if (!pendingStates.consume(parsed.state, nowMs)) {
    return { ok: false };
  }

  return {
    ok: true,
    token: parsed.token,
    refreshToken: parsed.refreshToken,
    accessExpiresAt: parsed.accessExpiresAt,
  };
};