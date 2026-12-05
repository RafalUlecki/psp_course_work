import { jsonHttpOk } from "../http/jsonHttpResult";
import { prismaAuthTokenStore } from "./prismaAuthTokenStore";
import type { AuthTokenStore } from "./types/authTokenStore";
import type {
  AuthRevokeHttpResult,
  HandleAuthRevokeRequestProps,
} from "./types/handleAuthRevokeRequest";
import { unauthorizedResult } from "./unauthorizedResult";

export const handleAuthRevokeRequest = async (
  props: HandleAuthRevokeRequestProps,
  store: AuthTokenStore = prismaAuthTokenStore,
): Promise<AuthRevokeHttpResult> => {
  const { auth, now = new Date() } = props;

  if (auth.skipped) {
    return unauthorizedResult();
  }

  const record = await store.findByTokenHash(auth.tokenHash);

  if (record?.familyId !== null && record?.familyId !== undefined) {
    await store.revokeByFamilyId(record.familyId, now);
  } else {
    await store.revokeByTokenHash(auth.tokenHash, now);
  }

  return jsonHttpOk(200, { revoked: true as const });
};
