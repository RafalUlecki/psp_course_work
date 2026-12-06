export interface EnsureFreshAccessTokenProps {
  nowMs: number;
  readRefreshToken: () => Promise<string | null>;
  readAccessExpiresAt: () => Promise<string | null>;
  refreshSession: () => Promise<boolean>;
  bufferMs: number;
}

export type EnsureFreshAccessTokenResult = Promise<void>;