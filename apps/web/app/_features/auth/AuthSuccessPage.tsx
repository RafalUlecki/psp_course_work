"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactElement } from "react";

import { browserAuthAccessExpiresHandoffStorage } from "@/src/lib/authWeb/browserAuthAccessExpiresHandoffStorage";
import { browserAuthRefreshHandoffStorage } from "@/src/lib/authWeb/browserAuthRefreshHandoffStorage";
import { browserAuthTokenStorage } from "@/src/lib/authWeb/browserAuthTokenStorage";
import { AUTH_SIGN_IN_PATH, EXTENSION_UNREACHABLE_NOTE } from "@/src/lib/authWeb/constants";
import { resolveAuthHandoff } from "@/src/lib/authWeb/resolveAuthHandoff";
import type { ResolveAuthHandoffResult } from "@/src/lib/authWeb/resolveAuthHandoff";

import { AuthPageFrame } from "./components/AuthPageFrame";
import { PropHoverMascot } from "./components/PropHoverMascot";
import {
  AuthTitle,
  ExtensionNote,
  SuccessCopy,
} from "./styles/authLayoutStyles";
import { getBrowserChromeRuntime } from "./utils/getBrowserChromeRuntime";
import { shouldShowExtensionHandoffNote } from "./utils/shouldShowExtensionHandoffNote";

const BETSSON_URL = "https://betsson.lt";

const initialHandoffState = (): ResolveAuthHandoffResult => ({
  attempted: false,
  handoff: null,
});

export const AuthSuccessPage = (): ReactElement => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const handoffStarted = useRef(false);
  const [handoffResult, setHandoffResult] = useState<ResolveAuthHandoffResult>(
    initialHandoffState,
  );

  const ext = useMemo(() => searchParams.get("ext"), [searchParams]);
  const state = useMemo(() => searchParams.get("state"), [searchParams]);
  const extId = useMemo(() => searchParams.get("extId"), [searchParams]);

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
  }, [ext, extId, router, searchParams, state]);

  const showExtensionNote = shouldShowExtensionHandoffNote(handoffResult);

  return (
    <AuthPageFrame>
      <PropHoverMascot showCheckBadge />
      <AuthTitle>Signed in</AuthTitle>
      <SuccessCopy data-prophover-auth-success="">
        Signed in, you can close this tab and go back to{" "}
        <Link href={BETSSON_URL}>betsson.lt</Link>
      </SuccessCopy>
      {showExtensionNote ? (
        <ExtensionNote data-prophover-extension-handoff-note="">
          {EXTENSION_UNREACHABLE_NOTE}
        </ExtensionNote>
      ) : null}
    </AuthPageFrame>
  );
};