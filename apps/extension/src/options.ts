import type { MeProfile } from "./auth/types/meProfile";
import {
  readAuthSessionExpired,
  readAuthToken,
} from "./auth/authTokenStorage";
import {
  requestFetchProfile,
  requestSignOut,
  requestStartSignIn,
} from "./auth/requestAuthRuntime";
import type { TestClientId } from "./settings/constants";
import {
  readStoredClientId,
  writeStoredClientId,
} from "./settings/clientIdStorage";
import { isTestClientId } from "./settings/parseStoredClientId";

declare const __PROPHOVER_EXTENSION_VERSION__: string;
declare const __PROPHOVER_DEV_OPTIONS__: boolean;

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

const devClientFieldset = (): HTMLFieldSetElement => {
  const node = document.getElementById("devClientFieldset");
  if (!(node instanceof HTMLFieldSetElement)) {
    throw new Error("devClientFieldset element is missing");
  }
  return node;
};

const radios = (): HTMLInputElement[] =>
  [...document.querySelectorAll<HTMLInputElement>('input[name="clientId"]')];

const selectClient = (clientId: TestClientId): void => {
  for (const radio of radios()) {
    radio.checked = radio.value === clientId;
  }
};

const bindDevClientRadios = (): void => {
  for (const radio of radios()) {
    radio.addEventListener("change", () => {
      if (!radio.checked || !isTestClientId(radio.value)) {
        return;
      }

      void writeStoredClientId(radio.value);
    });
  }
};

const formatProfileLine = (profile: MeProfile): string =>
  `Client ${profile.clientId} · ${profile.role}`;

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

const setupDevClientPicker = async (): Promise<void> => {
  if (!__PROPHOVER_DEV_OPTIONS__) {
    return;
  }

  devClientFieldset().hidden = false;
  const clientId = await readStoredClientId();
  selectClient(clientId);
  bindDevClientRadios();
};

const main = async (): Promise<void> => {
  versionLine().textContent = `Settings · v${__PROPHOVER_EXTENSION_VERSION__} · Extension ID ${chrome.runtime.id} (set EXTENSION_ALLOWED_ORIGINS to chrome-extension://${chrome.runtime.id} in apps/web/.env)`;
  bindActions();
  await refreshAccountSection();
  await setupDevClientPicker();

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