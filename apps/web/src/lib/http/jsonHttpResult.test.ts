import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { METHOD_NOT_ALLOWED_ERROR } from "psp_course_work/shared/http/errors";

import {
  badRequestJson,
  jsonHttpError,
  jsonHttpOk,
  methodNotAllowedJson,
  notFoundJson,
} from "./jsonHttpResult";

describe("jsonHttpResult", () => {
  it("should return status and body when jsonHttpOk is called", () => {
    const result = jsonHttpOk(200, { n: 5 });

    assert.equal(result.status, 200);
    assert.deepEqual(result.body, { n: 5 });
  });

  it("should return 400 and error body when badRequestJson is called", () => {
    const result = badRequestJson("Missing playerId.");

    assert.equal(result.status, 400);
    assert.deepEqual(result.body, { error: "Missing playerId." });
  });

  it("should return 404 when notFoundJson is called", () => {
    const result = notFoundJson("Not found.");

    assert.equal(result.status, 404);
    assert.deepEqual(result.body, { error: "Not found." });
  });

  it("should return 405 with method-not-allowed message when methodNotAllowedJson is called", () => {
    const result = methodNotAllowedJson();

    assert.equal(result.status, 405);
    assert.deepEqual(result.body, { error: METHOD_NOT_ALLOWED_ERROR });
  });

  it("should match jsonHttpError for arbitrary status", () => {
    const result = jsonHttpError(409, "email_taken");

    assert.equal(result.status, 409);
    assert.deepEqual(result.body, { error: "email_taken" });
  });
});