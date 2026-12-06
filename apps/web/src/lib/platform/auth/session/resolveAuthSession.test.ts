import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createMemoryUserStore } from "../stores/memoryUserStore";
import { resolveAuthSession } from "./resolveAuthSession";

describe("resolveAuthSession", () => {
  it("should return the user id and role when the user exists", async () => {
    const userStore = createMemoryUserStore();
    await userStore.insert({
      id: "user-a-admin",
      email: "admin-a@hoverate.local",
      passwordHash: "salt:hash",
      role: "admin",
    });
    const session = await resolveAuthSession(
      { userId: "user-a-admin" },
      userStore,
    );

    assert.deepEqual(session, {
      userId: "user-a-admin",
      role: "admin",
    });
  });

  it("should return the member role for a member user", async () => {
    const userStore = createMemoryUserStore();
    await userStore.insert({
      id: "user-b-member",
      email: "member-b@hoverate.local",
      passwordHash: "salt:hash",
      role: "member",
    });
    const session = await resolveAuthSession(
      { userId: "user-b-member" },
      userStore,
    );

    assert.equal(session?.role, "member");
  });

  it("should return null when the user is missing", async () => {
    const session = await resolveAuthSession(
      { userId: "missing" },
      createMemoryUserStore(),
    );

    assert.equal(session, null);
  });
});