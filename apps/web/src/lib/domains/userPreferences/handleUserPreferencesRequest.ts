import {
  badRequestJson,
  jsonHttpOk,
  methodNotAllowedJson,
} from "../../platform/http/jsonHttpResult";
import { parseDefaultLastNBody } from "../clientSettings/parseDefaultLastNBody";
import {
  isRequireAuthenticatedSessionOk,
  requireAuthenticatedSession,
} from "../../platform/auth/requireAuthenticatedSession";
import { DEFAULT_USER_LAST_N } from "./constants";
import { prismaUserPreferencesStore } from "./prismaUserPreferencesStore";
import type { UserPreferencesHttpResult } from "./types/api";
import type { HandleUserPreferencesRequestProps } from "./types/handleUserPreferencesRequest";
import type { UserPreferencesStore } from "./types/userPreferencesStore";

const GET_METHOD = "GET";
const PATCH_METHOD = "PATCH";

const readPreferencesForUser = async (
  userId: string,
  store: UserPreferencesStore,
): Promise<UserPreferencesHttpResult> => {
  const row = await store.getByUserId(userId);

  return jsonHttpOk(200, {
    userId,
    defaultLastN: row?.defaultLastN ?? DEFAULT_USER_LAST_N,
  });
};

const getForSession = async (
  props: HandleUserPreferencesRequestProps,
  store: UserPreferencesStore,
): Promise<UserPreferencesHttpResult> => {
  const session = requireAuthenticatedSession(props.auth);

  if (!isRequireAuthenticatedSessionOk(session)) {
    return session;
  }

  return readPreferencesForUser(session.userId, store);
};

const patchForSession = async (
  props: HandleUserPreferencesRequestProps,
  store: UserPreferencesStore,
): Promise<UserPreferencesHttpResult> => {
  const session = requireAuthenticatedSession(props.auth);

  if (!isRequireAuthenticatedSessionOk(session)) {
    return session;
  }

  const parsed = parseDefaultLastNBody({ bodyText: props.bodyText });

  if (!parsed.ok) {
    return badRequestJson(parsed.error);
  }

  const row = await store.upsertByUserId(session.userId, parsed.defaultLastN);

  return jsonHttpOk(200, {
    userId: row.userId,
    defaultLastN: row.defaultLastN,
  });
};

export const handleUserPreferencesRequest = async (
  props: HandleUserPreferencesRequestProps,
  store: UserPreferencesStore = prismaUserPreferencesStore,
): Promise<UserPreferencesHttpResult> => {
  const { method } = props;

  if (method === GET_METHOD) {
    return getForSession(props, store);
  }

  if (method === PATCH_METHOD) {
    return patchForSession(props, store);
  }

  return methodNotAllowedJson();
};