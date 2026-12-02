import {
  FETCH_PROFILE_MESSAGE,
  SIGN_OUT_MESSAGE,
  START_SIGN_IN_MESSAGE,
} from "./constants";
import type { FetchProfileResponse } from "./types/runtimeMessages";

export const requestStartSignIn = (): Promise<boolean> =>
  new Promise((resolve) => {
    chrome.runtime.sendMessage({ type: START_SIGN_IN_MESSAGE }, (response) => {
      const lastError = chrome.runtime.lastError;

      if (lastError !== undefined) {
        console.error("[PropHover] start sign-in:", lastError.message);
        resolve(false);
        return;
      }

      const ok =
        typeof response === "object" &&
        response !== null &&
        "ok" in response &&
        response.ok === true;
      resolve(ok);
    });
  });

export const requestSignOut = async (): Promise<void> => {
  await chrome.runtime.sendMessage({ type: SIGN_OUT_MESSAGE });
};

export const requestFetchProfile = async (): Promise<FetchProfileResponse> => {
  return (await chrome.runtime.sendMessage({
    type: FETCH_PROFILE_MESSAGE,
  })) as FetchProfileResponse;
};