import { shouldRefreshAccessToken } from "./shouldRefreshAccessToken";
import type { EnsureFreshAccessTokenProps } from "./types/ensureFreshAccessToken";

export const ensureFreshAccessToken = async (
  props: EnsureFreshAccessTokenProps,
): Promise<void> => {
  const {
    nowMs,
    readRefreshToken,
    readAccessExpiresAt,
    refreshSession,
    bufferMs,
  } = props;

  const refreshToken = await readRefreshToken();

  if (refreshToken === null) {
    return;
  }

  const accessExpiresAt = await readAccessExpiresAt();

  if (
    !shouldRefreshAccessToken({
      accessExpiresAt,
      nowMs,
      bufferMs,
    })
  ) {
    return;
  }

  await refreshSession();
};