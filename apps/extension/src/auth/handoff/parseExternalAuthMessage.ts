import { AUTH_TOKEN_MESSAGE_TYPE } from "../constants";
import type { ExternalAuthTokenMessage } from "./types/externalAuthMessage";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

export const parseExternalAuthMessage = (
  message: unknown,
): ExternalAuthTokenMessage | null => {
  if (!isRecord(message)) {
    return null;
  }

  if (message.type !== AUTH_TOKEN_MESSAGE_TYPE) {
    return null;
  }

  if (typeof message.token !== "string" || message.token.length === 0) {
    return null;
  }

  if (typeof message.state !== "string" || message.state.length === 0) {
    return null;
  }

  const refreshToken =
    typeof message.refreshToken === "string" && message.refreshToken.length > 0
      ? message.refreshToken
      : null;
  const accessExpiresAt =
    typeof message.accessExpiresAt === "string" &&
    message.accessExpiresAt.length > 0
      ? message.accessExpiresAt
      : null;

  return {
    type: AUTH_TOKEN_MESSAGE_TYPE,
    token: message.token,
    state: message.state,
    refreshToken,
    accessExpiresAt,
  };
};