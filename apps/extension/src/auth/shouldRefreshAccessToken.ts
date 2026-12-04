import type {
  ShouldRefreshAccessTokenProps,
  ShouldRefreshAccessTokenResult,
} from "./types/shouldRefreshAccessToken";

export const shouldRefreshAccessToken = (
  props: ShouldRefreshAccessTokenProps,
): ShouldRefreshAccessTokenResult => {
  const { accessExpiresAt, nowMs, bufferMs } = props;

  if (accessExpiresAt === null) {
    return false;
  }

  const expiresMs = Date.parse(accessExpiresAt);

  if (!Number.isFinite(expiresMs)) {
    return false;
  }

  return nowMs + bufferMs >= expiresMs;
};