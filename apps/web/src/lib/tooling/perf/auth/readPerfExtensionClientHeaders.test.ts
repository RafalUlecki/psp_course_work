import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  HOVERATE_EXTENSION_KEY_HEADER,
  HOVERATE_EXTENSION_ORIGIN_HEADER,
} from "hoverate/shared/http/extensionHeaders";

import { PERF_EXTENSION_CLIENT_CONFIG_ERROR } from "../errors";
import { readPerfExtensionClientHeaders } from "./readPerfExtensionClientHeaders";

describe("readPerfExtensionClientHeaders", () => {
  it("should fail when extension env is missing", () => {
    const previousKey = process.env.EXTENSION_API_KEY;
    const previousOrigins = process.env.EXTENSION_ALLOWED_ORIGINS;
    delete process.env.EXTENSION_API_KEY;
    delete process.env.EXTENSION_ALLOWED_ORIGINS;

    try {
      const result = readPerfExtensionClientHeaders({ env: {} });
      assert.equal(result.ok, false);
      if (!result.ok) {
        assert.equal(result.error, PERF_EXTENSION_CLIENT_CONFIG_ERROR);
      }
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

  it("should use the first allowed origin by default", () => {
    const previousKey = process.env.EXTENSION_API_KEY;
    const previousOrigins = process.env.EXTENSION_ALLOWED_ORIGINS;
    process.env.EXTENSION_API_KEY = "perf-key";
    process.env.EXTENSION_ALLOWED_ORIGINS =
      "chrome-extension://first,chrome-extension://second";

    try {
      const result = readPerfExtensionClientHeaders({ env: {} });
      assert.equal(result.ok, true);
      if (result.ok) {
        assert.equal(result.headers[HOVERATE_EXTENSION_KEY_HEADER], "perf-key");
        assert.equal(
          result.headers[HOVERATE_EXTENSION_ORIGIN_HEADER],
          "chrome-extension://first",
        );
      }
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