export interface AuthTokenPairJsonFields {
  token?: string;
  refreshToken?: string;
  accessExpiresAt?: string;
  error?: string;
}

export interface ParsedAuthTokenPairSuccess {
  ok: true;
  token: string;
  refreshToken: string;
  accessExpiresAt: string;
}

export interface ParsedAuthTokenPairFailure {
  ok: false;
}

export type ParsedAuthTokenPair =
  | ParsedAuthTokenPairSuccess
  | ParsedAuthTokenPairFailure;

export const parseAuthTokenPairJson = (
  parsed: AuthTokenPairJsonFields | null,
): ParsedAuthTokenPair => {
  if (
    parsed === null ||
    typeof parsed.token !== "string" ||
    typeof parsed.refreshToken !== "string" ||
    typeof parsed.accessExpiresAt !== "string"
  ) {
    return { ok: false };
  }

  return {
    ok: true,
    token: parsed.token,
    refreshToken: parsed.refreshToken,
    accessExpiresAt: parsed.accessExpiresAt,
  };
};