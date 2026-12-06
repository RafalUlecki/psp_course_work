import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  handleUnauthorizedResponse,
  isUnauthorizedResponse,
} from "../src/auth/http/resolveApiUnauthorized";

describe("resolveApiUnauthorized", () => {
  it("should detect a 401 response", () => {
    const response = { status: 401 } as Response;

    assert.equal(isUnauthorizedResponse(response), true);
  });

  it("should mark the session expired when a token was present", async () => {
    let marked = false;

    await handleUnauthorizedResponse({
      hadToken: true,
      onMarkSessionExpired: async () => {
        marked = true;
      },
    });

    assert.equal(marked, true);
  });

  it("should do nothing when no token was present", async () => {
    let marked = false;

    await handleUnauthorizedResponse({
      hadToken: false,
      onMarkSessionExpired: async () => {
        marked = true;
      },
    });

    assert.equal(marked, false);
  });
});