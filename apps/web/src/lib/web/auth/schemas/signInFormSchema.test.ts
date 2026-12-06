import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  SIGN_IN_EMAIL_REQUIRED_ERROR,
  SIGN_IN_INVALID_EMAIL_ERROR,
  SIGN_IN_PASSWORD_REQUIRED_ERROR,
} from "../errors";
import { signInFormSchema } from "./signInFormSchema";

describe("signInFormSchema", () => {
  it("should fail when email is missing", () => {
    const parsed = signInFormSchema.safeParse({ email: "", password: "secret" });
    assert.equal(parsed.success, false);
    if (!parsed.success) {
      assert.equal(parsed.error.issues[0]?.message, SIGN_IN_EMAIL_REQUIRED_ERROR);
    }
  });

  it("should fail when email format is invalid", () => {
    const parsed = signInFormSchema.safeParse({
      email: "not-an-email",
      password: "secret",
    });
    assert.equal(parsed.success, false);
    if (!parsed.success) {
      assert.equal(parsed.error.issues[0]?.message, SIGN_IN_INVALID_EMAIL_ERROR);
    }
  });

  it("should fail when password is missing", () => {
    const parsed = signInFormSchema.safeParse({
      email: "user@example.com",
      password: "",
    });
    assert.equal(parsed.success, false);
    if (!parsed.success) {
      assert.equal(parsed.error.issues[0]?.message, SIGN_IN_PASSWORD_REQUIRED_ERROR);
    }
  });

  it("should pass when email and password are valid", () => {
    const parsed = signInFormSchema.safeParse({
      email: "user@example.com",
      password: "secret",
    });
    assert.equal(parsed.success, true);
  });
});