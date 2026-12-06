import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { AUTH_TOKEN_MESSAGE_TYPE } from "../src/auth/constants";
import { parseExternalAuthMessage } from "../src/auth/handoff/parseExternalAuthMessage";

describe("parseExternalAuthMessage", () => {
  it("should return null when the message type is not prophover auth", () => {
    const parsed = parseExternalAuthMessage({
      type: "other-type",
      token: "token",
      state: "state",
    });

    assert.equal(parsed, null);
  });

  it("should return the parsed message when the type token and state are valid", () => {
    const parsed = parseExternalAuthMessage({
      type: AUTH_TOKEN_MESSAGE_TYPE,
      token: "token-value",
      state: "state-value",
    });

    assert.deepEqual(parsed, {
      type: AUTH_TOKEN_MESSAGE_TYPE,
      token: "token-value",
      state: "state-value",
      refreshToken: null,
      accessExpiresAt: null,
    });
  });
});