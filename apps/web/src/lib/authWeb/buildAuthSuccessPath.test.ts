import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { buildAuthSuccessPath } from "./buildAuthSuccessPath";

describe("buildAuthSuccessPath", () => {
  it("should preserve ext state and extId without putting a token in the URL", () => {
    const searchParams = new URLSearchParams(
      "ext=1&state=flow-state&extId=abababababababababababababababab",
    );

    const path = buildAuthSuccessPath({ searchParams });

    assert.equal(
      path,
      "/auth/success?ext=1&state=flow-state&extId=abababababababababababababababab",
    );
    assert.equal(path.includes("token"), false);
  });

  it("should return the bare success path when flow params are absent", () => {
    const path = buildAuthSuccessPath({ searchParams: new URLSearchParams() });
    assert.equal(path, "/auth/success");
  });
});