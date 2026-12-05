import { okFailureBare, okSuccess } from "psp_course_work/shared/result/okResult";

import { parseExternalAuthMessage } from "./parseExternalAuthMessage";
import { isAllowedWebSenderOrigin } from "./resolveAllowedSenderOrigin";
import type { AsyncPendingAuthStateStore } from "./pendingAuthState";

export interface ValidateExternalAuthMessageProps {
  message: unknown;
  senderOrigin: string | undefined;
  configuredWebOrigin: string;
  pendingStates: AsyncPendingAuthStateStore;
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

export const validateExternalAuthMessage = async (
  props: ValidateExternalAuthMessageProps,
): Promise<ValidateExternalAuthMessageResult> => {
  const { message, senderOrigin, configuredWebOrigin, pendingStates, nowMs } =
    props;

  if (senderOrigin === undefined || senderOrigin.length === 0) {
    return okFailureBare();
  }

  if (
    !isAllowedWebSenderOrigin({
      origin: senderOrigin,
      configuredWebOrigin,
    })
  ) {
    return okFailureBare();
  }

  const parsed = parseExternalAuthMessage(message);

  if (parsed === null) {
    return okFailureBare();
  }

  const stateAccepted = await pendingStates.consume(parsed.state, nowMs);

  if (!stateAccepted) {
    return okFailureBare();
  }

  return okSuccess({
    token: parsed.token,
    refreshToken: parsed.refreshToken,
    accessExpiresAt: parsed.accessExpiresAt,
  });
};