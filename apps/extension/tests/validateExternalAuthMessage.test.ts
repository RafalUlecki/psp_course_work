import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { AUTH_TOKEN_MESSAGE_TYPE } from "../src/auth/constants";
import { createPendingAuthStateStore } from "../src/auth/pendingAuthState";
import { validateExternalAuthMessage } from "../src/auth/validateExternalAuthMessage";

describe("validateExternalAuthMessage", () => {
  it("should accept a valid message from localhost when the state matches", () => {
    const pendingStates = createPendingAuthStateStore(60_000);
    const nowMs = 10_000;
    const state = "pending-state";

    pendingStates.register(state, nowMs);

    const result = validateExternalAuthMessage({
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

  it("should ignore a message when the origin is not allowed", () => {
    const pendingStates = createPendingAuthStateStore(60_000);
    const state = "state-c";

    pendingStates.register(state, 1_000);

    const result = validateExternalAuthMessage({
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

  it("should ignore a message when the state was never registered", () => {
    const pendingStates = createPendingAuthStateStore(60_000);

    const result = validateExternalAuthMessage({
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

  it("should ignore a message when the pending state has expired", () => {
    const pendingStates = createPendingAuthStateStore(1_000);
    const state = "state-expired";
    const nowMs = 3_000;

    pendingStates.register(state, nowMs);

    const result = validateExternalAuthMessage({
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

  it("should ignore a message when the type is not prophover auth", () => {
    const pendingStates = createPendingAuthStateStore(60_000);
    const state = "state-type";
    const nowMs = 4_000;

    pendingStates.register(state, nowMs);

    const result = validateExternalAuthMessage({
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

  it("should ignore a message when the state was already consumed", () => {
    const pendingStates = createPendingAuthStateStore(60_000);
    const state = "state-once";
    const nowMs = 2_000;

    pendingStates.register(state, nowMs);
    pendingStates.consume(state, nowMs + 1);

    const result = validateExternalAuthMessage({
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