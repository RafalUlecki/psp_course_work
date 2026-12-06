import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { EMAIL_ALREADY_REGISTERED_ERROR } from "../errors";
import { createMemoryAuthTokenStore } from "../stores/memoryAuthTokenStore";
import { createMemoryRegisterAccountWriter } from "../stores/memoryRegisterAccountWriter";
import { handleRegisterRequest } from "./handleRegisterRequest";
import { hashPassword } from "../env/passwordHash";
import { createMemoryUserStore } from "../stores/memoryUserStore";

const NOW = new Date("2026-01-01T00:00:00.000Z");
const NEW_EMAIL = "new-user@example.com";
const NEW_PASSWORD = "password-123";

describe("handleRegisterRequest", () => {
  it("should return tokens when email and password are valid", async () => {
    const userStore = createMemoryUserStore();
    const registerWriter = createMemoryRegisterAccountWriter(userStore);
    const tokenStore = createMemoryAuthTokenStore();

    const result = await handleRegisterRequest(
      {
        bodyText: JSON.stringify({
          email: NEW_EMAIL,
          password: NEW_PASSWORD,
        }),
        now: NOW,
      },
      registerWriter,
      tokenStore,
    );

    assert.equal(result.status, 201);
    assert.equal(typeof result.body.token, "string");
  });

  it("should return 409 when email is already registered", async () => {
    const userStore = createMemoryUserStore();
    await userStore.insert({
      id: "existing-user",
      email: NEW_EMAIL,
      passwordHash: await hashPassword({ password: "other" }),
      role: "admin",
    });
    const registerWriter = createMemoryRegisterAccountWriter(userStore);

    const result = await handleRegisterRequest(
      {
        bodyText: JSON.stringify({
          email: NEW_EMAIL,
          password: NEW_PASSWORD,
        }),
        now: NOW,
      },
      registerWriter,
    );

    assert.equal(result.status, 409);
    assert.equal(result.body.error, EMAIL_ALREADY_REGISTERED_ERROR);
  });
});