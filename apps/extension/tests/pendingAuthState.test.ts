import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  createPendingAuthStateStore,
} from "../src/auth/handoff/pendingAuthState";

describe("pendingAuthState", () => {
  it("should accept a state exactly once before it expires", () => {
    const store = createPendingAuthStateStore(60_000);
    const nowMs = 1_000_000;

    store.register("state-a", nowMs);

    assert.equal(store.consume("state-a", nowMs + 1), true);
    assert.equal(store.consume("state-a", nowMs + 2), false);
  });

  it("should reject an unknown state", () => {
    const store = createPendingAuthStateStore(60_000);

    assert.equal(store.consume("missing", 1_000), false);
  });

  it("should reject a state after the ttl has elapsed", () => {
    const store = createPendingAuthStateStore(1_000);
    const nowMs = 5_000;

    store.register("state-b", nowMs);

    assert.equal(store.consume("state-b", nowMs + 1_001), false);
  });
});