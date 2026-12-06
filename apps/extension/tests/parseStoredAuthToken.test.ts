import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseStoredAuthToken } from "../src/auth/storage/authTokenStorage";

describe("parseStoredAuthToken", () => {
  it("should return the token when it is a non-empty string", () => {
    assert.equal(parseStoredAuthToken("abc123"), "abc123");
  });

  it("should return null when the stored value is missing", () => {
    assert.equal(parseStoredAuthToken(undefined), null);
  });

  it("should return null when the stored value is an empty string", () => {
    assert.equal(parseStoredAuthToken(""), null);
  });
});