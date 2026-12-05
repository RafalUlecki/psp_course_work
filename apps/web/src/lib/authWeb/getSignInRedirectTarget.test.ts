import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { getSignInRedirectTarget } from "./getSignInRedirectTarget";

describe("getSignInRedirectTarget", () => {
  it("should return null when there is no stored token", () => {
    const target = getSignInRedirectTarget({
      hasStoredToken: false,
      searchParams: new URLSearchParams("ext=1&state=x"),
    });
    assert.equal(target, null);
  });

  it("should redirect to success with preserved query when a token exists", () => {
    const target = getSignInRedirectTarget({
      hasStoredToken: true,
      searchParams: new URLSearchParams("ext=1&state=abc&extId=abababababababababababababababab"),
    });
    assert.equal(
      target,
      "/auth/success?ext=1&state=abc&extId=abababababababababababababababab",
    );
  });

  it("should redirect to watchlist when a token exists without extension flow", () => {
    const target = getSignInRedirectTarget({
      hasStoredToken: true,
      searchParams: new URLSearchParams(),
    });
    assert.equal(target, "/watchlist");
  });
});