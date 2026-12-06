"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactElement } from "react";

import { browserAuthAccessExpiresHandoffStorage } from "@/src/lib/web/auth/storage/browserAuthAccessExpiresHandoffStorage";
import { browserAuthRefreshHandoffStorage } from "@/src/lib/web/auth/storage/browserAuthRefreshHandoffStorage";
import { browserAuthTokenStorage } from "@/src/lib/web/auth/storage/browserAuthTokenStorage";
import { AUTH_SIGN_IN_PATH, EXTENSION_UNREACHABLE_NOTE } from "@/src/lib/web/auth/constants";
import { readAuthFlowQueryParams } from "@/src/lib/web/auth/navigation/readAuthFlowQueryParams";
import {
  clearExtensionHandoffComplete,
  readExtensionHandoffComplete,
} from "@/src/lib/web/auth/storage/extensionHandoffSessionStorage";
import { resolveAuthHandoff } from "@/src/lib/web/auth/handoff/resolveAuthHandoff";
import type { ResolveAuthHandoffResult } from "@/src/lib/web/auth/handoff/resolveAuthHandoff";

import { AuthPageFrame } from "./components/AuthPageFrame";
import { HoverateMascot } from "./components/HoverateMascot";
import {
  AuthTitle,
  ExtensionNote,
  SuccessCopy,
} from "./styles/authLayoutStyles";
import { getBrowserChromeRuntime } from "./utils/getBrowserChromeRuntime";
import { shouldShowExtensionHandoffNote } from "./utils/shouldShowExtensionHandoffNote";

const initialHandoffState = (): ResolveAuthHandoffResult => {
  if (readExtensionHandoffComplete()) {
    clearExtensionHandoffComplete();
    return { attempted: true, handoff: { ok: true } };
  }

  return { attempted: false, handoff: null };
};

export const AuthSuccessPage = (): ReactElement => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const handoffStarted = useRef(false);
  const [handoffResult, setHandoffResult] = useState<ResolveAuthHandoffResult>(
    initialHandoffState,
  );

  const flowParams = useMemo(
    () => readAuthFlowQueryParams({ searchParams }),
    [searchParams],
  );
  const { ext, state, extId } = flowParams;

  useEffect(() => {
    const token = browserAuthTokenStorage.readToken();

    if (token === null) {
      const query = searchParams.toString();
      const signInPath =
        query.length > 0
          ? `${AUTH_SIGN_IN_PATH}?${query}`
          : AUTH_SIGN_IN_PATH;
      router.replace(signInPath);
      return;
    }

    if (handoffResult.attempted) {
      return;
    }

    if (handoffStarted.current) {
      return;
    }

    handoffStarted.current = true;

    void resolveAuthHandoff({
      ext,
      state,
      extIdFromQuery: extId,
      fallbackExtensionId: process.env.NEXT_PUBLIC_EXTENSION_ID,
      token,
      refreshToken: browserAuthRefreshHandoffStorage.readRefreshToken(),
      accessExpiresAt:
        browserAuthAccessExpiresHandoffStorage.readAccessExpiresAt(),
      chromeRuntime: getBrowserChromeRuntime(),
    }).then((result) => {
      browserAuthRefreshHandoffStorage.clearRefreshToken();
      browserAuthAccessExpiresHandoffStorage.clearAccessExpiresAt();
      setHandoffResult(result);
    });
  }, [ext, extId, handoffResult.attempted, router, searchParams, state]);

  const showExtensionNote = shouldShowExtensionHandoffNote(handoffResult);

  return (
    <AuthPageFrame>
      <HoverateMascot showCheckBadge />
      <AuthTitle>Signed in</AuthTitle>
      <SuccessCopy data-hoverate-auth-success="">
        You are signed in. Close this tab and return to the page where you opened
        Hoverate — the extension will load your hit rates.
      </SuccessCopy>
      {showExtensionNote ? (
        <ExtensionNote data-hoverate-extension-handoff-note="">
          {EXTENSION_UNREACHABLE_NOTE}
        </ExtensionNote>
      ) : null}
    </AuthPageFrame>
  );
};