import {
  AUTH_ME_API_PATH,
  AUTH_REVOKE_API_PATH,
  HIT_RATE_API_PATH,
  WATCHLIST_API_PATH,
} from "hoverate/shared/api/paths";

import {
  ACCESS_TOKEN_REFRESH_BUFFER_MS,
  FETCH_PROFILE_MESSAGE,
  SIGN_OUT_MESSAGE,
  START_SIGN_IN_MESSAGE,
} from "./auth/constants";
import {
  clearAuthSessionExpired,
  clearAuthToken,
  markAuthSessionExpired,
  readAccessExpiresAt,
  readAuthToken,
  readRefreshToken,
  writeAuthSession,
} from "./auth/storage/authTokenStorage";
import { ensureFreshAccessToken } from "./auth/refresh/ensureFreshAccessToken";
import { refreshAuthSession } from "./auth/refresh/refreshAuthSession";
import { buildSignInUrl } from "./auth/handoff/buildSignInUrl";
import { parseMeProfile } from "./auth/profile/parseMeProfile";
import { generateAuthState } from "./auth/handoff/pendingAuthState";
import { createChromePendingAuthStateStore } from "./auth/handoff/pendingAuthStateChrome";
import {
  handleUnauthorizedResponse,
  isUnauthorizedResponse,
} from "./auth/http/resolveApiUnauthorized";
import { resolveWebOriginFromBase } from "./auth/http/resolveAllowedSenderOrigin";
import { appendExtensionClientHeaders } from "./auth/http/buildExtensionApiHeaders";
import {
  apiMessageFailure,
  apiMessageUnauthorized,
} from "./auth/http/apiMessageFailure";
import { validateExternalAuthMessage } from "./auth/handoff/validateExternalAuthMessage";
import { okFailureBare } from "hoverate/shared/result/okResult";
import type { FetchProfileResponse } from "./auth/runtime/types/runtimeMessages";
import {
  FETCH_HIT_RATE_MESSAGE,
  WATCHLIST_REQUEST_MESSAGE,
} from "./lib/genericProp/constants/genericPropConstants";
import type {
  FetchHitRateMessage,
  FetchHitRateResponse,
} from "./lib/genericProp/types/hitRateMessage";
import type {
  WatchlistRequestMessage,
  WatchlistRequestResponse,
} from "./lib/genericProp/types/watchlistMessage";

const API_BASE =
  import.meta.env.VITE_HIT_RATE_API_BASE || "http://localhost:3000";
const WEB_APP_BASE =
  import.meta.env.VITE_WEB_APP_BASE || API_BASE;
const CONFIGURED_WEB_ORIGIN = resolveWebOriginFromBase(WEB_APP_BASE);
const EXTENSION_API_KEY = import.meta.env.VITE_EXTENSION_API_KEY ?? "";

const pendingAuthStates = createChromePendingAuthStateStore();

const logServiceWorkerReady = (): void => {
  console.info("[Hoverate] service worker ready", {
    extensionId: chrome.runtime.id,
    apiBase: API_BASE,
    webAppBase: WEB_APP_BASE,
  });
};

chrome.runtime.onInstalled.addListener(() => {
  logServiceWorkerReady();
});

logServiceWorkerReady();

const isFetchHitRateMessage = (
  message: FetchHitRateMessage | WatchlistRequestMessage | { type?: string },
): message is FetchHitRateMessage => message.type === FETCH_HIT_RATE_MESSAGE;

const isWatchlistRequestMessage = (
  message: FetchHitRateMessage | WatchlistRequestMessage | { type?: string },
): message is WatchlistRequestMessage =>
  message.type === WATCHLIST_REQUEST_MESSAGE;

const buildAuthorizedHeaders = (
  token: string | null,
  headers?: HeadersInit,
): Headers => {
  const next = new Headers(headers);

  if (token !== null) {
    next.set("Authorization", `Bearer ${token}`);
  }

  appendExtensionClientHeaders(next, EXTENSION_API_KEY);

  return next;
};

const rotateAuthSession = async (): Promise<boolean> => {
  const refreshToken = await readRefreshToken();

  if (refreshToken === null) {
    return false;
  }

  const refreshed = await refreshAuthSession({
    apiBase: API_BASE,
    extensionApiKey: EXTENSION_API_KEY,
    refreshToken,
    fetchImpl: fetch,
  });

  if (!refreshed.ok) {
    return false;
  }

  await writeAuthSession({
    accessToken: refreshed.accessToken,
    refreshToken: refreshed.refreshToken,
    accessExpiresAt: refreshed.accessExpiresAt,
  });

  return true;
};

const apiFetch = async (
  url: string,
  init?: RequestInit,
  allowRefreshRetry = true,
): Promise<Response> => {
  await ensureFreshAccessToken({
    nowMs: Date.now(),
    readRefreshToken,
    readAccessExpiresAt,
    refreshSession: rotateAuthSession,
    bufferMs: ACCESS_TOKEN_REFRESH_BUFFER_MS,
  });

  const token = await readAuthToken();
  const headers = buildAuthorizedHeaders(token, init?.headers);
  let response = await fetch(url, { ...init, headers });
  let refreshSucceeded = false;

  if (isUnauthorizedResponse(response) && allowRefreshRetry && token !== null) {
    refreshSucceeded = await rotateAuthSession();

    if (refreshSucceeded) {
      const retryToken = await readAuthToken();
      const retryHeaders = buildAuthorizedHeaders(retryToken, init?.headers);
      response = await fetch(url, { ...init, headers: retryHeaders });
    }
  }

  if (isUnauthorizedResponse(response)) {
    const likelyInvalidToken =
      token !== null && !(allowRefreshRetry && refreshSucceeded);

    if (likelyInvalidToken) {
      await handleUnauthorizedResponse({
        hadToken: true,
        onMarkSessionExpired: markAuthSessionExpired,
      });
    }
  }

  return response;
};

const fetchHitRateFromApi = async (
  message: FetchHitRateMessage,
): Promise<FetchHitRateResponse> => {
  const token = await readAuthToken();

  if (token === null) {
    return apiMessageUnauthorized();
  }

  const { playerId, stat, line, lastN, opponent, venue } = message;
  const params = new URLSearchParams({
    playerId,
    stat,
    line: String(line),
    lastN: String(lastN),
  });

  if (opponent.length > 0) {
    params.set("opponent", opponent);
  }

  if (venue.length > 0) {
    params.set("venue", venue);
  }

  const response = await apiFetch(
    `${API_BASE}${HIT_RATE_API_PATH}?${params.toString()}`,
  );

  if (isUnauthorizedResponse(response)) {
    return apiMessageUnauthorized();
  }

  if (!response.ok) {
    return apiMessageFailure();
  }

  return { ok: true, body: await response.json() };
};

const fetchWatchlistFromApi = async (
  message: WatchlistRequestMessage,
): Promise<WatchlistRequestResponse> => {
  const token = await readAuthToken();

  if (token === null) {
    return apiMessageUnauthorized();
  }

  const { method } = message;
  const init: RequestInit = { method };
  let url = `${API_BASE}${WATCHLIST_API_PATH}`;

  if (method === "POST") {
    init.headers = { "Content-Type": "application/json" };
    init.body = JSON.stringify({ playerId: message.playerId });
  }

  if (method === "DELETE") {
    url += `?playerId=${message.playerId}`;
  }

  const response = await apiFetch(url, init);

  if (isUnauthorizedResponse(response)) {
    return apiMessageUnauthorized();
  }

  if (!response.ok) {
    return apiMessageFailure();
  }

  return { ok: true, body: await response.json() };
};

const fetchMeProfile = async (): Promise<FetchProfileResponse> => {
  const token = await readAuthToken();

  if (token === null) {
    return okFailureBare();
  }

  const response = await apiFetch(`${API_BASE}${AUTH_ME_API_PATH}`);

  if (isUnauthorizedResponse(response)) {
    return okFailureBare();
  }

  if (!response.ok) {
    return { ok: true, profile: null };
  }

  const body = await response.json();
  const profile = parseMeProfile(body);

  return { ok: true, profile };
};

const revokeTokenOnServer = async (): Promise<void> => {
  const token = await readAuthToken();

  if (token === null) {
    return;
  }

  await apiFetch(`${API_BASE}${AUTH_REVOKE_API_PATH}`, { method: "POST" });
};

const startSignInFlow = (): void => {
  void clearAuthSessionExpired().then(() => {
    const state = generateAuthState();
    const nowMs = Date.now();
    void pendingAuthStates.register(state, nowMs).then(() => {
      const url = buildSignInUrl({
        webAppBase: WEB_APP_BASE,
        state,
        extensionId: chrome.runtime.id,
      });

      chrome.tabs.create({ url }, () => {
        const lastError = chrome.runtime.lastError;

        if (lastError !== undefined) {
          console.error("[Hoverate] open sign-in tab:", lastError.message);
        }
      });
    });
  });
};

const signOutFlow = async (): Promise<void> => {
  await revokeTokenOnServer();
  await clearAuthToken();
  await clearAuthSessionExpired();
};

chrome.runtime.onMessageExternal.addListener((message, sender, sendResponse) => {
  void (async () => {
    const validated = await validateExternalAuthMessage({
      message,
      senderOrigin: sender.origin,
      configuredWebOrigin: CONFIGURED_WEB_ORIGIN,
      pendingStates: pendingAuthStates,
      nowMs: Date.now(),
    });

    if (!validated.ok) {
      sendResponse(okFailureBare());
      return;
    }

    await writeAuthSession({
      accessToken: validated.token,
      refreshToken: validated.refreshToken,
      accessExpiresAt: validated.accessExpiresAt,
    });
    sendResponse({ ok: true });
  })();

  return true;
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (
    typeof message === "object" &&
    message !== null &&
    "type" in message &&
    message.type === START_SIGN_IN_MESSAGE
  ) {
    startSignInFlow();
    sendResponse({ ok: true });
    return true;
  }

  if (
    typeof message === "object" &&
    message !== null &&
    "type" in message &&
    message.type === SIGN_OUT_MESSAGE
  ) {
    void signOutFlow()
      .then(() => {
        sendResponse({ ok: true });
      })
      .catch(() => {
        sendResponse(okFailureBare());
      });
    return true;
  }

  if (
    typeof message === "object" &&
    message !== null &&
    "type" in message &&
    message.type === FETCH_PROFILE_MESSAGE
  ) {
    void fetchMeProfile()
      .then((result) => {
        sendResponse(result);
      })
      .catch(() => {
        sendResponse(okFailureBare());
      });
    return true;
  }

  if (isFetchHitRateMessage(message)) {
    void fetchHitRateFromApi(message)
      .then((result) => {
        sendResponse(result);
      })
      .catch(() => {
        sendResponse(apiMessageFailure());
      });
    return true;
  }

  if (isWatchlistRequestMessage(message)) {
    void fetchWatchlistFromApi(message)
      .then((result) => {
        sendResponse(result);
      })
      .catch(() => {
        sendResponse(apiMessageFailure());
      });
    return true;
  }

  return false;
});