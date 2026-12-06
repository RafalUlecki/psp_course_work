import { jsonHttpOk } from "../../http/jsonHttpResult";
import { prismaAuthTokenStore } from "../stores/prismaAuthTokenStore";
import type { AuthTokenStore } from "../stores/types/authTokenStore";
import type {
  AuthRevokeHttpResult,
  HandleAuthRevokeRequestProps,
} from "./types/handleAuthRevokeRequest";
import {
  isRequireAuthenticatedSessionOk,
  requireAuthenticatedSession,
} from "../session/requireAuthenticatedSession";

export const handleAuthRevokeRequest = async (
  props: HandleAuthRevokeRequestProps,
  store: AuthTokenStore = prismaAuthTokenStore,
): Promise<AuthRevokeHttpResult> => {
  const { auth, now = new Date() } = props;
  const session = requireAuthenticatedSession(auth);

  if (!isRequireAuthenticatedSessionOk(session)) {
    return session;
  }

  const record = await store.findByTokenHash(session.tokenHash);

  if (record?.familyId !== null && record?.familyId !== undefined) {
    await store.revokeByFamilyId(record.familyId, now);
  } else {
    await store.revokeByTokenHash(session.tokenHash, now);
  }

  return jsonHttpOk(200, { revoked: true as const });
};
