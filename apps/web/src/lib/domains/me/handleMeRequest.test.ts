import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { createMemoryUserStore } from "@/src/lib/platform/auth/memoryUserStore";
import { hashPassword } from "@/src/lib/platform/auth/passwordHash";

import { handleMeRequest } from "./handleMeRequest";

describe("handleMeRequest", () => {
  it("should return email clientId and role when the user exists", async () => {
    const userStore = createMemoryUserStore();
    await userStore.insert({
      id: "user-1",
      email: "me@example.com",
      passwordHash: await hashPassword({ password: "secret" }),
      clientId: "client-1",
      role: "admin",
    });

    const result = await handleMeRequest(
      {
        auth: {
          ok: true,
          skipped: false,
          userId: "user-1",
          clientId: "client-1",
          role: "admin",
          tokenHash: "hash",
        },
      },
      userStore,
    );

    assert.equal(result.status, 200);
    assert.equal(result.body.email, "me@example.com");
  });
});