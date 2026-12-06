import type { MeProfile } from "./auth/profile/types/meProfile";
import {
  readAuthSessionExpired,
  readAuthToken,
} from "./auth/storage/authTokenStorage";
import {
  requestFetchProfile,
  requestSignOut,
  requestStartSignIn,
} from "./auth/runtime/requestAuthRuntime";

declare const __PROPHOVER_EXTENSION_VERSION__: string;

const accountStatus = (): HTMLElement => {
  const node = document.getElementById("accountStatus");
  if (node === null) {
    throw new Error("accountStatus element is missing");
  }
  return node;
};

const accountDetails = (): HTMLElement => {
  const node = document.getElementById("accountDetails");
  if (node === null) {
    throw new Error("accountDetails element is missing");
  }
  return node;
};

const signInButton = (): HTMLButtonElement => {
  const node = document.getElementById("signInButton");
  if (!(node instanceof HTMLButtonElement)) {
    throw new Error("signInButton element is missing");
  }
  return node;
};

const signOutButton = (): HTMLButtonElement => {
  const node = document.getElementById("signOutButton");
  if (!(node instanceof HTMLButtonElement)) {
    throw new Error("signOutButton element is missing");
  }
  return node;
};

const versionLine = (): HTMLElement => {
  const node = document.getElementById("versionLine");
  if (node === null) {
    throw new Error("versionLine element is missing");
  }
  return node;
};

const formatProfileLine = (profile: MeProfile): string => profile.role;

const renderSignedOut = (sessionExpired: boolean): void => {
  accountStatus().textContent = sessionExpired
    ? "Session expired. Sign in again to load your data."
    : "You're signed out";
  accountDetails().hidden = true;
  signInButton().hidden = false;
  signOutButton().hidden = true;
};

const renderSignedIn = (profile: MeProfile | null): void => {
  accountStatus().textContent =
    profile === null ? "Signed in" : `Signed in as ${profile.email}`;
  if (profile === null) {
    accountDetails().hidden = true;
  } else {
    accountDetails().textContent = formatProfileLine(profile);
    accountDetails().hidden = false;
  }
  signInButton().hidden = true;
  signOutButton().hidden = false;
};

const refreshAccountSection = async (): Promise<void> => {
  const token = await readAuthToken();

  if (token === null) {
    const sessionExpired = await readAuthSessionExpired();
    renderSignedOut(sessionExpired);
    return;
  }

  const response = await requestFetchProfile();
  const profile = response.ok ? response.profile : null;
  renderSignedIn(profile);
};

const bindActions = (): void => {
  signInButton().addEventListener("click", () => {
    requestStartSignIn();
  });

  signOutButton().addEventListener("click", () => {
    void requestSignOut().then(() => refreshAccountSection());
  });
};

const main = async (): Promise<void> => {
  versionLine().textContent = `Settings · v${__PROPHOVER_EXTENSION_VERSION__} · Extension ID ${chrome.runtime.id} (set EXTENSION_ALLOWED_ORIGINS to chrome-extension://${chrome.runtime.id} in apps/web/.env)`;
  bindActions();
  await refreshAccountSection();

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "local") {
      return;
    }

    if (
      changes.authToken !== undefined ||
      changes.authSessionExpired !== undefined
    ) {
      void refreshAccountSection();
    }
  });
};

void main();