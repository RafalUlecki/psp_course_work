import { useEffect, useState } from "react";

import {
  AUTH_SESSION_EXPIRED_STORAGE_KEY,
  AUTH_TOKEN_STORAGE_KEY,
} from "../auth/constants";
import { readAuthSessionExpired, readAuthToken } from "../auth/storage/authTokenStorage";
import type { MeProfile } from "../auth/profile/types/meProfile";
import { requestFetchProfile } from "../auth/runtime/requestAuthRuntime";

export interface AuthSessionState {
  signedIn: boolean;
  sessionExpired: boolean;
  profile: MeProfile | null;
  profileLoading: boolean;
}

const initialAuthState = (): AuthSessionState => ({
  signedIn: false,
  sessionExpired: false,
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