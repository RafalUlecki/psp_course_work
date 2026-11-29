import { useEffect, useState } from "react";

import {
  AUTH_SESSION_EXPIRED_STORAGE_KEY,
  AUTH_TOKEN_STORAGE_KEY,
} from "../auth/constants";
import { readAuthSessionExpired, readAuthToken } from "../auth/authTokenStorage";
import type { MeProfile } from "../auth/types/meProfile";
import { requestFetchProfile } from "../auth/requestAuthRuntime";
import { DEFAULT_CLIENT_ID } from "./constants";

export interface AuthSessionState {
  signedIn: boolean;
  sessionExpired: boolean;
  clientId: string;
  profile: MeProfile | null;
  profileLoading: boolean;
}

const initialAuthState = (): AuthSessionState => ({
  signedIn: false,
  sessionExpired: false,
  clientId: DEFAULT_CLIENT_ID,
  profile: null,
  profileLoading: false,
});

export const useAuthSession = (): AuthSessionState => {
  const [state, setState] = useState<AuthSessionState>(initialAuthState);

  useEffect(() => {
    const refresh = async (): Promise<void> => {
      const token = await readAuthToken();
      const sessionExpired = await readAuthSessionExpired();
      const signedIn = token !== null;

      setState((previous) => ({
        ...previous,
        signedIn,
        sessionExpired: sessionExpired && !signedIn,
        clientId: DEFAULT_CLIENT_ID,
        profile: signedIn ? previous.profile : null,
        profileLoading: signedIn && previous.profile === null,
      }));

      if (!signedIn) {
        return;
      }

      const response = await requestFetchProfile();

      if (response.ok && response.profile !== null) {
        setState((previous) => ({
          ...previous,
          profile: response.profile,
          profileLoading: false,
          clientId: response.profile?.clientId ?? DEFAULT_CLIENT_ID,
        }));
        return;
      }

      setState((previous) => ({
        ...previous,
        profileLoading: false,
      }));
    };

    void refresh();

    const listener = (
      changes: { [key: string]: chrome.storage.StorageChange },
      areaName: string,
    ): void => {
      if (areaName !== "local") {
        return;
      }

      if (
        changes[AUTH_TOKEN_STORAGE_KEY] !== undefined ||
        changes[AUTH_SESSION_EXPIRED_STORAGE_KEY] !== undefined
      ) {
        void refresh();
      }
    };

    chrome.storage.onChanged.addListener(listener);
    return () => {
      chrome.storage.onChanged.removeListener(listener);
    };
  }, []);

  return state;
};