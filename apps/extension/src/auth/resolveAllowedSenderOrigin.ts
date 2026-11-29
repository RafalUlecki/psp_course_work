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
    return parsed.protocol === "http:" && parsed.hostname === "localhost";
  } catch {
    return false;
  }
};

export const resolveWebOriginFromBase = (webAppBase: string): string => {
  const trimmed = webAppBase.trim().replace(/\/+$/, "");

  if (trimmed.length === 0) {
    return "http://localhost:3000";
  }

  return new URL(trimmed).origin;
};