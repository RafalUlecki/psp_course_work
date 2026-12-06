import type { ParseExtensionAllowedOriginsProps } from "./types/parseExtensionAllowedOrigins";

export const parseExtensionAllowedOrigins = (
  props: ParseExtensionAllowedOriginsProps,
): readonly string[] => {
  const { raw } = props;

  if (raw === undefined) {
    return [];
  }

  const trimmed = raw.trim();
  if (trimmed === "") {
    return [];
  }

  return trimmed
    .split(",")
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0);
};