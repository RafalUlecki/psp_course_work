import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { buildSignInUrl } from "../src/auth/handoff/buildSignInUrl";

describe("buildSignInUrl", () => {
  it("should include ext, state, and extId query parameters", () => {
    const url = buildSignInUrl({
      webAppBase: "http://localhost:3000",
      state: "random-state",
      extensionId: "extension-id",
    });

    const parsed = new URL(url);

    assert.equal(parsed.origin, "http://localhost:3000");
    assert.equal(parsed.pathname, "/auth/sign-in");
    assert.equal(parsed.searchParams.get("ext"), "1");
    assert.equal(parsed.searchParams.get("state"), "random-state");
    assert.equal(parsed.searchParams.get("extId"), "extension-id");
  });
});