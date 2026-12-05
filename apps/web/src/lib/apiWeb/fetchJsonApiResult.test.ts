import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { badResponseStatus } from "./fetchJsonApiResult";

describe("badResponseStatus", () => {
  it("should return status when the result is a bad response", () => {
    const status = badResponseStatus({
      ok: false,
      kind: "bad_response",
      status: 401,
    });

    assert.equal(status, 401);
  });

  it("should return null when the result is a network failure", () => {
    const status = badResponseStatus({ ok: false, kind: "network" });

    assert.equal(status, null);
  });
});