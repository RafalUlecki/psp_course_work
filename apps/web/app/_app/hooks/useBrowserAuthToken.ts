"use client";

import { useSyncExternalStore } from "react";

import {
  readBrowserAuthTokenSnapshot,
  serverBrowserAuthTokenSnapshot,
  subscribeBrowserAuthToken,
} from "@/src/lib/web/auth/browserAuthTokenStorage";

export const useBrowserAuthToken = (): string | null =>
  useSyncExternalStore(
    subscribeBrowserAuthToken,
    readBrowserAuthTokenSnapshot,
    serverBrowserAuthTokenSnapshot,
  );