import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { AUTH_SUCCESS_PATH } from "../constants";
import { resolvePostLoginPath } from "./resolvePostLoginPath";

describe("resolvePostLoginPath", () => {
  it("should return the next path when it is a safe internal route", () => {
    const params = new URLSearchParams({ next: "/watchlist" });

    assert.equal(resolvePostLoginPath({ searchParams: params }), "/watchlist");
  });

  it("should fall back to watchlist when next is unsafe", () => {
    const params = new URLSearchParams({ next: "//evil.example" });

    assert.equal(resolvePostLoginPath({ searchParams: params }), "/watchlist");
  });

  it("should return auth success when extension sign-in flow is active", () => {
    const params = new URLSearchParams({
      ext: "1",
      state: "abc",
      extId: "abababababababababababababababab",
    });

    assert.equal(
      resolvePostLoginPath({ searchParams: params }),
      `${AUTH_SUCCESS_PATH}?ext=1&state=abc&extId=abababababababababababababababab`,
    );
  });
});