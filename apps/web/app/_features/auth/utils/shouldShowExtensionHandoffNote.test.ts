import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { shouldShowExtensionHandoffNote } from "./shouldShowExtensionHandoffNote";

describe("shouldShowExtensionHandoffNote", () => {
  it("should hide the note when handoff was not attempted", () => {
    const show = shouldShowExtensionHandoffNote({
      attempted: false,
      handoff: null,
    });
    assert.equal(show, false);
  });

  it("should show the note when handoff failed", () => {
    const show = shouldShowExtensionHandoffNote({
      attempted: true,
      handoff: { ok: false, reason: "missing_runtime" },
    });
    assert.equal(show, true);
  });
});