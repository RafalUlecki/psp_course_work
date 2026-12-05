import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { GET } from "../../../../app/api/watchlist/route";
import { UNAUTHORIZED_ERROR } from "../../platform/auth/errors";
import { CLIENT_ID_HEADER, TEST_CLIENT_A_ID } from "../clients/constants";

const TEST_KEY = "route-test-extension-api-key";
const TEST_ORIGIN = "chrome-extension://cccccccccccccccccccccccccccccccc";

describe("GET /api/watchlist", () => {
  it("should return 401 when extension headers and Bearer token are missing", async () => {
    const previousKey = process.env.EXTENSION_API_KEY;
    const previousOrigins = process.env.EXTENSION_ALLOWED_ORIGINS;
    process.env.EXTENSION_API_KEY = TEST_KEY;
    process.env.EXTENSION_ALLOWED_ORIGINS = TEST_ORIGIN;

    try {
      const response = await GET(
        new Request("http://localhost/api/watchlist", {
          headers: { [CLIENT_ID_HEADER]: TEST_CLIENT_A_ID },
        }),
      );

      assert.deepEqual(
        { status: response.status, body: await response.json() },
        { status: 401, body: { error: UNAUTHORIZED_ERROR } },
      );
    } finally {
      if (previousKey === undefined) {
        delete process.env.EXTENSION_API_KEY;
      } else {
        process.env.EXTENSION_API_KEY = previousKey;
      }
      if (previousOrigins === undefined) {
        delete process.env.EXTENSION_ALLOWED_ORIGINS;
      } else {
        process.env.EXTENSION_ALLOWED_ORIGINS = previousOrigins;
      }
    }
  });
});