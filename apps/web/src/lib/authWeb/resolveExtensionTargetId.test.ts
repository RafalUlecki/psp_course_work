import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { resolveExtensionTargetId } from "./resolveExtensionTargetId";

const VALID_EXT_ID = "cccccccccccccccccccccccccccccccc";

describe("resolveExtensionTargetId", () => {
  it("should prefer extId from the query when it is valid", () => {
    const resolved = resolveExtensionTargetId({
      extIdFromQuery: VALID_EXT_ID,
      fallbackExtensionId: "abababababababababababababababab",
    });
    assert.equal(resolved, VALID_EXT_ID);
  });

  it("should use NEXT_PUBLIC_EXTENSION_ID when extId is absent", () => {
    const resolved = resolveExtensionTargetId({
      extIdFromQuery: null,
      fallbackExtensionId: VALID_EXT_ID,
    });
    assert.equal(resolved, VALID_EXT_ID);
  });
});