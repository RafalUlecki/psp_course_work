import { AUTH_SIGN_IN_PATH } from "../constants";

export const buildSignInUrl = (props: {
  webAppBase: string;
  state: string;
  extensionId: string;
}): string => {
  const { webAppBase, state, extensionId } = props;
  const base = webAppBase.trim().replace(/\/+$/, "");
  const url = new URL(AUTH_SIGN_IN_PATH, `${base}/`);
  url.searchParams.set("ext", "1");
  url.searchParams.set("state", state);
  url.searchParams.set("extId", extensionId);

  return url.toString();
};