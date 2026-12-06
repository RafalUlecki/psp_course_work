export const isAllowedWebSenderOrigin = (props: {
  origin: string;
  configuredWebOrigin: string;
}): boolean => {
  const { origin, configuredWebOrigin } = props;

  if (origin === configuredWebOrigin) {
    return true;
  }

  try {
    const parsed = new URL(origin);
    if (parsed.protocol !== "http:") {
      return false;
    }
    return parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
  } catch {
    return false;
  }
};

export const resolveWebOriginFromBase = (webAppBase: string): string => {
  const trimmed = webAppBase.trim().replace(/\/+$/, "");

  if (trimmed.length === 0) {
    return "http://localhost:3000";
  }

  try {
    return new URL(trimmed).origin;
  } catch {
    return "http://localhost:3000";
  }
};