import { unauthorizedResult } from "../auth/unauthorizedResult";
import { badRequestJson } from "../http/jsonHttpResult";
import { parseClientSettingsBody } from "../clientSettings/parseClientSettingsBody";
import { DEFAULT_USER_LAST_N } from "./constants";
import { METHOD_NOT_ALLOWED_ERROR } from "./errors";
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

  return {
    status: 200,
    body: {
      userId,
      defaultLastN: row?.defaultLastN ?? DEFAULT_USER_LAST_N,
    },
  };
};

const getForSession = async (
  props: HandleUserPreferencesRequestProps,
  store: UserPreferencesStore,
): Promise<UserPreferencesHttpResult> => {
  const { auth } = props;

  if (auth.skipped) {
    return unauthorizedResult();
  }

  return readPreferencesForUser(auth.userId, store);
};

const patchForSession = async (
  props: HandleUserPreferencesRequestProps,
  store: UserPreferencesStore,
): Promise<UserPreferencesHttpResult> => {
  const { auth, bodyText } = props;

  if (auth.skipped) {
    return unauthorizedResult();
  }

  const parsed = parseClientSettingsBody({ bodyText });

  if (!parsed.ok) {
    return badRequestJson(parsed.error);
  }

  const row = await store.upsertByUserId(auth.userId, parsed.defaultLastN);

  return {
    status: 200,
    body: {
      userId: row.userId,
      defaultLastN: row.defaultLastN,
    },
  };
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

  return { status: 405, body: { error: METHOD_NOT_ALLOWED_ERROR } };
};