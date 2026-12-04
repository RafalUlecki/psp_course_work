import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { AUTH_SUCCESS_PATH } from "./constants";
import { resolvePostLoginPath } from "./resolvePostLoginPath";

describe("resolvePostLoginPath", () => {
  it("should return the next path when it is a safe internal route", () => {
    const params = new URLSearchParams({ next: "/watchlist" });

    assert.equal(resolvePostLoginPath({ searchParams: params }), "/watchlist");
  });

  it("should fall back to the auth success path when next is unsafe", () => {
    const params = new URLSearchParams({ next: "//evil.example" });

    assert.equal(
      resolvePostLoginPath({ searchParams: params }),
      AUTH_SUCCESS_PATH,
    );
  });
});