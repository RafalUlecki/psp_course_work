import { isValidChromeExtensionId } from "./isValidChromeExtensionId";

interface ResolveExtensionTargetIdProps {
  extIdFromQuery: string | null;
  fallbackExtensionId: string | undefined;
}

export const resolveExtensionTargetId = (
  props: ResolveExtensionTargetIdProps,
): string | null => {
  const { extIdFromQuery, fallbackExtensionId } = props;

  if (extIdFromQuery !== null && isValidChromeExtensionId(extIdFromQuery)) {
    return extIdFromQuery;
  }

  if (
    fallbackExtensionId !== undefined &&
    isValidChromeExtensionId(fallbackExtensionId)
  ) {
    return fallbackExtensionId;
  }

  return null;
};