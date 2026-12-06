import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { AUTH_TOKEN_MESSAGE_TYPE } from "../src/auth/constants";
import {
  asAsyncPendingAuthStateStore,
  createPendingAuthStateStore,
} from "../src/auth/handoff/pendingAuthState";
import { validateExternalAuthMessage } from "../src/auth/handoff/validateExternalAuthMessage";

describe("validateExternalAuthMessage", () => {
  it("should accept a valid message from localhost when the state matches", async () => {
    const pendingStates = asAsyncPendingAuthStateStore(
      createPendingAuthStateStore(60_000),
    );
    const nowMs = 10_000;
    const state = "pending-state";

    await pendingStates.register(state, nowMs);

    const result = await validateExternalAuthMessage({
      message: {
        type: AUTH_TOKEN_MESSAGE_TYPE,
        token: "token-value",
        state,
      },
      senderOrigin: "http://localhost:3000",
      configuredWebOrigin: "http://localhost:3000",
      pendingStates,
      nowMs: nowMs + 1,
    });

    assert.deepEqual(result, {
      ok: true,
      token: "token-value",
      refreshToken: null,
      accessExpiresAt: null,
    });
  });

  it("should ignore a message when the origin is not allowed", async () => {
    const pendingStates = asAsyncPendingAuthStateStore(
      createPendingAuthStateStore(60_000),
    );
    const state = "state-c";

    await pendingStates.register(state, 1_000);

    const result = await validateExternalAuthMessage({
      message: {
        type: AUTH_TOKEN_MESSAGE_TYPE,
        token: "token-value",
        state,
      },
      senderOrigin: "https://evil.example",
      configuredWebOrigin: "https://app.prophover.example",
      pendingStates,
      nowMs: 1_001,
    });

    assert.deepEqual(result, { ok: false });
  });

  it("should ignore a message when the state was never registered", async () => {
    const pendingStates = asAsyncPendingAuthStateStore(
      createPendingAuthStateStore(60_000),
    );

    const result = await validateExternalAuthMessage({
      message: {
        type: AUTH_TOKEN_MESSAGE_TYPE,
        token: "token-value",
        state: "unregistered-state",
      },
      senderOrigin: "http://localhost:3000",
      configuredWebOrigin: "http://localhost:3000",
      pendingStates,
      nowMs: 1_000,
    });

    assert.deepEqual(result, { ok: false });
  });

  it("should ignore a message when the pending state has expired", async () => {
    const pendingStates = asAsyncPendingAuthStateStore(
      createPendingAuthStateStore(1_000),
    );
    const state = "state-expired";
    const nowMs = 3_000;

    await pendingStates.register(state, nowMs);

    const result = await validateExternalAuthMessage({
      message: {
        type: AUTH_TOKEN_MESSAGE_TYPE,
        token: "token-value",
        state,
      },
      senderOrigin: "http://localhost:3000",
      configuredWebOrigin: "http://localhost:3000",
      pendingStates,
      nowMs: nowMs + 1_001,
    });

    assert.deepEqual(result, { ok: false });
  });

  it("should ignore a message when the type is not prophover auth", async () => {
    const pendingStates = asAsyncPendingAuthStateStore(
      createPendingAuthStateStore(60_000),
    );
    const state = "state-type";
    const nowMs = 4_000;

    await pendingStates.register(state, nowMs);

    const result = await validateExternalAuthMessage({
      message: {
        type: "wrong-type",
        token: "token-value",
        state,
      },
      senderOrigin: "http://localhost:3000",
      configuredWebOrigin: "http://localhost:3000",
      pendingStates,
      nowMs: nowMs + 1,
    });

    assert.deepEqual(result, { ok: false });
  });

  it("should ignore a message when the state was already consumed", async () => {
    const pendingStates = asAsyncPendingAuthStateStore(
      createPendingAuthStateStore(60_000),
    );
    const state = "state-once";
    const nowMs = 2_000;

    await pendingStates.register(state, nowMs);
    await pendingStates.consume(state, nowMs + 1);

    const result = await validateExternalAuthMessage({
      message: {
        type: AUTH_TOKEN_MESSAGE_TYPE,
        token: "token-value",
        state,
      },
      senderOrigin: "http://localhost:3000",
      configuredWebOrigin: "http://localhost:3000",
      pendingStates,
      nowMs: nowMs + 2,
    });

    assert.deepEqual(result, { ok: false });
  });
});