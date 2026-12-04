export interface ShouldRefreshAccessTokenProps {
  accessExpiresAt: string | null;
  nowMs: number;
  bufferMs: number;
}

export type ShouldRefreshAccessTokenResult = boolean;