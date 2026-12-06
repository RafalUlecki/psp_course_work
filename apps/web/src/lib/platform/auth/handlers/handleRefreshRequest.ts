import { badRequestJson, jsonHttpError, jsonHttpOk } from "../../http/jsonHttpResult";
import { AUTH_TOKEN_KIND_REFRESH } from "../constants";
import { createAuthTokenPair } from "../token/createAuthTokenPair";
import { INVALID_REFRESH_TOKEN_ERROR } from "../errors";
import { parseRefreshBody } from "./parseRefreshBody";
import { prismaAuthTokenStore } from "../stores/prismaAuthTokenStore";
import { hashToken } from "../token/tokenSecret";
import type { AuthTokenStore } from "../stores/types/authTokenStore";
import type {
  HandleRefreshRequestProps,
  RefreshHttpResult,
} from "./types/handleRefreshRequest";

const invalidRefreshResult = (): RefreshHttpResult =>
  jsonHttpError(401, INVALID_REFRESH_TOKEN_ERROR);

export const handleRefreshRequest = async (
  props: HandleRefreshRequestProps,
  store: AuthTokenStore = prismaAuthTokenStore,
): Promise<RefreshHttpResult> => {
  const { bodyText, now = new Date() } = props;
  const parsed = parseRefreshBody({ bodyText });

  if (!parsed.ok) {
    return badRequestJson(parsed.error);
  }

  const tokenHash = hashToken(parsed.refreshToken);
  const record = await store.findByTokenHash(tokenHash);

  if (record === null || record.kind !== AUTH_TOKEN_KIND_REFRESH) {
    return invalidRefreshResult();
  }

  if (record.revokedAt !== null) {
    if (record.familyId !== null) {
      await store.revokeByFamilyId(record.familyId, now);
    }
    return invalidRefreshResult();
  }

  if (now.getTime() >= record.expiresAt.getTime()) {
    return invalidRefreshResult();
  }

  const familyId = record.familyId ?? record.id;

  await store.revokeByTokenHash(tokenHash, now);

  const pair = await createAuthTokenPair(
    {
      userId: record.userId,
      now,
      familyId,
    },
    store,
  );

  return jsonHttpOk(200, {
    token: pair.accessToken,
    refreshToken: pair.refreshToken,
    accessExpiresAt: pair.accessExpiresAt.toISOString(),
  });
};