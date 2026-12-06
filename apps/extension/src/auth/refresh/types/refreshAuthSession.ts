export interface RefreshAuthSessionProps {
  apiBase: string;
  extensionApiKey: string;
  refreshToken: string;
  fetchImpl: typeof fetch;
}

export type RefreshAuthSessionResult =
  | {
      ok: true;
      accessToken: string;
      refreshToken: string;
      accessExpiresAt: string;
    }
  | { ok: false };