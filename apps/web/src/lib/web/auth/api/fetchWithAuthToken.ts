import { browserAuthTokenStorage } from "../storage/browserAuthTokenStorage";

interface FetchWithAuthTokenProps {
  input: RequestInfo | URL;
  init?: RequestInit;
}

export const fetchWithAuthToken = (
  props: FetchWithAuthTokenProps,
): Promise<Response> => {
  const { input, init } = props;
  const token = browserAuthTokenStorage.readToken();
  const headers = new Headers(init?.headers);

  if (token !== null) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  return fetch(input, {
    ...init,
    headers,
  });
};