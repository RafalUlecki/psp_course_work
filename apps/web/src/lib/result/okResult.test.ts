import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  okFailure,
  okFailureBare,
  okSuccess,
  okSuccessEmpty,
} from "psp_course_work/shared/result/okResult";

describe("okResult", () => {
  it("should return ok false and error when okFailure is called", () => {
    const result = okFailure("Invalid request.");

    assert.equal(result.ok, false);
    assert.equal(result.error, "Invalid request.");
  });

  it("should merge payload when okSuccess is called", () => {
    const result = okSuccess({ playerId: 7 });

    assert.equal(result.ok, true);
    assert.equal(result.playerId, 7);
  });

  it("should return ok false when okFailureBare is called", () => {
    const result = okFailureBare();

    assert.equal(result.ok, false);
    assert.equal("error" in result, false);
  });

  it("should return ok true when okSuccessEmpty is called", () => {
    const result = okSuccessEmpty();

    assert.equal(result.ok, true);
  });
});