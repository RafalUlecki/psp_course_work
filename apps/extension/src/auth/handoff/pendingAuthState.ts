import { PENDING_AUTH_STATE_TTL_MS } from "../constants";

export interface PendingAuthStateStore {
  register: (state: string, nowMs: number) => void;
  consume: (state: string, nowMs: number) => boolean;
}

export interface AsyncPendingAuthStateStore {
  register: (state: string, nowMs: number) => Promise<void>;
  consume: (state: string, nowMs: number) => Promise<boolean>;
}

export const asAsyncPendingAuthStateStore = (
  store: PendingAuthStateStore,
): AsyncPendingAuthStateStore => ({
  register: async (state: string, nowMs: number): Promise<void> => {
    store.register(state, nowMs);
  },
  consume: async (state: string, nowMs: number): Promise<boolean> =>
    store.consume(state, nowMs),
});

export const createPendingAuthStateStore = (
  ttlMs: number = PENDING_AUTH_STATE_TTL_MS,
): PendingAuthStateStore => {
  const expiresAtByState = new Map<string, number>();

  const register = (state: string, nowMs: number): void => {
    expiresAtByState.set(state, nowMs + ttlMs);
  };

  const consume = (state: string, nowMs: number): boolean => {
    const expiresAt = expiresAtByState.get(state);

    if (expiresAt === undefined) {
      return false;
    }

    expiresAtByState.delete(state);

    if (nowMs > expiresAt) {
      return false;
    }

    return true;
  };

  return { register, consume };
};

export const generateAuthState = (): string => {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);

  return [...bytes]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
};