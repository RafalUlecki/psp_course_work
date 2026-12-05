import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { describe, it } from "node:test";

const require = createRequire(import.meta.url);

describe("psp_course_work shared exports", () => {
  it("should resolve a nested shared module through the package exports map", () => {
    const resolved = require.resolve(
      "psp_course_work/shared/auth/parseAuthTokenPairJson",
    );

    assert.match(resolved, /parseAuthTokenPairJson\.ts$/);
  });

  it("should resolve a top-level shared folder module through package exports", () => {
    const resolved = require.resolve("psp_course_work/shared/api/paths");

    assert.match(resolved, /paths\.ts$/);
  });
});