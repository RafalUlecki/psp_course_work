import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  fetchBadResponseFailure,
  fetchDataOk,
  fetchNetworkFailure,
} from "psp_course_work/shared/result/fetchApiResult";

describe("fetchApiResult", () => {
  it("should return ok true and data when fetchDataOk is called", () => {
    const result = fetchDataOk({ id: 1 });

    assert.deepEqual(result, { ok: true, data: { id: 1 } });
  });

  it("should return network kind when fetchNetworkFailure is called", () => {
    const result = fetchNetworkFailure();

    assert.deepEqual(result, { ok: false, kind: "network" });
  });

  it("should return bad_response kind and status when fetchBadResponseFailure is called", () => {
    const result = fetchBadResponseFailure(404);

    assert.deepEqual(result, { ok: false, kind: "bad_response", status: 404 });
  });
});