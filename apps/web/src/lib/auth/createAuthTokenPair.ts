import { randomUUID } from "node:crypto";

import {
  AUTH_TOKEN_KIND_ACCESS,
  AUTH_TOKEN_KIND_REFRESH,
  MS_PER_DAY,
  MS_PER_MINUTE,
} from "./constants";
import { getAuthAccessTokenTtlMinutes } from "./parseAuthAccessTokenTtlMinutes";
import { getAuthRefreshTokenTtlDays } from "./parseAuthRefreshTokenTtlDays";
import { generateRawToken, hashToken } from "./tokenSecret";
import type { AuthTokenStore } from "./types/authTokenStore";
import type {
  AuthTokenPair,
  CreateAuthTokenPairProps,
} from "./types/createAuthTokenPair";

const insertToken = async (props: {
  store: AuthTokenStore;
  userId: string;
  clientId: string;
  rawToken: string;
  kind: typeof AUTH_TOKEN_KIND_ACCESS | typeof AUTH_TOKEN_KIND_REFRESH;
  familyId: string;
  createdAt: Date;
  expiresAt: Date;
}): Promise<void> => {
  const {
    store,
    userId,
    clientId,
    rawToken,
    kind,
    familyId,
    createdAt,
    expiresAt,
  } = props;

  await store.insert({
    id: randomUUID(),
    userId,
    clientId,
    tokenHash: hashToken(rawToken),
    kind,
    familyId,
    createdAt,
    expiresAt,
    revokedAt: null,
  });
};

export const createAuthTokenPair = async (
  props: CreateAuthTokenPairProps,
  store: AuthTokenStore,
): Promise<AuthTokenPair> => {
  const {
    userId,
    clientId,
    now = new Date(),
    accessTtlMinutes = getAuthAccessTokenTtlMinutes(),
    refreshTtlDays = getAuthRefreshTokenTtlDays(),
    familyId = randomUUID(),
  } = props;

  const accessToken = generateRawToken();
  const refreshToken = generateRawToken();
  const accessExpiresAt = new Date(now.getTime() + accessTtlMinutes * MS_PER_MINUTE);
  const refreshExpiresAt = new Date(now.getTime() + refreshTtlDays * MS_PER_DAY);

  await insertToken({
    store,
    userId,
    clientId,
    rawToken: accessToken,
    kind: AUTH_TOKEN_KIND_ACCESS,
    familyId,
    createdAt: now,
    expiresAt: accessExpiresAt,
  });

  await insertToken({
    store,
    userId,
    clientId,
    rawToken: refreshToken,
    kind: AUTH_TOKEN_KIND_REFRESH,
    familyId,
    createdAt: now,
    expiresAt: refreshExpiresAt,
  });

  return {
    accessToken,
    refreshToken,
    accessExpiresAt,
    refreshExpiresAt,
    familyId,
  };
};