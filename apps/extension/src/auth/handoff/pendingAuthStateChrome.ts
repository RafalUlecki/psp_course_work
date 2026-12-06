import { PENDING_AUTH_STATE_TTL_MS } from "../constants";
import {
  createPendingAuthStateStore,
  type AsyncPendingAuthStateStore,
} from "./pendingAuthState";

const PENDING_AUTH_STATES_SESSION_KEY = "pendingAuthStates";

type SessionStateMap = Record<string, number>;

const isSessionStateMap = (value: unknown): value is SessionStateMap => {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  return Object.values(value).every((entry) => typeof entry === "number");
};

const readSessionStateMap = async (): Promise<SessionStateMap> => {
  const result = await chrome.storage.session.get(PENDING_AUTH_STATES_SESSION_KEY);
  const value = result[PENDING_AUTH_STATES_SESSION_KEY];

  if (!isSessionStateMap(value)) {
    return {};
  }

  return value;
};

const writeSessionStateMap = async (map: SessionStateMap): Promise<void> => {
  await chrome.storage.session.set({ [PENDING_AUTH_STATES_SESSION_KEY]: map });
};

export const createChromePendingAuthStateStore = (): AsyncPendingAuthStateStore => {
  const memory = createPendingAuthStateStore();
  const ttlMs = PENDING_AUTH_STATE_TTL_MS;

  const hydrateFromSession = async (nowMs: number): Promise<void> => {
    const map = await readSessionStateMap();
    const pruned: SessionStateMap = {};

    for (const [state, expiresAt] of Object.entries(map)) {
      if (nowMs > expiresAt) {
        continue;
      }

      pruned[state] = expiresAt;
      memory.register(state, expiresAt - ttlMs);
    }

    if (Object.keys(pruned).length !== Object.keys(map).length) {
      await writeSessionStateMap(pruned);
    }
  };

  return {
    register: async (state: string, nowMs: number): Promise<void> => {
      const expiresAt = nowMs + ttlMs;
      memory.register(state, nowMs);
      const map = await readSessionStateMap();
      map[state] = expiresAt;
      await writeSessionStateMap(map);
    },
    consume: async (state: string, nowMs: number): Promise<boolean> => {
      await hydrateFromSession(nowMs);
      const accepted = memory.consume(state, nowMs);

      if (!accepted) {
        return false;
      }

      const map = await readSessionStateMap();
      delete map[state];
      await writeSessionStateMap(map);
      return true;
    },
  };
};