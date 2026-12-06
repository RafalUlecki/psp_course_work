import type { AUTH_TOKEN_MESSAGE_TYPE } from "../../constants";

export interface ExternalAuthTokenMessage {
  type: typeof AUTH_TOKEN_MESSAGE_TYPE;
  token: string;
  state: string;
  refreshToken: string | null;
  accessExpiresAt: string | null;
}