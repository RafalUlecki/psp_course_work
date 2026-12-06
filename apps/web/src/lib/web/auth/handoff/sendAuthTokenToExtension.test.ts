import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { sendAuthTokenToExtension } from "./sendAuthTokenToExtension";
import type { ChromeRuntime } from "../../types/chromeRuntime";

const VALID_EXT_ID = "abababababababababababababababab";

describe("sendAuthTokenToExtension", () => {
  it("should reject when the extension id is invalid", async () => {
    const result = await sendAuthTokenToExtension({
      extensionId: "not-valid",
      state: "state-1",
      token: "secret-token",
      refreshToken: null,
      accessExpiresAt: null,
      chromeRuntime: null,
    });

    assert.deepEqual(result, { ok: false, reason: "invalid_extension_id" });
  });

  it("should reject when chrome.runtime is missing", async () => {
    const result = await sendAuthTokenToExtension({
      extensionId: VALID_EXT_ID,
      state: "state-1",
      token: "secret-token",
      refreshToken: null,
      accessExpiresAt: null,
      chromeRuntime: null,
    });

    assert.deepEqual(result, { ok: false, reason: "missing_runtime" });
  });

  it("should resolve ok when the extension acknowledges the token", async () => {
    const chromeRuntime: ChromeRuntime = {
      sendMessage: (_extensionId, _message, responseCallback) => {
        responseCallback({ ok: true });
      },
    };

    const result = await sendAuthTokenToExtension({
      extensionId: VALID_EXT_ID,
      state: "state-1",
      token: "secret-token",
      refreshToken: "refresh-secret",
      accessExpiresAt: "2026-01-01T00:15:00.000Z",
      chromeRuntime,
    });

    assert.deepEqual(result, { ok: true });
  });
});